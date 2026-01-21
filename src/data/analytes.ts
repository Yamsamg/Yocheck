import { AnalyteName, AnalyteStatus } from "../types";

export type AnalyteType = "level" | "numeric" | "status";

export interface AnalyteDefinition {
  name: AnalyteName;
  type: AnalyteType;
  unit?: string;
  reference?: string;
  levels?: AnalyteStatus[];
  range?: {
    min: number;
    max: number;
    normalMin?: number;
    normalMax?: number;
  };
}

export const ANALYTES: AnalyteDefinition[] = [
  {
    name: "포도당",
    type: "numeric",
    unit: "mg/dL",
    reference: "(정상: < 100)",
    levels: ["정상", "관심", "위험"],
    range: { min: 60, max: 180, normalMin: 70, normalMax: 99 },
  },
  {
    name: "케톤체",
    type: "level",
    reference: "(정상: 음성)",
    levels: ["음성", "±", "양성"],
  },
  {
    name: "단백질",
    type: "level",
    reference: "(정상: 음성)",
    levels: ["음성", "±", "양성"],
  },
  {
    name: "마이크로알부민",
    type: "numeric",
    unit: "mg/L",
    reference: "(정상: < 30)",
    levels: ["정상", "상승"],
    range: { min: 0, max: 200, normalMax: 30 },
  },
  {
    name: "요 크레아티닌",
    type: "numeric",
    unit: "mg/dL",
    reference: "(정상: 60-200)",
    levels: ["저하", "정상", "상승"],
    range: { min: 20, max: 250, normalMin: 60, normalMax: 200 },
  },
  {
    name: "백혈구",
    type: "level",
    reference: "(정상: 음성)",
    levels: ["음성", "양성"],
  },
  {
    name: "요산",
    type: "numeric",
    unit: "mg/dL",
    reference: "(정상: ≤ 7.0)",
    levels: ["정상", "고요산"],
    range: { min: 2, max: 12, normalMax: 7 },
  },
  {
    name: "빌리루빈",
    type: "status",
    reference: "(낮음-높음)",
    levels: ["낮음", "중간", "높음"],
  },
  {
    name: "pH",
    type: "numeric",
    reference: "(정상: 6.0-7.0)",
    levels: ["산성", "중성", "알칼리성"],
    range: { min: 4.5, max: 8.5, normalMin: 6.0, normalMax: 7.0 },
  },
  {
    name: "비중",
    type: "numeric",
    reference: "(정상: 1.010-1.025)",
    levels: ["낮음", "정상", "높음"],
    range: { min: 1.0, max: 1.035, normalMin: 1.01, normalMax: 1.025 },
  },
  {
    name: "잠혈",
    type: "level",
    reference: "(정상: 음성)",
    levels: ["음성", "양성"],
  },
  {
    name: "비타민 C",
    type: "status",
    reference: "(존재 시 결과 보정 적용)",
    levels: ["없음", "존재"],
  },
];

export const ANALYTE_NAMES: AnalyteName[] = ANALYTES.map((item) => item.name);

export const analyteMetaByName = ANALYTES.reduce<Record<AnalyteName, AnalyteDefinition>>(
  (acc, item) => {
    acc[item.name] = item;
    return acc;
  },
  {} as Record<AnalyteName, AnalyteDefinition>
);
