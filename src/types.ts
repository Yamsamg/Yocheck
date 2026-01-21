export type AnalyteName =
  | "포도당"
  | "케톤체"
  | "단백질"
  | "마이크로알부민"
  | "요 크레아티닌"
  | "백혈구"
  | "요산"
  | "빌리루빈"
  | "pH"
  | "비중"
  | "잠혈"
  | "비타민 C";

export type AnalyteStatus =
  | "정상"
  | "관심"
  | "위험"
  | "음성"
  | "±"
  | "양성"
  | "상승"
  | "저하"
  | "초기 신장손상"
  | "고위험"
  | "고요산"
  | "낮음"
  | "중간"
  | "높음"
  | "산성"
  | "중성"
  | "알칼리성"
  | "없음"
  | "존재";

export interface AnalyteResult {
  value: string | number;
  status: AnalyteStatus;
  reference?: string;
}

export interface TestResult {
  id: string;
  dateISO: string;
  timestamp: number;
  analytes: Record<AnalyteName, AnalyteResult>;
}

export interface UserPreferences {
  snapshotFilter: "changed" | "all";
  trendRange: "7" | "30" | "90" | "all";
}
