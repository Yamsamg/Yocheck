import { Link } from "react-router-dom";
import { IconSettings } from "./Icon";

const TopHeader = () => {
  return (
    <header className="sticky top-0 z-30 rounded-b-2xl border-b border-white/60 bg-white/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-5">
        <Link
          to="/home"
          className="flex items-center gap-2 font-display text-lg font-semibold text-brand"
        >
          <img
            src="/Logo1.png"
            alt="YoCheck 로고"
            className="h-8 w-8 rounded-xl object-contain"
          />
          <span className="tracking-[0.02em]">YoCheck</span>
        </Link>
        <Link
          to="/settings"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-brand/20 bg-white/80 text-brand shadow-sm transition hover:-translate-y-0.5 hover:shadow"
          aria-label="설정"
        >
          <IconSettings className="h-5 w-5" />
        </Link>
      </div>
    </header>
  );
};

export default TopHeader;
