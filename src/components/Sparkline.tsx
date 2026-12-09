// Minimal sober sparkline: one line, no fills, no fake smoothing.
export function Sparkline({
  data,
  width = 320,
  height = 80,
  positive,
  draw = false,
}: {
  data: number[];
  width?: number;
  height?: number;
  positive?: boolean;
  /** Animate the line drawing itself (used in the reveal gag). */
  draw?: boolean;
}) {
  if (data.length < 2) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const stepX = width / (data.length - 1);
  const pts = data
    .map((v, i) => `${(i * stepX).toFixed(1)},${(height - 6 - ((v - min) / range) * (height - 12)).toFixed(1)}`)
    .join(" ");
  const up = positive ?? data[data.length - 1] >= data[0];
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width="100%"
      height={height}
      preserveAspectRatio="none"
      aria-hidden
    >
      <polyline
        points={pts}
        fill="none"
        stroke={up ? "#C8FF1F" : "#FF3B30"}
        strokeWidth="2.5"
        strokeLinejoin="round"
        strokeLinecap="round"
        pathLength={draw ? 100 : undefined}
        className={draw ? "draw-line" : undefined}
      />
    </svg>
  );
}
