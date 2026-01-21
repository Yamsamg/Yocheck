import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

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

const RefreshIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M21 12a9 9 0 1 1-2.64-6.36" />
    <polyline points="21 3 21 9 15 9" />
  </svg>
);

const TestConnect = () => {
  const [isSearching, setIsSearching] = useState(false);
  const navigate = useNavigate();
  const steps = ["준비", "수집"];
  const devices = [
    { name: "Yocheck 12 Pro", status: "연결 가능" },
    { name: "Yocheck 12 Mini", status: "연결 가능" },
  ];

  useEffect(() => {
    if (!isSearching) {
      return;
    }
    const timer = window.setTimeout(() => setIsSearching(false), 2200);
    return () => window.clearTimeout(timer);
  }, [isSearching]);

  const handleSearch = () => {
    setIsSearching(true);
  };

  const handleSelectDevice = () => {
    navigate("/test/collect");
  };

  return (
    <div className="mx-auto w-full max-w-md space-y-6">
      <div className="grid grid-cols-2 gap-2">
        {steps.map((step, index) => (
          <div
            key={step}
            className={`rounded-2xl px-3 py-2 text-center text-sm font-semibold ${
              index === 0
                ? "bg-brand-light text-brand"
                : "bg-slate-100 text-slate-500"
            }`}
          >
            {step} {index === 0 ? "›" : ""}
          </div>
        ))}
      </div>
      <div className="text-center">
        <p className="text-2xl font-semibold text-ink">기기 연결</p>
        <p className="mt-2 text-sm text-ink-light">
          Yocheck 기기를 연결하여
          <br />
          모든 기능을 사용해보세요
        </p>
      </div>

      <div
        className={`relative mx-auto flex h-32 w-32 flex-col items-center justify-center rounded-3xl transition ${
          isSearching
            ? "bg-brand-light text-brand scan-glow"
            : "bg-white text-slate-400 shadow-card"
        }`}
      >
        {isSearching ? (
          <div className="scan-waves">
            <span className="scan-wave scan-wave-1" />
            <span className="scan-wave scan-wave-2" />
            <span className="scan-wave scan-wave-3" />
          </div>
        ) : null}
        <div className="relative z-10 flex flex-col items-center">
          <BluetoothIcon className={`h-9 w-9 ${isSearching ? "scan-float" : ""}`} />
          <span className="mt-2 text-xs font-semibold">
            {isSearching ? "검색 중..." : "대기 중"}
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={handleSearch}
        className={`flex w-full items-center justify-center gap-2 rounded-full border px-5 py-3 text-sm font-semibold transition ${
          isSearching
            ? "border-brand/40 bg-brand-light text-brand"
            : "border-brand/40 text-brand hover:bg-brand-light"
        }`}
      >
        <BluetoothIcon className="h-4 w-4" />
        {isSearching ? "기기 검색 중..." : "기기 검색하기"}
      </button>

      {!isSearching ? (
        <>
          <div className="pt-2 text-center">
            <p className="text-sm font-semibold text-ink-light">발견된 기기</p>
          </div>

          <div className="space-y-3">
            {devices.map((device) => (
              <div
                key={device.name}
                className="relative rounded-2xl border border-slate-200 bg-white"
              >
                <button
                  type="button"
                  onClick={handleSelectDevice}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-light text-brand">
                      <BluetoothIcon className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-ink">{device.name}</p>
                      <p className="text-xs text-ink-light">{device.status}</p>
                    </div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    handleSearch();
                  }}
                  className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100"
                  aria-label="다시 검색"
                >
                  <RefreshIcon className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </>
      ) : null}

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={handleSearch}
          className="flex items-center justify-center gap-2 rounded-full border border-slate-200 px-4 py-3 text-xs font-semibold text-slate-500 transition hover:bg-slate-50"
        >
          <RefreshIcon className="h-4 w-4" />
          다시 검색
        </button>
        <Link
          to="/home"
          className="flex items-center justify-center rounded-full border border-slate-200 px-4 py-3 text-xs font-semibold text-slate-500 transition hover:bg-slate-50"
        >
          나중에 연결
        </Link>
      </div>
    </div>
  );
};

export default TestConnect;
