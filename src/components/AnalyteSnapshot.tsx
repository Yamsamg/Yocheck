import { useState } from "react";
import { Link } from "react-router-dom";
import { ANALYTE_NAMES } from "../data/analytes";
import { RiskLevel, statusToLevel } from "../lib/analyte";
import { TestResult } from "../types";
import ScoreTrendChart from "./ScoreTrendChart";

interface AnalyteSnapshotProps {
  recentResults: TestResult[];
}

const toneClasses: Record<RiskLevel, string> = {
  safe: "bg-status-safe",
  care: "bg-status-care",
  caution: "bg-status-caution",
  danger: "bg-status-danger",
};

const toneTextClasses: Record<RiskLevel, string> = {
  safe: "text-status-safeText",
  care: "text-status-careText",
  caution: "text-status-cautionText",
  danger: "text-status-dangerText",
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

const clampScore = (value: number) => Math.max(0, Math.min(100, value));

const analysisSummary =
  "최근 5일간 마이크로알부민과 요비중이 함께 증가하는 추세입니다.";

const analysisTextParts = [
  { text: "최근 5일간 ", className: "text-ink-light" },
  { text: "마이크로알부민", className: "font-semibold text-status-cautionText" },
  { text: "과 ", className: "text-ink-light" },
  { text: "요비중", className: "font-semibold text-status-cautionText" },
  { text: "이 함께 증가하는 추세입니다. ", className: "text-ink-light" },
  { text: "당뇨성 신장질환", className: "font-semibold text-status-dangerText" },
  { text: "이 진행 중일 가능성이 있습니다.", className: "text-ink-light" },
];

const formatShortDate = (dateISO: string) => {
  const date = new Date(dateISO);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${month}.${day}`;
};

const ScoreGauge = ({ score }: { score: number }) => {
  const clamped = clampScore(score);
  const radius = 52;
  const stroke = 10;
  const cx = 70;
  const cy = 70;
  const path = `M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`;

  return (
    <svg width={160} height={90} viewBox="0 0 140 70" className="block">
      <defs>
        <linearGradient id="scoreGaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#f59e7a" />
          <stop offset="55%" stopColor="#f6d365" />
          <stop offset="100%" stopColor="#7bdca5" />
        </linearGradient>
      </defs>
      <path
        d={path}
        stroke="#e2e8f0"
        strokeWidth={stroke}
        fill="none"
        strokeLinecap="round"
      />
      <path
        d={path}
        stroke="url(#scoreGaugeGradient)"
        strokeWidth={stroke}
        fill="none"
        strokeLinecap="round"
        pathLength={100}
        strokeDasharray={`${clamped} ${100 - clamped}`}
      />
      <text
        x={cx}
        y={cy - 8}
        textAnchor="middle"
        fontSize="26"
        fontFamily="Sora"
        fontWeight="600"
        fill="#0f172a"
      >
        {Math.round(clamped)}
        <tspan dx="4" fontSize="12" fontFamily="Noto Sans KR" fontWeight="500">
          점
        </tspan>
      </text>
    </svg>
  );
};

const AnalyteSnapshot = ({ recentResults }: AnalyteSnapshotProps) => {
  const [showDetails, setShowDetails] = useState(true);
  const recent = recentResults.slice(-5);

  if (recent.length === 0) {
    return (
      <section className="card p-5 text-center text-sm text-ink-light">
        최근 5일 데이터가 아직 없습니다.
      </section>
    );
  }

  const latestResult = recent[recent.length - 1];
  const levels = ANALYTE_NAMES.map((name) =>
    statusToLevel(latestResult.analytes[name].status)
  );
  const avgLevel = levels.reduce((sum, value) => sum + value, 0) / levels.length;
  const maxLevel = 2;
  const latestScore = clampScore(Math.round(100 - (avgLevel / maxLevel) * 100));
  const latestTone = getTone(avgLevel);
  const toneLabel =
    latestTone === "safe"
      ? "안심"
      : latestTone === "care"
        ? "관심"
        : latestTone === "caution"
          ? "주의"
          : "위험";

  const scoreSeries = recent.map((item) => {
    const itemLevels = ANALYTE_NAMES.map((name) =>
      statusToLevel(item.analytes[name].status)
    );
    const itemAvg = itemLevels.reduce((sum, value) => sum + value, 0) / itemLevels.length;
    return clampScore(Math.round(100 - (itemAvg / maxLevel) * 100));
  });
  const scoreLabels = recent.map((item) => formatShortDate(item.dateISO));
  const scoreTones = recent.map((item) => {
    const itemLevels = ANALYTE_NAMES.map((name) =>
      statusToLevel(item.analytes[name].status)
    );
    const itemAvg = itemLevels.reduce((sum, value) => sum + value, 0) / itemLevels.length;
    return getTone(itemAvg);
  });

  return (
    <section className="card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="section-title">최근 나의 추이</p>
          <p className="mt-1 text-xs text-ink-light">
            12개 항목을 하나의 점수로 묶어 흐름을 확인합니다.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowDetails((prev) => !prev)}
          className="rounded-full border border-brand/20 px-3 py-1 text-xs font-semibold text-brand transition hover:bg-brand-light"
          aria-expanded={showDetails}
        >
          {showDetails ? "접기" : "자세히 보기"}
        </button>
      </div>

      <div className="relative mt-4 rounded-2xl bg-slate-50 px-4 py-2">
        <span
          className={`absolute right-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-semibold ${toneClasses[latestTone]} ${toneTextClasses[latestTone]}`}
        >
          {toneLabel}
        </span>
        <p className="text-xs text-ink-light">가장 최근 점수</p>
        <div className="mt-1 flex items-center justify-center">
          <ScoreGauge score={latestScore} />
        </div>
      </div>

      {!showDetails ? (
        <p className="mt-3 text-base leading-relaxed text-ink-light">
          {analysisSummary}
        </p>
      ) : (
        <div className="mt-4 space-y-4">
          <div className="rounded-2xl bg-white p-3">
            <ScoreTrendChart values={scoreSeries} labels={scoreLabels} dotLevels={scoreTones} />
          </div>
          <Link
            to="/test/connect"
            className="flex w-full items-center justify-center rounded-2xl bg-brand px-4 py-3 text-sm font-semibold text-white"
          >
            시작하기
          </Link>
          <div className="rounded-2xl bg-white p-4">
            <p className="text-sm font-semibold text-ink">AI 분석</p>
            <p className="mt-2 text-base leading-relaxed">
              {analysisTextParts.map((part, index) => (
                <span key={`${part.text}-${index}`} className={part.className}>
                  {part.text}
                </span>
              ))}
            </p>
          </div>
        </div>
      )}
    </section>
  );
};

export default AnalyteSnapshot;
