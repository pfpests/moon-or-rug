// A spray-paint splat: one irregular blob and its satellite mist,
// drawn as SVG so it is identical on every render (no client random).
// Used with measure — behind a stamp, in a title's corner, on the
// wall. Never behind figures: data stays on quiet ground.

const DOTS: { cx: number; cy: number; r: number; o: number }[] = [
  { cx: 18, cy: 30, r: 3.2, o: 0.8 },
  { cx: 84, cy: 22, r: 2.4, o: 0.7 },
  { cx: 92, cy: 58, r: 3.8, o: 0.85 },
  { cx: 70, cy: 88, r: 2.2, o: 0.65 },
  { cx: 34, cy: 90, r: 2.8, o: 0.75 },
  { cx: 8, cy: 62, r: 2.0, o: 0.6 },
  { cx: 50, cy: 6, r: 1.8, o: 0.6 },
  { cx: 96, cy: 38, r: 1.5, o: 0.55 },
  { cx: 26, cy: 12, r: 1.6, o: 0.5 },
  { cx: 60, cy: 96, r: 1.5, o: 0.5 },
];

export function Spray({
  color = "#C8FF1F",
  size = 120,
  className = "",
  style,
}: {
  color?: string;
  size?: number;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden
      className={className}
      style={{ width: size, height: size, ...style }}
    >
      <path
        d="M50 14c7 5 16 3 21 10s1 13 5 19-3 12-8 16 0 12-6 17-13 1-19 4-11-5-17-3-9-9-14-13 2-11-2-17 7-8 10-14-1-11 7-14 12 1 15-6z"
        fill={color}
      />
      {DOTS.map((d, i) => (
        <circle key={i} cx={d.cx} cy={d.cy} r={d.r} fill={color} opacity={d.o} />
      ))}
    </svg>
  );
}
