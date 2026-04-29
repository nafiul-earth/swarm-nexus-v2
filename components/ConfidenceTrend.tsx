import type { ConfidencePoint } from "@/lib/types";

export default function ConfidenceTrend({
  points,
  width = 220,
  height = 44,
}: {
  points: ConfidencePoint[];
  width?: number;
  height?: number;
}) {
  if (!points || points.length < 2) {
    return (
      <div
        style={{ width, height }}
        className="flex items-center justify-center text-[10px] text-ink-dim italic"
      >
        not enough points
      </div>
    );
  }
  const PAD = 4;
  const w = width - PAD * 2;
  const h = height - PAD * 2;
  const xs = points.map(
    (_, i) => PAD + (w * i) / Math.max(1, points.length - 1)
  );
  const ys = points.map(
    (p) => PAD + h - h * Math.max(0, Math.min(1, p.value))
  );
  const d = points
    .map((_, i) => `${i === 0 ? "M" : "L"}${xs[i].toFixed(1)},${ys[i].toFixed(1)}`)
    .join(" ");
  const area = `${d} L${xs[xs.length - 1].toFixed(1)},${(PAD + h).toFixed(
    1
  )} L${PAD},${(PAD + h).toFixed(1)} Z`;
  const last = points[points.length - 1].value;
  const tone =
    last > 0.75 ? "#3fb950" : last > 0.5 ? "#d29922" : "#f85149";

  return (
    <svg width={width} height={height} className="block">
      <defs>
        <linearGradient id="cf-grad" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={tone} stopOpacity="0.35" />
          <stop offset="100%" stopColor={tone} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#cf-grad)" />
      <path
        d={d}
        fill="none"
        stroke={tone}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle
        cx={xs[xs.length - 1]}
        cy={ys[ys.length - 1]}
        r="2.5"
        fill={tone}
      />
    </svg>
  );
}
