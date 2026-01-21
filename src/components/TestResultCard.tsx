import { Link } from "react-router-dom";
import { TestResult } from "../types";
import { formatRelativeDateTime } from "../lib/dates";
import { IconChevronRight } from "./Icon";

interface TestResultCardProps {
  latest: TestResult;
  summary: { name: string; text: string }[];
  changeCount: number;
}

const TestResultCard = ({ latest, summary, changeCount }: TestResultCardProps) => {
  return (
    <section className="card p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
            최근 측정
          </p>
          <p className="mt-2 text-lg font-semibold text-ink">
            {formatRelativeDateTime(latest.dateISO)}
          </p>
        </div>
        <Link
          to={`/results/${latest.id}`}
          className="inline-flex items-center gap-1 rounded-full border border-brand/20 px-3 py-1 text-xs font-semibold text-brand transition hover:-translate-y-0.5 hover:bg-brand-light"
        >
          상세 보기
          <IconChevronRight className="h-3.5 w-3.5" />
        </Link>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <span className="chip">상태: 측정 완료</span>
        <span className="text-xs font-medium text-ink-light">
          {changeCount}개 항목 최근 변화
        </span>
      </div>
      <div className="mt-4 rounded-2xl bg-brand-light/70 p-4">
        <p className="text-sm font-semibold text-ink">최근 변화</p>
        <ul className="mt-2 space-y-1 text-sm text-ink-light">
          {summary.length > 0 ? (
            summary.map((item) => <li key={item.name}>- {item.text}</li>)
          ) : (
            <li>- 최근 5일 동안 큰 변동 없음</li>
          )}
        </ul>
      </div>
    </section>
  );
};

export default TestResultCard;