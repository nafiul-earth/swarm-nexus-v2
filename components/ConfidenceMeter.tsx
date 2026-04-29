import clsx from "clsx";
import { formatPct } from "@/lib/format";

export default function ConfidenceMeter({
  value,
  label = "Confidence",
  size = "md",
}: {
  value: number;
  label?: string;
  size?: "sm" | "md";
}) {
  const pct = Math.max(0, Math.min(1, value));
  const tone =
    pct > 0.75 ? "bg-signal-ok" : pct > 0.5 ? "bg-signal-warn" : "bg-signal-danger";
  return (
    <div className={clsx(size === "sm" ? "w-28" : "w-40")}>
      <div className="flex items-center justify-between mb-1">
        <span className="text-[10px] uppercase tracking-widest text-ink-dim">
          {label}
        </span>
        <span className="text-xs font-mono text-ink">{formatPct(pct)}</span>
      </div>
      <div className="h-1.5 rounded-full bg-bg-hover overflow-hidden">
        <div
          className={clsx("h-full rounded-full transition-all", tone)}
          style={{ width: `${pct * 100}%` }}
        />
      </div>
    </div>
  );
}
