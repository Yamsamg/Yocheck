import { useMemo, useState, type FocusEvent } from "react";
import ScoreTrendChart from "../components/ScoreTrendChart";
import { ANALYTE_NAMES } from "../data/analytes";
import { useTestHistory } from "../hooks/useTestHistory";
import { getRiskLevel, RiskLevel, statusToLevel } from "../lib/analyte";
import { AnalyteName, AnalyteResult, TestResult } from "../types";

type RangeOption = "summary" | "7" | "30";

interface ChartData {
  values: number[];
  labels: string[];
  dotLevels: RiskLevel[];
  valueLabels?: string[];
  results: AnalyteResult[];
}

const RANGE_OPTIONS: { label: string; value: RangeOption }[] = [
  { label: "종합", value: "summary" },
  { label: "7일", value: "7" },
  { label: "30일", value: "30" },
];

const ANALYTE_INSIGHTS: Record<AnalyteName, string> = {
  포도당: "혈당 조절, 당뇨 관련 변화",
  케톤체: "지방 대사, 케톤산증 관련 변화",
  단백질: "신장 여과 기능 관련 변화",
  마이크로알부민: "당뇨성 신장질환 관련 변화",
  "요 크레아티닌": "신장 배설 및 소변 농축 관련 변화",
  백혈구: "요로 감염/염증 관련 변화",
  요산: "요산 대사, 통풍 관련 변화",
  빌리루빈: "간 기능/담즙 배출 관련 변화",
  pH: "요로 환경, 결석/감염 관련 변화",
  비중: "수분 상태, 농축 정도 관련 변화",
  잠혈: "요로 손상/염증 관련 변화",
  "비타민 C": "측정 보정 필요 여부 관련 변화",
};

const ACTION_MAP: Record<AnalyteName, string> = {
  포도당:
    "당류/정제탄수(음료/빵/면) 3일만 줄이고 같은 조건으로 재측정(식후 2시간 이내 측정은 피하기)",
  케톤체:
    "탄수 섭취를 극단적으로 줄인 상태(단식/저탄)라면 즉시 완화 + 수분 섭취 후 재측정(당뇨 환자는 의료진 상담 권장)",
  단백질:
    "격한 운동/고단백 식사 후 측정이었다면 24-48시간 휴식 후 재검(지속 시 진료 권장)",
  마이크로알부민:
    "혈압/혈당 관리 강도를 올리는 주간 계획을 즉시 적용(예: 염분 줄이기 + 야간 간식 중단)하고 1-2주 내 재검 + 상담 예약",
  "요 크레아티닌":
    "측정 시간대를 고정(아침 첫 소변 등)해서 비교 가능하게 만들기(농도 변동 영향 최소화)",
  백혈구:
    "요로 자극 요인이 있었다면 48시간 후 재검(지속 양성이면 상담 권장)",
  요산:
    "맥주/내장류/진한 육수(퓨린) 섭취를 7일만 제한 + 수분 섭취 늘리기(추세 확인 후 지속)",
  빌리루빈:
    "수분 섭취 패턴을 고정(하루 2-3회 나눠 마시기)해서 변동을 줄이기",
  pH: "산성 지속 시: 수분 섭취를 늘리고 늦은 야식/고단백을 줄인 뒤 재측정(결석/통풍 병력 있으면 상담 권장)",
  비중:
    "하루 물 섭취를 한 번에가 아니라 분할로 바꾸고 3일 추세 확인(고비중이면 탈수 가능성)",
  잠혈:
    "격한 운동/월경/요로 자극 요인이 있었다면 48시간 후 재검(지속 양성이면 진료 권장)",
  "비타민 C":
    "검사 전 24시간 비타민C 고함량 보충제/음료를 피하고 재측정(포도당/잠혈/단백 결과 신뢰도 개선)",
};

const ACTION_HIGHLIGHTS: Partial<Record<AnalyteName, string>> = {
  포도당: "당류/정제탄수(음료/빵/면)",
};

const RECOMMENDATION_VISUALS: Record<AnalyteName, { src: string; alt: string }> = {
  포도당: { src: "/nobread.png", alt: "정제 탄수 줄이기" },
  케톤체: { src: "/eatbro.png", alt: "균형 식사" },
  단백질: { src: "/nohealth.png", alt: "휴식" },
  마이크로알부민: { src: "/waterdrink.png", alt: "수분 섭취" },
  "요 크레아티닌": { src: "/waterdrink.png", alt: "수분 섭취" },
  백혈구: { src: "/nohealth.png", alt: "휴식" },
  요산: { src: "/nocoffee.png", alt: "자극 음료 줄이기" },
  빌리루빈: { src: "/waterdrink.png", alt: "수분 섭취" },
  pH: { src: "/waterdrink.png", alt: "수분 섭취" },
  비중: { src: "/waterdrink.png", alt: "수분 섭취" },
  잠혈: { src: "/nohealth.png", alt: "휴식" },
  "비타민 C": { src: "/eatbro.png", alt: "식습관 조정" },
};

const renderHighlightedAction = (action: string, highlight?: string) => {
  if (!highlight) {
    return action;
  }
  const index = action.indexOf(highlight);
  if (index === -1) {
    return action;
  }
  return (
    <>
      {action.slice(0, index)}
      <span className="font-semibold text-brand">{highlight}</span>
      {action.slice(index + highlight.length)}
    </>
  );
};

const clampScore = (value: number) => Math.max(0, Math.min(100, value));

const formatShortDate = (dateISO: string) => {
  const date = new Date(dateISO);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${month}.${day}`;
};

const shortAnalyteName = (name: AnalyteName) => {
  switch (name) {
    case "요 크레아티닌":
      return "크레아티닌";
    default:
      return name;
  }
};

const getTone = (avgLevel: number): RiskLevel => {
  if (avgLevel <= 0.3) {
    return "safe";
  }
  if (avgLevel <= 0.8) {
    return "care";
  }
  if (avgLevel <= 1.4) {
    return "caution";
  }
  return "danger";
};

const formatChartValue = (name: AnalyteName, result: AnalyteResult) => {
  if (typeof result.value === "number") {
    if (name === "비중") {
      return result.value.toFixed(3);
    }
    if (name === "pH") {
      return result.value.toFixed(1);
    }
    return Math.round(result.value).toString();
  }
  if (result.status === "음성" || result.status === "없음") {
    return "-";
  }
  if (result.status === "양성" || result.status === "존재") {
    return "+";
  }
  return result.status;
};

const getSeriesSlice = (history: TestResult[], count: number) => {
  if (history.length === 0) {
    return [];
  }
  return history.slice(-count);
};

const buildSummarySeries = (series: TestResult[]) => {
  const maxLevel = 2;
  const values = series.map((item) => {
    const levels = ANALYTE_NAMES.map((name) => statusToLevel(item.analytes[name].status));
    const avgLevel = levels.reduce((sum, value) => sum + value, 0) / levels.length;
    return clampScore(Math.round(100 - (avgLevel / maxLevel) * 100));
  });

  const labels = series.map((item) => formatShortDate(item.dateISO));
  const dotLevels = series.map((item) => {
    const levels = ANALYTE_NAMES.map((name) => statusToLevel(item.analytes[name].status));
    const avgLevel = levels.reduce((sum, value) => sum + value, 0) / levels.length;
    return getTone(avgLevel);
  });
  const valueLabels = values.map((value) => Math.round(value).toString());

  return { values, labels, dotLevels, valueLabels };
};

const buildAnalyteSeries = (series: TestResult[], name: AnalyteName) => {
  const results = series.map((item) => item.analytes[name]);
  const values = results.map((result) =>
    typeof result.value === "number" ? result.value : statusToLevel(result.status)
  );
  const labels = series.map((item) => formatShortDate(item.dateISO));
  const dotLevels = series.map((item) => getRiskLevel(item.analytes[name].status));
  const valueLabels = results.map((result) => formatChartValue(name, result));

  return { values, labels, dotLevels, valueLabels, results };
};

const getAverage = (values: number[]) =>
  values.length === 0 ? 0 : values.reduce((sum, value) => sum + value, 0) / values.length;

const getTrendDirection = (values: number[], threshold: number) => {
  if (values.length < 2) {
    return "flat";
  }
  const delta = values[values.length - 1] - values[0];
  if (Math.abs(delta) < threshold) {
    return "flat";
  }
  return delta > 0 ? "up" : "down";
};

const getRiskCount = (item: TestResult, target?: AnalyteName) => {
  if (target) {
    return getRiskLevel(item.analytes[target].status) === "safe" ? 0 : 1;
  }
  return ANALYTE_NAMES.reduce((sum, name) => {
    return sum + (getRiskLevel(item.analytes[name].status) === "safe" ? 0 : 1);
  }, 0);
};

const getActionRecommendation = (name: AnalyteName, results: AnalyteResult[]) => {
  if (results.length === 0) {
    return { action: ACTION_MAP[name], triggered: false };
  }

  const statuses = results.map((result) => result.status);
  const levels = statuses.map((status) => statusToLevel(status));
  const numericValues = results
    .map((result) => (typeof result.value === "number" ? result.value : null))
    .filter((value): value is number => value !== null);

  const splitIndex = Math.max(1, Math.floor(results.length / 2));
  const firstHalf = results.slice(0, splitIndex);
  const secondHalf = results.slice(splitIndex);
  const avgFirst = getAverage(firstHalf.map((result) => statusToLevel(result.status)));
  const avgSecond = getAverage(secondHalf.map((result) => statusToLevel(result.status)));
  const lastStatus = statuses[statuses.length - 1];
  const prevStatus = statuses[statuses.length - 2];

  const countStatus = (list: AnalyteResult[], status: AnalyteResult["status"]) =>
    list.filter((item) => item.status === status).length;

  let triggered = false;

  switch (name) {
    case "포도당": {
      const avgRising = avgSecond - avgFirst >= 0.4;
      const dangerIncrease =
        countStatus(secondHalf, "위험") > countStatus(firstHalf, "위험");
      triggered = avgRising || dangerIncrease;
      break;
    }
    case "케톤체":
    case "단백질": {
      const transition = prevStatus === "음성" && (lastStatus === "±" || lastStatus === "양성");
      const persistent = statuses.slice(-2).every((status) => status === "양성");
      triggered = transition || persistent;
      break;
    }
    case "마이크로알부민": {
      const wasNormal = statuses.slice(0, -1).includes("정상");
      const nowUp = lastStatus === "상승";
      const numericUp =
        numericValues.length >= 3 &&
        numericValues.slice(-3)[1] > numericValues.slice(-3)[0] &&
        numericValues.slice(-3)[2] > numericValues.slice(-3)[1];
      triggered = (wasNormal && nowUp) || numericUp;
      break;
    }
    case "요 크레아티닌": {
      if (numericValues.length >= 3) {
        const recent = numericValues.slice(-3);
        triggered = (recent[1] > recent[0] && recent[2] > recent[1]) ||
          (recent[1] < recent[0] && recent[2] < recent[1]);
      } else {
        triggered =
          statuses.slice(-2).every((status) => status === "상승") ||
          statuses.slice(-2).every((status) => status === "저하");
      }
      break;
    }
    case "백혈구": {
      const transition = prevStatus === "음성" && lastStatus === "양성";
      const persistent = statuses.slice(-2).every((status) => status === "양성");
      triggered = transition || persistent;
      break;
    }
    case "요산": {
      const dangerIncrease =
        countStatus(secondHalf, "고요산") > countStatus(firstHalf, "고요산");
      triggered = dangerIncrease || lastStatus === "고요산";
      break;
    }
    case "빌리루빈": {
      const highPersistent = statuses.slice(-2).every((status) => status === "높음");
      const wideSwing = Math.max(...levels) - Math.min(...levels) >= 2;
      triggered = highPersistent || wideSwing;
      break;
    }
    case "pH": {
      const recent = statuses.slice(-3);
      triggered =
        recent.length === 3 &&
        (recent.every((status) => status === "산성") ||
          recent.every((status) => status === "알칼리성"));
      break;
    }
    case "비중": {
      const recent = statuses.slice(-3);
      triggered =
        recent.length === 3 &&
        (recent.every((status) => status === "높음") ||
          recent.every((status) => status === "낮음"));
      break;
    }
    case "잠혈": {
      const transition = prevStatus === "음성" && lastStatus === "양성";
      const persistent = statuses.slice(-2).every((status) => status === "양성");
      triggered = transition || persistent;
      break;
    }
    case "비타민 C": {
      const recent = statuses.slice(-5);
      const repeated = recent.filter((status) => status === "존재").length >= 2;
      triggered = repeated;
      break;
    }
    default:
      triggered = false;
      break;
  }

  return { action: ACTION_MAP[name], triggered };
};

const Trends = () => {
  const { history } = useTestHistory();
  const initialAnalyte = ANALYTE_NAMES[0] ?? ("포도당" as AnalyteName);
  const [range, setRange] = useState<RangeOption>("summary");
  const [selectedAnalyte, setSelectedAnalyte] = useState<AnalyteName>(initialAnalyte);
  const [isAnalyteOpen, setIsAnalyteOpen] = useState(false);

  const rangeCount = range === "summary" ? 5 : Number(range);
  const rangeLabel = range === "summary" ? "최근 5일" : `최근 ${range}일`;
  const series = useMemo(
    () => getSeriesSlice(history, rangeCount),
    [history, rangeCount]
  );

  const chartData = useMemo<ChartData | null>(() => {
    if (series.length === 0) {
      return null;
    }
    if (range === "summary") {
      return { ...buildSummarySeries(series), results: [] as AnalyteResult[] };
    }
    return buildAnalyteSeries(series, selectedAnalyte);
  }, [range, series, selectedAnalyte]);

  const analysisText = useMemo(() => {
    if (!chartData || chartData.values.length === 0) {
      return "표시할 데이터가 부족합니다.";
    }
    const values = chartData.values;
    const valueRange = Math.max(...values) - Math.min(...values);
    const threshold = range === "summary" ? 2 : Math.max(0.2, valueRange * 0.12);
    const direction = getTrendDirection(values, threshold);
    const trendLabel =
      direction === "up" ? "상승" : direction === "down" ? "하락" : "유지";
    const latestLabel = chartData.valueLabels
      ? chartData.valueLabels[chartData.valueLabels.length - 1]
      : Math.round(values[values.length - 1]).toString();

    const riskCounts = series.map((item) =>
      getRiskCount(item, range === "summary" ? undefined : selectedAnalyte)
    );
    const splitIndex = Math.max(1, Math.floor(riskCounts.length / 2));
    const riskFirst = getAverage(riskCounts.slice(0, splitIndex));
    const riskSecond = getAverage(riskCounts.slice(splitIndex));
    const riskTrend =
      riskSecond < riskFirst ? "down" : riskSecond > riskFirst ? "up" : "flat";

    const notes: string[] = [];

    if (range === "summary") {
      notes.push(
        `${rangeLabel} 종합 점수는 ${trendLabel} 흐름입니다. 현재 점수는 ${latestLabel}점입니다.`
      );
    } else {
      notes.push(
        `${rangeLabel} 동안 ${selectedAnalyte}는 ${trendLabel} 흐름입니다. 최근 값은 ${latestLabel}입니다.`
      );
    }

    if (riskTrend === "down") {
      notes.push("주의 신호가 줄어들어 좋아지는 흐름입니다.");
    } else if (riskTrend === "up") {
      notes.push("주의 신호가 늘어나 추가 관찰이 필요합니다.");
    } else {
      notes.push("주의 신호의 변화 폭은 크지 않습니다.");
    }

    if (range === "summary") {
      notes.push("변동이 큰 항목을 함께 확인해 주세요.");
    } else {
      notes.push(`${selectedAnalyte}는 ${ANALYTE_INSIGHTS[selectedAnalyte]}와 연관될 수 있습니다.`);
    }

    return notes.join(" ");
  }, [chartData, range, rangeLabel, selectedAnalyte, series]);

  const recommendation = useMemo(() => {
    if (series.length === 0) {
      return { action: "데이터가 부족합니다.", triggered: false };
    }
    const analyteResults = series.map((item) => item.analytes[selectedAnalyte]);
    return getActionRecommendation(selectedAnalyte, analyteResults);
  }, [series, selectedAnalyte]);

  if (history.length === 0) {
    return (
      <div className="card p-6 text-center text-sm text-ink-light">
        아직 기록된 추이가 없습니다.
      </div>
    );
  }

  const recommendationVisual = RECOMMENDATION_VISUALS[selectedAnalyte];

  const handleAnalyteSelect = (name: AnalyteName) => {
    setSelectedAnalyte(name);
    setIsAnalyteOpen(false);
  };

  const handleAnalyteBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setIsAnalyteOpen(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="section-title">나의 추이</p>
            <p className="mt-1 text-xs text-ink-light">
              종합 점수와 항목별 변화 흐름을 함께 확인합니다.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center rounded-full border border-slate-200 bg-white p-1">
              {RANGE_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setRange(option.value)}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                    range === option.value
                      ? "bg-brand-light text-brand"
                      : "text-slate-500"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <div className="relative" tabIndex={0} onBlur={handleAnalyteBlur}>
              <span className="ml-1 text-[11px] font-semibold text-ink-light">피쳐</span>
              <button
                type="button"
                onClick={() => setIsAnalyteOpen((prev) => !prev)}
                className="mt-1 flex min-w-[160px] items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-ink shadow-sm transition hover:border-brand/30"
                aria-expanded={isAnalyteOpen}
              >
                <span>{shortAnalyteName(selectedAnalyte)}</span>
                <span className="flex items-center gap-2 text-xs text-ink-light">
                  선택
                  <svg
                    viewBox="0 0 20 20"
                    className={`h-4 w-4 transition ${isAnalyteOpen ? "rotate-180" : ""}`}
                    fill="none"
                    stroke="currentColor"
                  >
                    <path d="M5 7l5 5 5-5" strokeWidth="1.8" strokeLinecap="round" />
                  </svg>
                </span>
              </button>
              {isAnalyteOpen ? (
                <div className="absolute right-0 z-20 mt-2 w-56 rounded-2xl border border-slate-200 bg-white p-2 shadow-lg">
                  <div className="px-2 pb-1 text-xs font-semibold text-ink-light">
                    피쳐 선택
                  </div>
                  <div className="space-y-1">
                    {ANALYTE_NAMES.map((name) => {
                      const isSelected = name === selectedAnalyte;
                      return (
                        <button
                          key={name}
                          type="button"
                          onClick={() => handleAnalyteSelect(name)}
                          className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-semibold transition ${
                            isSelected
                              ? "bg-brand-light text-brand"
                              : "text-ink hover:bg-slate-50"
                          }`}
                        >
                          <span>{shortAnalyteName(name)}</span>
                          {isSelected ? (
                            <span className="text-xs font-semibold text-brand">선택</span>
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>

        <div className="mt-4 rounded-2xl bg-white p-3">
          {chartData ? (
            <ScoreTrendChart
              values={chartData.values}
              labels={chartData.labels}
              dotLevels={chartData.dotLevels}
              valueLabels={chartData.valueLabels}
            />
          ) : (
            <div className="py-10 text-center text-sm text-ink-light">
              표시할 데이터가 부족합니다.
            </div>
          )}
        </div>
      </section>

      <section className="card p-5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-semibold text-ink">AI 해석</p>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-ink-light">
            {rangeLabel}
          </span>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-ink-light">{analysisText}</p>
      </section>

      <section className="card p-5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-semibold text-ink">추천 행동</p>
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              recommendation.triggered
                ? "bg-status-caution/20 text-status-cautionText"
                : "bg-slate-100 text-ink-light"
            }`}
          >
            {recommendation.triggered ? "변화 감지" : "예방 안내"}
          </span>
        </div>
        <div className="mt-4 grid grid-cols-[140px_1fr] items-center gap-4">
          <div className="flex h-full items-center justify-center rounded-2xl bg-slate-50/80 p-2">
            <img
              src={recommendationVisual.src}
              alt={recommendationVisual.alt}
              className="h-36 w-36 object-contain"
              loading="lazy"
            />
          </div>
          <p className="text-sm leading-relaxed text-ink">
            {renderHighlightedAction(
              recommendation.action,
              ACTION_HIGHLIGHTS[selectedAnalyte]
            )}
          </p>
        </div>
      </section>
    </div>
  );
};

export default Trends;
