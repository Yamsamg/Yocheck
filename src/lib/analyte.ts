import { analyteMetaByName, ANALYTE_NAMES } from "../data/analytes";
import { AnalyteName, AnalyteResult, AnalyteStatus, TestResult } from "../types";

export type RiskLevel = "safe" | "care" | "caution" | "danger";

const levelStatuses = new Set<AnalyteStatus>(["음성", "±", "양성", "없음", "존재"]);

const statusLevels: Record<AnalyteStatus, number> = {
  정상: 0,
  관심: 1,
  위험: 2,
  음성: 0,
  "±": 1,
  양성: 2,
  상승: 1,
  저하: 1,
  "초기 신장손상": 1,
  고위험: 2,
  고요산: 2,
  낮음: 0,
  중간: 1,
  높음: 2,
  산성: 1,
  중성: 0,
  알칼리성: 1,
  없음: 0,
  존재: 1,
};

export const isLevelStatus = (status: AnalyteStatus) => levelStatuses.has(status);

export const statusToLevel = (status: AnalyteStatus) => statusLevels[status] ?? 0;

export const getRiskLevel = (status: AnalyteStatus): RiskLevel => {
  if (status === "위험" || status === "고위험" || status === "양성") {
    return "danger";
  }
  if (
    status === "상승" ||
    status === "저하" ||
    status === "초기 신장손상" ||
    status === "고요산" ||
    status === "높음" ||
    status === "낮음" ||
    status === "산성" ||
    status === "알칼리성"
  ) {
    return "caution";
  }
  if (status === "관심" || status === "±" || status === "중간" || status === "존재") {
    return "care";
  }
  return "safe";
};

export const getRiskLabel = (level: RiskLevel) => {
  switch (level) {
    case "safe":
      return "안심";
    case "care":
      return "관심";
    case "caution":
      return "주의";
    default:
      return "위험";
  }
};

export const formatAnalyteValue = (name: AnalyteName, result: AnalyteResult) => {
  if (typeof result.value === "number") {
    const unit = analyteMetaByName[name].unit;
    return `${result.value}${unit ? ` ${unit}` : ""}`;
  }
  return result.value;
};

const numericThresholds: Partial<Record<AnalyteName, number>> = {
  포도당: 15,
  마이크로알부민: 5,
  "요 크레아티닌": 15,
  요산: 1,
  pH: 0.3,
  비중: 0.004,
};

const getNumericThreshold = (name: AnalyteName) => numericThresholds[name] ?? 0.2;

export const hasRecentChange = (name: AnalyteName, results: AnalyteResult[]) => {
  if (results.length === 0) {
    return false;
  }

  const levels = results.map((result) => statusToLevel(result.status));
  if (new Set(levels).size > 1) {
    return true;
  }

  const numericValues = results
    .map((result) => (typeof result.value === "number" ? result.value : null))
    .filter((value): value is number => value !== null);

  if (numericValues.length === results.length) {
    const max = Math.max(...numericValues);
    const min = Math.min(...numericValues);
    return max - min >= getNumericThreshold(name);
  }

  return false;
};

const getTrendLabel = (name: AnalyteName, results: AnalyteResult[]) => {
  const levels = results.map((result) => statusToLevel(result.status));
  const lastLevels = levels.slice(-3);
  const positiveLabel = isLevelStatus(results[0].status) ? "검출" : "변동";

  if (lastLevels.length === 3) {
    if (lastLevels[0] < lastLevels[1] && lastLevels[1] < lastLevels[2]) {
      return `${name}: 3일 연속 상승`;
    }
    if (lastLevels[0] > lastLevels[1] && lastLevels[1] > lastLevels[2]) {
      return `${name}: 최근 완화`;
    }
  }

  const positiveCount = levels.filter((level) => level > 0).length;
  return `${name}: 5일 중 ${positiveCount}일 ${positiveLabel}`;
};

const getNumericLabel = (name: AnalyteName, results: AnalyteResult[]) => {
  const values = results
    .map((result) => result.value)
    .filter((value) => typeof value === "number") as number[];
  if (values.length !== results.length) {
    return getTrendLabel(name, results);
  }

  const latest = values[values.length - 1];
  const previous = values.slice(0, -1);
  if (previous.length === 0) {
    return `${name}: 최근 변화`;
  }

  const avg = previous.reduce((sum, value) => sum + value, 0) / previous.length;
  const delta = latest - avg;
  const threshold = getNumericThreshold(name);

  if (delta > threshold) {
    return `${name}: 최근 상승`;
  }
  if (delta < -threshold) {
    return `${name}: 최근 하락`;
  }
  return `${name}: 최근 변화 없음`;
};

export const buildChangeSummary = (history: TestResult[], count = 3) => {
  const recent = history.slice(-5);
  if (recent.length < 2) {
    return [] as { name: AnalyteName; text: string }[];
  }

  const items = ANALYTE_NAMES.map((name) => {
    const results = recent.map((result) => result.analytes[name]);
    const levels = results.map((result) => statusToLevel(result.status));
    const score = Math.max(...levels) - Math.min(...levels);
    const changed = hasRecentChange(name, results);
    const text = getNumericLabel(name, results);

    return {
      name,
      text,
      score,
      changed,
    };
  });

  return items
    .filter((item) => item.changed)
    .sort((a, b) => b.score - a.score)
    .slice(0, count)
    .map((item) => ({ name: item.name, text: item.text }));
};
