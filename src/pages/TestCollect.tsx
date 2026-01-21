import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTestHistory } from "../hooks/useTestHistory";

const BluetoothIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="m6.5 6.5 11 11-5 5V1.5l5 5-11 11" />
  </svg>
);

const TestCollect = () => {
  const navigate = useNavigate();
  const { latest } = useTestHistory();
  const steps = ["준비", "수집"];

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (latest) {
        navigate(`/results/${latest.id}`);
      } else {
        navigate("/home");
      }
    }, 6000);

    return () => window.clearTimeout(timer);
  }, [latest, navigate]);

  return (
    <div className="mx-auto w-full max-w-md space-y-6">
      <div className="grid grid-cols-2 gap-2">
        {steps.map((step, index) => (
          <div
            key={step}
            className={`rounded-2xl px-3 py-2 text-center text-sm font-semibold ${
              index === 1
                ? "bg-brand-light text-brand"
                : "bg-slate-100 text-slate-500"
            }`}
          >
            {step} {index === 1 ? "›" : ""}
          </div>
        ))}
      </div>

      <div className="text-center">
        <p className="text-2xl font-semibold text-ink">데이터 수집</p>
        <p className="mt-2 text-sm text-ink-light">
          기기에서 요화학 데이터를
          <br />
          가져오는 중입니다
        </p>
      </div>

      <div className="mx-auto flex h-36 w-36 flex-col items-center justify-center rounded-3xl bg-brand-light text-brand shadow-card">
        <BluetoothIcon className="h-10 w-10 data-float" />
        <span className="mt-2 text-xs font-semibold">수집 중...</span>
      </div>

      <div className="rounded-2xl bg-white p-4 text-center">
        <p className="text-sm font-semibold text-ink">기기에서 데이터를 가져오는 중</p>
        <p className="mt-2 text-xs text-ink-light">약 6초 후 결과가 표시됩니다.</p>
        <div className="mt-4 flex items-center justify-center gap-2">
          <span className="data-dot data-dot-1" />
          <span className="data-dot data-dot-2" />
          <span className="data-dot data-dot-3" />
        </div>
      </div>
    </div>
  );
};

export default TestCollect;
