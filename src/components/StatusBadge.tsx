import { getRiskLabel, getRiskLevel } from "../lib/analyte";
import { AnalyteStatus } from "../types";

const toneClasses: Record<string, string> = {
  safe: "bg-status-safe text-status-safeText",
  care: "bg-status-care text-status-careText",
  caution: "bg-status-caution text-status-cautionText",
  danger: "bg-status-danger text-status-dangerText",
};

const StatusBadge = ({ status }: { status: AnalyteStatus }) => {
  const tone = getRiskLevel(status);
  const label = getRiskLabel(tone);
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${toneClasses[tone]}`}
    >
      {label}
    </span>
  );
};

export default StatusBadge;
