import { useEffect, useMemo } from "react";
import { ANALYTE_NAMES } from "../data/analytes";
import { generateMockResults } from "../data/mockResults";
import { TestResult } from "../types";
import { useLocalStorage } from "./useLocalStorage";

const STORAGE_KEY = "testHistory";

const hasValidAnalytes = (result: TestResult) =>
  ANALYTE_NAMES.every((name) => name in result.analytes);

const isValidHistory = (history: TestResult[]) =>
  history.length > 0 && history.every((item) => hasValidAnalytes(item));

export const useTestHistory = () => {
  const [history, setHistory] = useLocalStorage<TestResult[]>(STORAGE_KEY, []);
  const needsSeed = !isValidHistory(history);
  const seededHistory = useMemo(
    () => (needsSeed ? generateMockResults() : history),
    [history, needsSeed]
  );

  useEffect(() => {
    if (needsSeed) {
      setHistory(seededHistory);
    }
  }, [needsSeed, seededHistory, setHistory]);

  const sorted = useMemo(() => {
    return [...seededHistory].sort((a, b) => a.timestamp - b.timestamp);
  }, [seededHistory]);

  const latest = sorted[sorted.length - 1];

  const getById = (id: string) => sorted.find((item) => item.id === id);

  return {
    history: sorted,
    latest,
    setHistory,
    getById,
  };
};
