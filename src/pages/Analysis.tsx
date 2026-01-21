import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { ANALYTE_NAMES } from "../data/analytes";
import { useTestHistory } from "../hooks/useTestHistory";
import { getRiskLevel, RiskLevel, statusToLevel } from "../lib/analyte";
import { formatDateLabel, formatTimeLabel } from "../lib/dates";
import { AnalyteName } from "../types";

const riskOrder: Record<RiskLevel, number> = {
  safe: 0,
  care: 1,
  caution: 2,
  danger: 3,
};

const insightImages: Record<AnalyteName, string> = {
  포도당: "/nobread.png",
  케톤체: "/eatbro.png",
  단백질: "/nohealth.png",
  마이크로알부민: "/waterdrink.png",
  "요 크레아티닌": "/waterdrink.png",
  백혈구: "/nohealth.png",
  요산: "/nocoffee.png",
  빌리루빈: "/nocoffee.png",
  pH: "/waterdrink.png",
  비중: "/waterdrink.png",
  잠혈: "/nohealth.png",
  "비타민 C": "/eatbro.png",
};

const insightActions: Record<AnalyteName, string> = {
  포도당: "당류·정제탄수 섭취를 줄이고 재측정하세요.",
  케톤체: "극단적 저탄·단식을 완화하고 수분 섭취 후 재검하세요.",
  단백질: "운동을 줄이고 단백질 섭취를 낮춰 재검하세요.",
  마이크로알부민: "수분 섭취를 늘리고 염분을 줄이세요.",
  "요 크레아티닌": "측정 시간대를 고정해 비교하세요.",
  백혈구: "요로 자극 요인이 없었다면 48시간 후 재검하세요.",
  요산: "퓨린 음식과 맥주를 줄이고 물을 더 마세요.",
  빌리루빈: "수분 섭취 패턴을 일정하게 유지하세요.",
  pH: "수분을 늘리고 늦은 야식을 줄이세요.",
  비중: "물을 나눠 마시고 탈수를 피하세요.",
  잠혈: "격한 운동 후라면 48시간 휴식 후 재검하세요.",
  "비타민 C": "검사 전 24시간 고함량 보충제를 피하세요.",
};

const DISEASE_MAP: Record<AnalyteName, string[]> = {
  포도당: ["당뇨병", "당뇨 조절 불량", "췌장 기능 이상"],
  케톤체: ["당뇨 조절 실패", "케톤산증", "기아 상태", "급성 감염"],
  단백질: ["신장질환", "당뇨성 신장질환", "고혈압성 신장 손상"],
  마이크로알부민: ["당뇨성 신장질환 초기", "당뇨성 신장질환 진행"],
  "요 크레아티닌": ["신장 기능 변화", "소변 농도 보정"],
  백혈구: ["요로 감염", "방광염", "신우신염"],
  요산: ["통풍", "신장 질환", "대사 이상"],
  빌리루빈: ["간 기능 이상", "담도 폐쇄", "간염"],
  pH: ["통풍", "요산 결석", "요로 감염", "대사성 질환"],
  비중: ["탈수", "신장 기능 저하", "혈당 조절 이상"],
  잠혈: ["요로 손상", "요로 결석", "염증성 질환"],
  "비타민 C": ["결과 보정 필요"],
};

const shortAnalyteName = (name: AnalyteName) => {
  switch (name) {
    case "요 크레아티닌":
      return "크레아티닌";
    default:
      return name;
  }
};

const toneBadgeClasses: Record<RiskLevel, string> = {
  safe: "bg-status-safe/30 text-status-safeText",
  care: "bg-status-care/25 text-status-careText",
  caution: "bg-status-caution/25 text-status-cautionText",
  danger: "bg-status-danger/25 text-status-dangerText",
};

const Analysis = () => {
  const { id } = useParams();
  const { latest, getById } = useTestHistory();
  const result = id ? getById(id) : latest;
  const [showDiseases, setShowDiseases] = useState(false);

  const summary = useMemo(() => {
    if (!result) {
      return null;
    }

    const levels = ANALYTE_NAMES.map((name) =>
      statusToLevel(result.analytes[name].status)
    );
    const avgLevel = levels.reduce((sum, value) => sum + value, 0) / levels.length;
    const score = Math.round(100 - (avgLevel / 2) * 100);

    const levelByAnalyte = ANALYTE_NAMES.map((name) => ({
      name,
      status: result.analytes[name].status,
      level: getRiskLevel(result.analytes[name].status),
    })).sort((a, b) => riskOrder[b.level] - riskOrder[a.level]);

    const dangerCount = levelByAnalyte.filter((item) => item.level === "danger").length;
    const cautionCount = levelByAnalyte.filter((item) => item.level === "caution").length;
    const careCount = levelByAnalyte.filter((item) => item.level === "care").length;
    const safeCount = levelByAnalyte.filter((item) => item.level === "safe").length;

    const topIssues = levelByAnalyte.filter((item) => item.level !== "safe").slice(0, 3);
    const highlightNames = topIssues.map((item) => shortAnalyteName(item.name)).join(", ");

    const riskTone: RiskLevel =
      dangerCount > 0 ? "danger" : cautionCount > 0 ? "caution" : careCount > 0 ? "care" : "safe";

    const statusMessage =
      riskTone === "danger"
        ? "병원에 가보는걸 추천합니다."
        : riskTone === "safe"
          ? "상쾌한 몸입니다."
          : "몸관리에 주의가 필요하다.";

    const cautionTotal = cautionCount + dangerCount;

    const insightTargets =
      topIssues.length > 0 ? topIssues.slice(0, 2) : levelByAnalyte.slice(0, 2);
    const insightCards = insightTargets.map((item) => ({
      name: item.name,
      description: insightActions[item.name],
      image: insightImages[item.name],
    }));

    const diseaseSet = new Set<string>();
    topIssues.forEach((item) => {
      DISEASE_MAP[item.name].forEach((disease) => diseaseSet.add(disease));
    });
    const diseaseList = Array.from(diseaseSet).slice(0, 4).join(", ");

    return {
      score,
      statusMessage,
      dangerCount,
      cautionCount,
      careCount,
      safeCount,
      cautionTotal,
      highlightNames,
      topIssues,
      riskTone,
      diseaseList,
      insightCards,
    };
  }, [result]);

  if (!result || !summary) {
    return (
      <div className="card p-6 text-center text-sm text-ink-light">
        해당 검사 결과를 찾을 수 없습니다.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="card p-6">
        <p className="section-title">AI 건강 분석</p>
        <div className="mt-2 flex flex-wrap gap-3 text-sm text-ink-light">
          <span>{formatDateLabel(result.dateISO)}</span>
          <span>{formatTimeLabel(result.dateISO)}</span>
          <span className="chip">정밀 분석</span>
        </div>
      </section>

      <section className="card p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-light text-sm font-semibold text-brand">
            AI
          </div>
          <div className="text-sm font-semibold text-ink">AI 건강 분석</div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-4 rounded-2xl bg-slate-50 p-4">
          <div className="flex h-16 w-16 flex-col items-center justify-center rounded-2xl bg-white text-brand">
            <span className="text-2xl font-semibold">{summary.score}</span>
            <span className="text-[10px] text-ink-light">건강 점수</span>
          </div>
          <div>
            <p className="text-sm font-semibold text-ink">{summary.statusMessage}</p>
            <p className="mt-1 text-xs text-ink-light">
              {summary.safeCount}개 항목 정상, {summary.cautionTotal}개 항목 주의
            </p>
          </div>
        </div>
      </section>

      <section className="card p-6">
        <div className="flex items-center justify-between">
          <p className="text-base font-semibold text-ink">AI 해석</p>
        </div>
        <div className="mt-4 space-y-3 text-sm leading-relaxed text-ink-light">
          {summary.topIssues.length > 0 ? (
            <>
              <p>
                오늘 검사 결과에서{" "}
                <span className="font-semibold text-status-cautionText">
                  {summary.highlightNames}
                </span>
                이(가) 기준선보다 높게 표시되었습니다.
              </p>
              <p>
                관련될 수 있는 질환군:{" "}
                <span className="font-semibold text-ink">{summary.diseaseList}</span>
              </p>
              <p>현재 결과는 현재 검사만 기반으로 해석됩니다.</p>
            </>
          ) : (
            <>
              <p>
                오늘 검사 결과는{" "}
                <span className="font-semibold text-status-safeText">정상 범위</span>
                에 가깝습니다.
              </p>
              <p>현재는 뚜렷한 위험 신호가 보이지 않습니다.</p>
              <p>추이는 다음 검사부터 비교해 확인할 수 있습니다.</p>
            </>
          )}
        </div>
        {summary.topIssues.length > 0 ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {summary.topIssues.map((item) => (
              <span
                key={item.name}
                className={`rounded-full px-3 py-1 text-xs font-semibold ${toneBadgeClasses[item.level]}`}
              >
                {shortAnalyteName(item.name)} {item.status}
              </span>
            ))}
          </div>
        ) : null}
      </section>

      <section className="card relative p-6">
        <img
          src="/head.png"
          alt=""
          className="pointer-events-none absolute -top-1 right-16 h-16 w-24 object-contain"
          aria-hidden="true"
        />
        <p className="text-base font-semibold text-ink">맞춤 인사이트</p>
        <div className="mt-3 space-y-2">
          {summary.insightCards.map((insight) => (
            <div
              key={insight.name}
              className="flex items-center gap-4 rounded-2xl border border-slate-120 bg-white px-3 py-3"
            >
              <div>
                <p className="text-base font-semibold leading-relaxed text-ink">
                  {insight.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

<section className="card p-6">
  <p className="text-base font-semibold text-ink">성분별 질환</p>

  <div className="mt-3">
    <button
      type="button"
      onClick={() => setShowDiseases(true)}
      className="w-full rounded-2xl bg-brand py-3 text-sm font-semibold text-white"
    >
      질환 보기
    </button>
  </div>

  <p className="mt-3 text-sm font-medium text-ink-light">
    ✓ 성분별 질환 정보를 확인하실 수 있습니다.
  </p>
</section>

      {showDiseases ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center px-4 pb-4">
          <div
            className="absolute inset-0 bg-slate-900/25"
            onClick={() => setShowDiseases(false)}
            aria-hidden="true"
          />
          <div className="relative max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white px-6 pb-8 pt-5 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="mx-auto h-1.5 w-12 rounded-full bg-slate-200" />
                <p className="mt-4 text-xl font-semibold text-ink">관련 질환</p>
              </div>
              <button
                type="button"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-500"
                onClick={() => setShowDiseases(false)}
                aria-label="닫기"
              >
                ×
              </button>
            </div>
            <div className="mt-5 divide-y divide-slate-100">
              {ANALYTE_NAMES.map((name) => (
                <div key={name} className="flex items-start gap-4 py-4">
                  <div className="w-24 text-sm font-semibold text-ink">
                    {shortAnalyteName(name)}
                  </div>
                  <div className="text-sm text-ink-light">
                    {DISEASE_MAP[name].join(", ")}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default Analysis;
