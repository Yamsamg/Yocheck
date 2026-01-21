import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ScoreTrendChart from "../components/ScoreTrendChart";
import StatusBadge from "../components/StatusBadge";
import { ANALYTE_NAMES, analyteMetaByName } from "../data/analytes";
import { useTestHistory } from "../hooks/useTestHistory";
import {
  formatAnalyteValue,
  getRiskLevel,
  RiskLevel,
  statusToLevel,
} from "../lib/analyte";
import { formatDateLabel, formatTimeLabel } from "../lib/dates";
import { AnalyteName, AnalyteResult } from "../types";

const clamp = (value: number) => Math.max(0, Math.min(1, value));

const getBarPosition = (name: AnalyteName, result: AnalyteResult) => {
  const meta = analyteMetaByName[name];
  if (typeof result.value === "number" && meta.range) {
    const { min, max } = meta.range;
    return clamp((result.value - min) / (max - min));
  }

  if (meta.levels?.length) {
    const index = meta.levels.indexOf(result.status);
    const maxIndex = Math.max(meta.levels.length - 1, 1);
    return clamp(index / maxIndex);
  }

  return clamp(statusToLevel(result.status) / 2);
};

const toneFillClasses: Record<RiskLevel, string> = {
  safe: "bg-status-safe",
  care: "bg-status-care",
  caution: "bg-status-caution",
  danger: "bg-status-danger",
};

const toneDotClasses: Record<RiskLevel, string> = {
  safe: "border-status-safeText",
  care: "border-status-careText",
  caution: "border-status-cautionText",
  danger: "border-status-dangerText",
};

const AnalyteBar = ({
  position,
  status,
}: {
  position: number;
  status: AnalyteResult["status"];
}) => {
  const tone = getRiskLevel(status);
  const clamped = clamp(position);

  return (
    <div className="relative h-2 w-full rounded-full bg-slate-200">
      <div
        className={`absolute left-0 top-0 h-2 rounded-full ${toneFillClasses[tone]}`}
        style={{ width: `${clamped * 100}%` }}
      />
      <div
        className={`absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-white shadow-sm ${toneDotClasses[tone]}`}
        style={{ left: `${clamped * 100}%` }}
      />
    </div>
  );
};

const DETAIL_NOTES = [
  "가장 최근 5일간의 검사 결과를 보여줍니다.",
  "좌측부터 가장 최근 데이터입니다.",
  "하루에 여러 번 검사 시 가장 최근 데이터 기준으로 표시됩니다.",
];

const ANALYTE_DETAILS: Record<AnalyteName, { description: string }> = {
  포도당: {
    description:
      "포도당은 체내 에너지로 사용하는 당입니다. 소변에서 수치가 높아지면 일시적인 변화나 당 대사와 관련된 신호일 수 있습니다.",
  },
  케톤체: {
    description:
      "케톤체는 지방이 에너지로 사용될 때 생성됩니다. 식사량, 활동량, 수분 상태에 따라 수치가 달라질 수 있습니다.",
  },
  단백질: {
    description:
      "단백질은 보통 소변에 거의 나타나지 않습니다. 운동이나 수분 상태 등에 의해 일시적으로 변동될 수 있습니다.",
  },
  마이크로알부민: {
    description:
      "미량의 알부민 배출을 확인하는 지표로, 신장 여과 상태의 변화를 살펴보는 데 참고합니다.",
  },
  "요 크레아티닌": {
    description:
      "요 크레아티닌은 근육 대사의 부산물로, 소변의 농축 정도와 관련이 있습니다.",
  },
  백혈구: {
    description:
      "백혈구는 요로 감염이나 염증과 관련될 수 있어 최근 변화를 함께 확인합니다.",
  },
  요산: {
    description:
      "요산은 푸린 대사의 부산물입니다. 소변 배출량은 식이와 수분 섭취에 따라 달라질 수 있습니다.",
  },
  빌리루빈: {
    description:
      "빌리루빈은 간과 담도 상태를 반영하는 지표로, 최근 변화를 함께 확인합니다.",
  },
  pH: {
    description:
      "소변의 산성도를 나타내는 지표입니다. 식사 구성과 수분 섭취에 따라 수치가 변동됩니다.",
  },
  비중: {
    description:
      "소변의 농축 정도를 보여주는 지표로, 수분 섭취량과 땀 배출 등에 따라 변동될 수 있습니다.",
  },
  잠혈: {
    description:
      "소변에 혈액 성분이 섞였는지 확인하는 항목입니다. 일시적 요인에 의해 결과가 달라질 수 있습니다.",
  },
  "비타민 C": {
    description:
      "비타민 C는 일부 항목 결과에 영향을 줄 수 있어 존재 여부를 함께 확인합니다.",
  },
};

const shortAnalyteName = (name: AnalyteName) => {
  switch (name) {
    case "요 크레아티닌":
      return "크레아티닌";
    default:
      return name;
  }
};

const formatShortDate = (dateISO: string) => {
  const date = new Date(dateISO);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${month}.${day}`;
};

const formatListValue = (name: AnalyteName, result: AnalyteResult) => {
  if (name === "pH") {
    return result.status;
  }
  if (name === "비중") {
    if (result.status === "낮음") {
      return "+";
    }
    if (result.status === "높음") {
      return "+++";
    }
    return "++";
  }
  if (name === "비타민 C") {
    return result.status === "존재" ? "+" : "-";
  }
  return formatAnalyteValue(name, result);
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
  if (result.status === "음성") {
    return "-";
  }
  if (result.status === "양성") {
    return "+";
  }
  if (result.status === "존재") {
    return "+";
  }
  if (result.status === "없음") {
    return "-";
  }
  return String(result.value);
};

const Results = () => {
  const { id } = useParams();
  const { latest, getById, history } = useTestHistory();
  const navigate = useNavigate();
  const timerRef = useRef<number | null>(null);
  const result = id ? getById(id) : latest;
  const [selectedAnalyte, setSelectedAnalyte] = useState<AnalyteName | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const trendData = useMemo(() => {
    if (!selectedAnalyte) {
      return null;
    }
    const recent = history.slice(-5);
    const values = recent.map((item) => {
      const analyte = item.analytes[selectedAnalyte];
      if (typeof analyte.value === "number") {
        return analyte.value;
      }
      return statusToLevel(analyte.status);
    });
    const labels = recent.map((item) => formatShortDate(item.dateISO));
    const dotLevels = recent.map((item) =>
      getRiskLevel(item.analytes[selectedAnalyte].status)
    );
    const valueLabels = recent.map((item) =>
      formatChartValue(selectedAnalyte, item.analytes[selectedAnalyte])
    );

    return {
      values,
      labels,
      dotLevels,
      valueLabels,
    };
  }, [history, selectedAnalyte]);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  if (!result) {
    return (
      <div className="card p-6 text-center text-sm text-ink-light">
        해당 검사 결과를 찾을 수 없습니다.
      </div>
    );
  }

  const selectedResult = selectedAnalyte ? result.analytes[selectedAnalyte] : null;
  const selectedDetail = selectedAnalyte ? ANALYTE_DETAILS[selectedAnalyte] : null;

  const handlePrecisionAnalysis = () => {
    if (isAnalyzing) {
      return;
    }
    setIsAnalyzing(true);
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      navigate(`/analysis/${result.id}`);
    }, 1200);
  };

  return (
    <div className="space-y-6">
      <section className="card p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="section-title">검사 결과 상세</p>
            <div className="mt-2 flex flex-wrap gap-3 text-sm text-ink-light">
              <span>{formatDateLabel(result.dateISO)}</span>
              <span>{formatTimeLabel(result.dateISO)}</span>
              <span className="chip">측정 완료</span>
            </div>
          </div>
          <button
            type="button"
            onClick={handlePrecisionAnalysis}
            className="inline-flex items-center justify-center rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70"
            disabled={isAnalyzing}
          >
            정밀분석 하기
          </button>
        </div>
      </section>

      <section className="card">
        <div className="grid grid-cols-[minmax(84px,1fr)_minmax(120px,2fr)_minmax(64px,0.9fr)_minmax(64px,0.9fr)] gap-3 px-4 pb-2 pt-4 text-[11px] font-semibold text-ink-light">
          <span>피쳐</span>
          <span>가로바 그래프</span>
          <span className="text-right">실제 수치</span>
          <span className="text-right">위험 난도</span>
        </div>
        <div className="divide-y divide-slate-100">
          {ANALYTE_NAMES.map((name) => {
            const item = result.analytes[name];
            return (
              <button
                key={name}
                type="button"
                onClick={() => setSelectedAnalyte(name)}
                className="w-full px-4 py-4 text-left transition hover:bg-slate-50/70"
              >
                <div className="grid grid-cols-[minmax(84px,1fr)_minmax(120px,2fr)_minmax(64px,0.9fr)_minmax(64px,0.9fr)] items-center gap-3">
                  <span className="text-sm font-semibold text-ink">
                    {shortAnalyteName(name)}
                  </span>
                  <AnalyteBar position={getBarPosition(name, item)} status={item.status} />
                  <span className="text-xs font-semibold text-ink text-right">
                    {formatListValue(name, item)}
                  </span>
                  <div className="justify-self-end">
                    <StatusBadge status={item.status} />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {selectedAnalyte && selectedDetail && selectedResult ? (
        <div className="fixed inset-0 z-40 flex items-end justify-center px-4 pb-4">
          <div
            className="absolute inset-0 bg-slate-900/25"
            onClick={() => setSelectedAnalyte(null)}
            aria-hidden="true"
          />
          <div className="relative max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white px-6 pb-8 pt-5 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="mx-auto h-1.5 w-12 rounded-full bg-slate-200" />
                <p className="mt-4 text-xl font-semibold text-ink">{selectedAnalyte}</p>
              </div>
              <button
                type="button"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-500"
                onClick={() => setSelectedAnalyte(null)}
                aria-label="닫기"
              >
                ×
              </button>
            </div>

            <div className="mt-5 space-y-5">
              <div>
                <p className="text-sm font-semibold text-ink">Q. {selectedAnalyte}란?</p>
                <p className="mt-2 text-sm leading-relaxed text-ink-light">
                  {selectedDetail.description}
                </p>
              </div>

              <div className="rounded-2xl bg-slate-50 p-4">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-ink-light">최근 결과</span>
                  <span className="font-semibold text-ink">
                    {formatAnalyteValue(selectedAnalyte, selectedResult)}
                  </span>
                  <StatusBadge status={selectedResult.status} />
                </div>
              </div>

              <div>
                <p className="text-sm font-semibold text-ink">
                  Q. 나의 {selectedAnalyte} 추이는?
                </p>
                <div className="mt-3 rounded-2xl bg-slate-50 p-4">
                  {trendData ? (
                    <ScoreTrendChart
                      values={trendData.values}
                      labels={trendData.labels}
                      dotLevels={trendData.dotLevels}
                      valueLabels={trendData.valueLabels}
                    />
                  ) : null}
                </div>
                <div className="mt-3 space-y-2 text-xs text-ink-light">
                  {DETAIL_NOTES.map((note) => (
                    <div key={note} className="flex items-start gap-2">
                      <span className="mt-1 h-1.5 w-1.5 rounded-full bg-slate-300" />
                      <span>{note}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {isAnalyzing ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-slate-900/35 backdrop-blur-sm" />
          <div className="relative flex flex-col items-center gap-4 rounded-2xl bg-white/90 px-6 py-5 text-center shadow-xl">
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-brand/30 border-t-brand" />
            <p className="text-sm font-semibold text-ink">정밀검사 중입니다.</p>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default Results;
