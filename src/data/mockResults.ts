import { analyteMetaByName } from "./analytes";
import { AnalyteName, AnalyteResult, AnalyteStatus, TestResult } from "../types";

const DAYS = 12;

const glucoseSeries = [92, 96, 98, 105, 112, 118, 130, 120, 108, 102, 96, 110];
const ketoneSeries: AnalyteStatus[] = [
  "음성",
  "음성",
  "음성",
  "±",
  "음성",
  "음성",
  "양성",
  "±",
  "음성",
  "음성",
  "±",
  "음성",
];
const proteinSeries: AnalyteStatus[] = [
  "음성",
  "±",
  "음성",
  "±",
  "양성",
  "±",
  "음성",
  "음성",
  "±",
  "음성",
  "±",
  "양성",
];
const microAlbuminSeries = [12, 15, 18, 22, 28, 34, 40, 36, 30, 26, 32, 38];
const creatinineSeries = [72, 80, 92, 105, 98, 110, 220, 135, 115, 100, 85, 55];
const uricAcidSeries = [4.8, 5.1, 5.6, 6.2, 6.8, 7.2, 7.6, 6.9, 6.4, 6.7, 7.8, 8.1];
const bilirubinSeries = [0.2, 0.3, 0.4, 0.6, 0.8, 1.0, 1.4, 1.1, 0.9, 0.7, 0.5, 1.3];
const phSeries = [6.4, 6.2, 6.0, 5.8, 5.6, 5.5, 5.7, 6.0, 6.3, 6.8, 7.2, 7.4];
const sgSeries = [1.008, 1.01, 1.012, 1.016, 1.018, 1.022, 1.026, 1.028, 1.024, 1.02, 1.014, 1.029];
const bloodSeries: AnalyteStatus[] = [
  "음성",
  "음성",
  "양성",
  "음성",
  "음성",
  "양성",
  "음성",
  "음성",
  "양성",
  "음성",
  "음성",
  "음성",
];
const whiteBloodCellSeries: AnalyteStatus[] = [
  "음성",
  "음성",
  "음성",
  "양성",
  "음성",
  "음성",
  "양성",
  "음성",
  "양성",
  "음성",
  "음성",
  "양성",
];
const vitaminCSeries: AnalyteStatus[] = [
  "없음",
  "없음",
  "존재",
  "없음",
  "존재",
  "없음",
  "존재",
  "존재",
  "없음",
  "없음",
  "존재",
  "없음",
];

const getGlucoseStatus = (value: number): AnalyteStatus => {
  if (value >= 126) {
    return "위험";
  }
  if (value >= 100) {
    return "관심";
  }
  return "정상";
};

const getMicroAlbuminStatus = (value: number): AnalyteStatus => {
  return value >= 30 ? "상승" : "정상";
};

const getCreatinineStatus = (value: number): AnalyteStatus => {
  if (value < 60) {
    return "저하";
  }
  if (value > 200) {
    return "상승";
  }
  return "정상";
};

const getUricAcidStatus = (value: number): AnalyteStatus => {
  return value > 7 ? "고요산" : "정상";
};

const getBilirubinStatus = (value: number): AnalyteStatus => {
  if (value < 0.4) {
    return "낮음";
  }
  if (value > 1.0) {
    return "높음";
  }
  return "중간";
};

const getPhStatus = (value: number): AnalyteStatus => {
  if (value < 6.0) {
    return "산성";
  }
  if (value > 7.0) {
    return "알칼리성";
  }
  return "중성";
};

const getSgStatus = (value: number): AnalyteStatus => {
  if (value < 1.01) {
    return "낮음";
  }
  if (value > 1.025) {
    return "높음";
  }
  return "정상";
};

const makeResult = (
  name: AnalyteName,
  value: string | number,
  status: AnalyteStatus
): AnalyteResult => {
  return {
    value,
    status,
    reference: analyteMetaByName[name].reference,
  };
};

export const generateMockResults = (): TestResult[] => {
  const now = new Date();
  const results: TestResult[] = [];

  for (let i = 0; i < DAYS; i += 1) {
    const date = new Date(now);
    date.setDate(now.getDate() - (DAYS - 1 - i));
    date.setHours(10, 30, 0, 0);

    const glucoseValue = glucoseSeries[i];
    const microAlbuminValue = microAlbuminSeries[i];
    const creatinineValue = creatinineSeries[i];
    const uricAcidValue = uricAcidSeries[i];
    const bilirubinValue = bilirubinSeries[i];
    const phValue = phSeries[i];
    const sgValue = sgSeries[i];

    const analytes: Record<AnalyteName, AnalyteResult> = {
      포도당: makeResult(
        "포도당",
        glucoseValue,
        getGlucoseStatus(glucoseValue)
      ),
      케톤체: makeResult("케톤체", ketoneSeries[i], ketoneSeries[i]),
      단백질: makeResult("단백질", proteinSeries[i], proteinSeries[i]),
      마이크로알부민: makeResult(
        "마이크로알부민",
        Number(microAlbuminValue.toFixed(1)),
        getMicroAlbuminStatus(microAlbuminValue)
      ),
      "요 크레아티닌": makeResult(
        "요 크레아티닌",
        Number(creatinineValue.toFixed(1)),
        getCreatinineStatus(creatinineValue)
      ),
      백혈구: makeResult("백혈구", whiteBloodCellSeries[i], whiteBloodCellSeries[i]),
      요산: makeResult(
        "요산",
        Number(uricAcidValue.toFixed(1)),
        getUricAcidStatus(uricAcidValue)
      ),
      빌리루빈: makeResult(
        "빌리루빈",
        getBilirubinStatus(bilirubinValue),
        getBilirubinStatus(bilirubinValue)
      ),
      pH: makeResult("pH", Number(phValue.toFixed(1)), getPhStatus(phValue)),
      비중: makeResult("비중", Number(sgValue.toFixed(3)), getSgStatus(sgValue)),
      잠혈: makeResult("잠혈", bloodSeries[i], bloodSeries[i]),
      "비타민 C": makeResult("비타민 C", vitaminCSeries[i], vitaminCSeries[i]),
    };

    results.push({
      id: `test-${date.getTime()}`,
      dateISO: date.toISOString(),
      timestamp: date.getTime(),
      analytes,
    });
  }

  return results;
};
