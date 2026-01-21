import { Link } from "react-router-dom";
import { IconChevronRight } from "./Icon";

interface ActionCardProps {
  title: string;
  description: string;
  to: string;
}

const ActionCard = ({ title, description, to }: ActionCardProps) => {
  return (
    <Link
      to={to}
      className="group flex items-center justify-between rounded-2xl border border-white/70 bg-white/90 p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow"
    >
      <div>
        <p className="text-sm font-semibold text-ink">{title}</p>
        <p className="mt-1 text-xs text-ink-light">{description}</p>
      </div>
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-light text-brand transition group-hover:translate-x-0.5">
        <IconChevronRight className="h-4 w-4" />
      </span>
    </Link>
  );
};

export default ActionCard;