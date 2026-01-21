import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ANALYTE_NAMES } from "../data/analytes";
import { useTestHistory } from "../hooks/useTestHistory";
import { getRiskLabel, getRiskLevel, RiskLevel } from "../lib/analyte";
import { formatDateLabel, formatTimeLabel } from "../lib/dates";
import { AnalyteName, TestResult } from "../types";

type FilterValue = RiskLevel | "all";

type CalendarCell = {
  date: Date;
  isCurrentMonth: boolean;
};

const riskOrder: Record<RiskLevel, number> = {
  safe: 0,
  care: 1,
  caution: 2,
  danger: 3,
};

const badgeClasses: Record<RiskLevel, string> = {
  safe: "bg-status-safe text-status-safeText",
  care: "bg-status-care text-status-careText",
  caution: "bg-status-caution text-status-cautionText",
  danger: "bg-status-danger text-status-dangerText",
};

const chipClasses: Record<RiskLevel, string> = {
  safe: "border-status-safe/60 bg-status-safe/25 text-status-safeText",
  care: "border-status-care/60 bg-status-care/25 text-status-careText",
  caution: "border-status-caution/60 bg-status-caution/25 text-status-cautionText",
  danger: "border-status-danger/60 bg-status-danger/25 text-status-dangerText",
};

const shortAnalyteName = (name: AnalyteName) => {
  switch (name) {
    case "요 크레아티닌":
      return "크레아티닌";
    default:
      return name;
  }
};

const formatRangeDate = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return `${String(date.getMonth() + 1).padStart(2, "0")}.${String(date.getDate()).padStart(
    2,
    "0"
  )}`;
};

const toISODate = (date: Date) => date.toISOString().split("T")[0];

const isSameDay = (left: Date, right: Date) => toISODate(left) === toISODate(right);

const isInRange = (value: Date, start: Date, end: Date) => value >= start && value <= end;

const buildCalendarDays = (year: number, month: number): CalendarCell[] => {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const prevMonthLastDay = new Date(year, month, 0);
  const startWeekday = firstDay.getDay();
  const days: CalendarCell[] = [];

  for (let i = startWeekday - 1; i >= 0; i -= 1) {
    const day = prevMonthLastDay.getDate() - i;
    days.push({ date: new Date(year, month - 1, day), isCurrentMonth: false });
  }

  for (let day = 1; day <= lastDay.getDate(); day += 1) {
    days.push({ date: new Date(year, month, day), isCurrentMonth: true });
  }

  let nextDay = 1;
  while (days.length < 42) {
    days.push({ date: new Date(year, month + 1, nextDay), isCurrentMonth: false });
    nextDay += 1;
  }

  return days;
};

const getOverallRisk = (result: TestResult) => {
  return ANALYTE_NAMES.reduce<RiskLevel>((current, name) => {
    const level = getRiskLevel(result.analytes[name].status);
    return riskOrder[level] > riskOrder[current] ? level : current;
  }, "safe");
};

const getMatchingAnalytes = (result: TestResult, overall: RiskLevel) => {
  if (overall === "safe") {
    return [] as { name: AnalyteName; level: RiskLevel }[];
  }

  return ANALYTE_NAMES.map((name) => ({
    name,
    level: getRiskLevel(result.analytes[name].status),
  }))
    .filter((item) => item.level === overall)
    .sort((a, b) => riskOrder[b.level] - riskOrder[a.level]);
};

const History = () => {
  const { history } = useTestHistory();
  const [filter, setFilter] = useState<FilterValue>("all");
  const [sortNewest, setSortNewest] = useState(true);
  const [rangeStart, setRangeStart] = useState<string | null>(null);
  const [rangeEnd, setRangeEnd] = useState<string | null>(null);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [activeMonth, setActiveMonth] = useState(() => new Date());

  const handleRangePick = (date: Date) => {
    const iso = toISODate(date);
    if (!rangeStart || (rangeStart && rangeEnd)) {
      setRangeStart(iso);
      setRangeEnd(null);
      return;
    }
    let start = rangeStart;
    let end = iso;
    if (end < start) {
      [start, end] = [end, start];
    }
    setRangeStart(start);
    setRangeEnd(end);
    setCalendarOpen(false);
  };

  const clearRange = () => {
    setRangeStart(null);
    setRangeEnd(null);
  };

  const rangeLabel = rangeStart
    ? rangeEnd
      ? `${formatRangeDate(rangeStart)} ~ ${formatRangeDate(rangeEnd)}`
      : `${formatRangeDate(rangeStart)} ~ 종료일 선택`
    : "기간 선택";

  const filteredHistory = useMemo(() => {
    let items = [...history].sort((a, b) =>
      sortNewest ? b.timestamp - a.timestamp : a.timestamp - b.timestamp
    );

    if (rangeStart && rangeEnd) {
      const start = new Date(rangeStart);
      start.setHours(0, 0, 0, 0);
      const end = new Date(rangeEnd);
      end.setHours(23, 59, 59, 999);
      items = items.filter(
        (item) => item.timestamp >= start.getTime() && item.timestamp <= end.getTime()
      );
    }

    if (filter !== "all") {
      items = items.filter((item) => getOverallRisk(item) === filter);
    }

    return items;
  }, [history, rangeStart, rangeEnd, filter, sortNewest]);

  if (history.length === 0) {
    return (
      <div className="card p-6 text-center text-sm text-ink-light">
        아직 기록된 검사 기록이 없습니다.
      </div>
    );
  }

  const monthYear = `${activeMonth.getFullYear()}년 ${activeMonth.getMonth() + 1}월`;
  const calendarDays = buildCalendarDays(activeMonth.getFullYear(), activeMonth.getMonth());
  const today = new Date();
  const startDate = rangeStart ? new Date(rangeStart) : null;
  const endDate = rangeEnd ? new Date(rangeEnd) : null;

  return (
    <div className="space-y-5">
      <section className="card p-5">
        <div className="flex items-center justify-between">
          <p className="text-lg font-semibold text-ink">검사 내역</p>
          <div className="flex items-center gap-2 text-xs text-ink-light">
            <button
              type="button"
              onClick={() => setSortNewest((prev) => !prev)}
              className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-ink"
            >
              {sortNewest ? "최신순" : "오래된순"}
            </button>
            <span>총 {filteredHistory.length}건</span>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-ink-light">
          <span className="text-sm font-semibold text-ink">기간</span>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setCalendarOpen((prev) => !prev)}
              className="flex items-center gap-3 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-ink"
            >
              <span>{rangeLabel}</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-ink-light">
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor">
                  <rect x="4" y="6" width="16" height="14" rx="2" strokeWidth="1.8" />
                  <path d="M8 4v4M16 4v4M4 10h16" strokeWidth="1.8" />
                </svg>
              </span>
            </button>
            {rangeStart || rangeEnd ? (
              <button
                type="button"
                onClick={clearRange}
                className="rounded-full border border-brand/20 bg-brand-light px-4 py-2 text-xs font-semibold text-brand"
              >
                초기화
              </button>
            ) : null}
          </div>
        </div>

        {calendarOpen ? (
          <div className="mt-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() =>
                  setActiveMonth(
                    new Date(activeMonth.getFullYear(), activeMonth.getMonth() - 1, 1)
                  )
                }
                className="rounded-full border border-slate-200 px-2 py-1 text-xs text-ink-light"
              >
                이전
              </button>
              <span className="text-sm font-semibold text-ink">{monthYear}</span>
              <button
                type="button"
                onClick={() =>
                  setActiveMonth(
                    new Date(activeMonth.getFullYear(), activeMonth.getMonth() + 1, 1)
                  )
                }
                className="rounded-full border border-slate-200 px-2 py-1 text-xs text-ink-light"
              >
                다음
              </button>
            </div>
            <div className="mt-4 grid grid-cols-7 gap-2 text-center text-xs text-ink-light">
              {["일", "월", "화", "수", "목", "금", "토"].map((label) => (
                <span key={label}>{label}</span>
              ))}
            </div>
            <div className="mt-2 grid grid-cols-7 gap-2 text-center auto-rows-[40px] place-items-center">
              {calendarDays.map((cell) => {
                const date = cell.date;
                const isStart = startDate ? isSameDay(date, startDate) : false;
                const isEnd = endDate ? isSameDay(date, endDate) : false;
                const inRange =
                  startDate && endDate ? isInRange(date, startDate, endDate) : false;
                const isToday = isSameDay(date, today);

                return (
                  <button
                    key={toISODate(date)}
                    type="button"
                    onClick={() => handleRangePick(date)}
                    className={`flex h-9 w-9 items-center justify-center rounded-full text-sm transition ${
                      isStart || isEnd
                        ? "bg-brand text-white"
                        : inRange
                          ? "bg-brand-light text-brand"
                          : cell.isCurrentMonth
                            ? "text-ink"
                            : "text-slate-300"
                    } ${isToday && !isStart && !isEnd ? "border border-brand/30" : ""}`}
                  >
                    {date.getDate()}
                  </button>
                );
              })}
            </div>
            <p className="mt-3 text-xs text-ink-light">
              시작일과 종료일을 순서대로 선택해 주세요.
            </p>
          </div>
        ) : null}

        <div className="mt-4 flex flex-wrap gap-2">
          {[
            { label: "전체", value: "all" },
            { label: "안심", value: "safe" },
            { label: "관심", value: "care" },
            { label: "주의", value: "caution" },
            { label: "위험", value: "danger" },
          ].map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setFilter(option.value as FilterValue)}
              className={`rounded-full border px-4 py-2.5 text-sm font-semibold transition ${
                filter === option.value
                  ? "border-brand/40 bg-brand-light text-brand"
                  : "border-slate-200 text-slate-500"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </section>

      <section className="card p-5">
        <div className="mb-3 flex items-center justify-between text-sm font-semibold text-ink">
          <span>목록</span>
          <span className="text-xs text-ink-light">{filteredHistory.length}건</span>
        </div>
        <div className="space-y-4">
          {filteredHistory.map((item) => {
            const overallRisk = getOverallRisk(item);
            const matching = getMatchingAnalytes(item, overallRisk);
            const topMatch = matching[0];
            const title = topMatch
              ? `${shortAnalyteName(topMatch.name)} 수치 확인`
              : "모든 수치 정상";
            const chips = matching.slice(0, 2);
            const extraCount = matching.length > 2 ? matching.length - 2 : 0;

            return (
              <div key={item.id} className="card p-5">
                <div className="flex items-center justify-between">
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${badgeClasses[overallRisk]}`}
                  >
                    {getRiskLabel(overallRisk)}
                  </span>
                  <span className="text-xs font-semibold text-ink-light">
                    {formatDateLabel(item.dateISO)} {formatTimeLabel(item.dateISO)}
                  </span>
                </div>

                <p className="mt-3 text-base font-semibold text-ink">{title}</p>

                <div className="mt-3 flex items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    {chips.length === 0 ? (
                      <span className="text-xs text-ink-light">이상 항목 없음</span>
                    ) : (
                      chips.map((chip) => (
                        <span
                          key={chip.name}
                          className={`rounded-full border px-4 py-2 text-sm font-semibold ${chipClasses[chip.level]}`}
                        >
                          {shortAnalyteName(chip.name)}
                        </span>
                      ))
                    )}
                    {extraCount > 0 ? (
                      <span className="text-sm font-semibold text-ink-light">+{extraCount}</span>
                    ) : null}
                  </div>
                  <Link
                    to={`/results/${item.id}`}
                    className="text-sm font-semibold text-brand"
                  >
                    세부내용 보기 →
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default History;
