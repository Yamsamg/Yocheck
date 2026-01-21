import { RiskLevel } from "../lib/analyte";

interface ScoreTrendChartProps {
  values: number[];
  labels: string[];
  dotLevels?: RiskLevel[];
  valueLabels?: string[];
  highlightIndex?: number;
}

const viewWidth = 520;
const viewHeight = 260;
const chartLeft = 60;
const chartRight = 460;
const chartTop = 70;
const chartBottom = 180;
const areaBottom = 200;
const gridLines = [70, 110, 150, 190];

const dotColors: Record<RiskLevel, string> = {
  safe: "#B7E5C5",
  care: "#C7D9FF",
  caution: "#F6D98E",
  danger: "#F4A3A3",
};

const ScoreTrendChart = ({
  values,
  labels,
  dotLevels,
  valueLabels,
  highlightIndex,
}: ScoreTrendChartProps) => {
  if (values.length === 0) {
    return null;
  }

  const pointCount = values.length;
  const max = Math.max(...values);
  const min = Math.min(...values);
  const range = max - min || 1;
  const step = pointCount > 1 ? (chartRight - chartLeft) / (pointCount - 1) : 0;
  const activeIndex = highlightIndex ?? pointCount - 1;

  const points = values.map((value, index) => {
    const x = chartLeft + step * index;
    const ratio = (value - min) / range;
    const y = chartBottom - ratio * (chartBottom - chartTop);
    return { x, y, value };
  });

  const linePath = points
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
    .join(" ");

  const areaPath = [
    linePath,
    `L ${points[points.length - 1].x} ${areaBottom}`,
    `L ${points[0].x} ${areaBottom}`,
    "Z",
  ].join(" ");

  return (
    <svg viewBox={`0 0 ${viewWidth} ${viewHeight}`} className="w-full h-auto">
      <defs>
        <linearGradient id="scoreLineGradient" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#7BA7FF" />
          <stop offset="100%" stopColor="#5F8DFF" />
        </linearGradient>
        <linearGradient id="scoreAreaGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(123,167,255,0.22)" />
          <stop offset="70%" stopColor="rgba(95,141,255,0.06)" />
          <stop offset="100%" stopColor="rgba(95,141,255,0)" />
        </linearGradient>
        <filter id="scoreGlow">
          <feGaussianBlur stdDeviation="4" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <g>
        {gridLines.map((y) => (
          <line
            key={`grid-${y}`}
            x1={40}
            y1={y}
            x2={480}
            y2={y}
            stroke="rgba(31,41,55,0.12)"
            strokeWidth="1"
            strokeDasharray="3 6"
          />
        ))}
      </g>

      <path d={areaPath} fill="url(#scoreAreaGradient)" opacity="1" />
      <path
        d={linePath}
        fill="none"
        stroke="url(#scoreLineGradient)"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {points.map((point, index) => {
        const isActive = index === activeIndex;
        if (isActive) {
          return (
            <g key={`point-${index}`}>
              <circle cx={point.x} cy={point.y} r="7" fill="#5F8DFF" filter="url(#scoreGlow)" />
              <circle
                cx={point.x}
                cy={point.y}
                r="14"
                fill="none"
                stroke="rgba(95,141,255,0.25)"
                strokeWidth="4"
              />
            </g>
          );
        }
        return <circle key={`point-${index}`} cx={point.x} cy={point.y} r="4" fill="#7BA7FF" />;
      })}

      {points.map((point, index) => {
        const label =
          valueLabels && valueLabels[index] ? valueLabels[index] : `${Math.round(point.value)}`;
        const isActive = index === activeIndex;
        const isDown =
          isActive && index > 0 ? values[index] < values[index - 1] : false;
        return (
          <text
            key={`value-${index}`}
            x={point.x}
            y={Math.max(point.y - 18, 52)}
            textAnchor="middle"
            fontSize="13"
            fontWeight="600"
            fill={isDown ? "#5A6B85" : "#1F2937"}
          >
            {label}
          </text>
        );
      })}

      {points.map((point, index) => {
        const level = dotLevels?.[index] ?? "safe";
        const isActive = index === activeIndex;
        return (
          <circle
            key={`dot-${index}`}
            cx={point.x}
            cy={220}
            r={10}
            fill={dotColors[level]}
            opacity={isActive ? 1 : 0.6}
          />
        );
      })}

      {points.map((point, index) => {
        const label = labels[index] ?? "";
        const isActive = index === activeIndex;
        return (
          <text
            key={`date-${index}`}
            x={point.x}
            y={245}
            textAnchor="middle"
            fontSize="12"
            fontWeight={isActive ? 600 : 400}
            fill={isActive ? "#5F8DFF" : "#8A8F98"}
          >
            {label}
          </text>
        );
      })}
    </svg>
  );
};

export default ScoreTrendChart;
