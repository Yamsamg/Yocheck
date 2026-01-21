import { NavLink } from "react-router-dom";
import { IconHistory, IconHome, IconSpark } from "./Icon";

const navItems = [
  { to: "/home", label: "홈", Icon: IconHome },
  { to: "/trends", label: "AI", Icon: IconSpark },
  { to: "/history", label: "기록", Icon: IconHistory },
];

const BottomNav = () => {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-white/60 bg-white/85 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-around px-6 py-2">
        {navItems.map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex min-w-[80px] flex-col items-center gap-1 rounded-2xl px-3 py-2 text-xs font-medium transition ${
                isActive
                  ? "bg-brand-light text-brand"
                  : "text-slate-400 hover:bg-slate-100"
              }`
            }
          >
            <Icon className="h-5 w-5" />
            {label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
};

export default BottomNav;
