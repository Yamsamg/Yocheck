import { useMemo } from "react";
import { useParams } from "react-router-dom";
import { ANALYTE_NAMES } from "../data/analytes";
import { useTestHistory } from "../hooks/useTestHistory";
import { formatAnalyteValue, hasRecentChange, statusToLevel } from "../lib/analyte";
import { formatDateLabel } from "../lib/dates";

const Report = () => {
  const { id } = useParams();
  const { history } = useTestHistory();
  const isMonthly = id === "monthly";
  const period = isMonthly ? 30 : 7;
  const label = isMonthly ? "월간" : "주간";

  const periodHistory = useMemo(() => history.slice(-period), [history, period]);
  const startDate = periodHistory[0]?.dateISO;
  const endDate = periodHistory[periodHistory.length - 1]?.dateISO;

  if (periodHistory.length === 0) {
    return (
      <div className="card p-6 text-center text-sm text-ink-light">
        리포트에 사용할 기록이 없습니다.
      </div>
    );
  }

  const changeItems = ANALYTE_NAMES.filter((name) =>
    hasRecentChange(name, periodHistory.map((item) => item.analytes[name]))
  );

  return (
    <div className="space-y-6">
      <section className="card p-6">
        <p className="section-title">{label} 리포트</p>
        <p className="mt-2 text-sm text-ink-light">
          {startDate ? formatDateLabel(startDate) : ""} ~ {endDate ? formatDateLabel(endDate) : ""}
        </p>
        <div className="mt-4 rounded-2xl bg-brand-light/60 p-4 text-sm">
          <p className="font-semibold text-ink">변화가 있었던 항목</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {changeItems.length === 0 ? (
              <span className="text-xs text-ink-light">변화가 감지되지 않았습니다.</span>
            ) : (
              changeItems.map((name) => (
                <span
                  key={name}
                  className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-brand"
                >
                  {name}
                </span>
              ))
            )}
          </div>
        </div>
      </section>

      <section className="card divide-y divide-slate-100">
        {ANALYTE_NAMES.map((name) => {
          const values = periodHistory.map((item) => item.analytes[name]);
          const numericValues = values
            .map((value) => (typeof value.value === "number" ? value.value : null))
            .filter((value): value is number => value !== null);

          let summary = "";
          if (numericValues.length === values.length) {
            const avg = numericValues.reduce((sum, value) => sum + value, 0) / numericValues.length;
            const max = Math.max(...numericValues);
            const avgText = formatAnalyteValue(name, {
              value: Number(avg.toFixed(2)),
              status: values[0].status,
            });
            const maxText = formatAnalyteValue(name, {
              value: Number(max.toFixed(2)),
              status: values[0].status,
            });
            summary = `평균 ${avgText} · 최고 ${maxText}`;
          } else {
            const levels = values.map((value) => statusToLevel(value.status));
            const positive = levels.filter((level) => level > 0).length;
            summary = `${values.length}회 중 ${positive}회 표시`;
          }

          return (
            <div key={name} className="flex items-center justify-between p-5 text-sm">
              <div>
                <p className="font-semibold text-ink">{name}</p>
                <p className="mt-1 text-xs text-ink-light">{summary}</p>
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
};

export default Report;