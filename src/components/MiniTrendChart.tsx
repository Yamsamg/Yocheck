interface MiniTrendChartProps {
  values: number[];
  highlight?: boolean;
  width?: number;
  height?: number;
  responsive?: boolean;
  className?: string;
  strokeWidth?: number;
  dotRadius?: number;
  showPointLabels?: boolean;
  labelFormatter?: (value: number, index: number) => string;
  labelOffset?: number;
}

const MiniTrendChart = ({
  values,
  highlight = false,
  width = 120,
  height = 44,
  responsive = false,
  className,
  strokeWidth = 2,
  dotRadius = 2.5,
  showPointLabels = false,
  labelFormatter,
  labelOffset = 10,
}: MiniTrendChartProps) => {
  if (values.length === 0) {
    return null;
  }

  const padding = 6;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;

  const points = values.map((value, index) => {
    const x = padding + (index / (values.length - 1 || 1)) * (width - padding * 2);
    const y = height - padding - ((value - min) / range) * (height - padding * 2);
    return { x, y };
  });

  const path = points
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
    .join(" ");

  const labelColor = highlight ? "#1e293b" : "#64748b";

  return (
    <svg
      width={responsive ? "100%" : width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className={className ?? "overflow-visible"}
    >
      <path
        d={path}
        fill="none"
        stroke={highlight ? "#4da3ff" : "#94a3b8"}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      {points.map((point, index) => (
        <circle
          key={index}
          cx={point.x}
          cy={point.y}
          r={dotRadius}
          fill={highlight ? "#4da3ff" : "#cbd5f5"}
        />
      ))}
      {showPointLabels
        ? points.map((point, index) => {
            const value = values[index];
            const label = labelFormatter ? labelFormatter(value, index) : `${Math.round(value)}`;
            const y = Math.max(point.y - labelOffset, 10);
            return (
              <text
                key={`label-${index}`}
                x={point.x}
                y={y}
                textAnchor="middle"
                fontSize="10"
                fill={labelColor}
              >
                {label}
              </text>
            );
          })
        : null}
    </svg>
  );
};

export default MiniTrendChart;
