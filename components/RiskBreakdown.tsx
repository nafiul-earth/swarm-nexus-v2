import clsx from "clsx";
import type { RiskBreakdown as RiskBreakdownT } from "@/lib/types";

const ROWS: Array<{ key: keyof RiskBreakdownT; label: string }> = [
  { key: "sla", label: "SLA" },
  { key: "financial", label: "Financial" },
  { key: "compliance", label: "Compliance" },
];

export default function RiskBreakdown({
  breakdown,
}: {
  breakdown: RiskBreakdownT;
}) {
  return (
    <div className="space-y-2">
      <div className="text-xs uppercase tracking-widest text-ink-dim">
        Risk decomposition
      </div>
      <div className="space-y-1.5">
        {ROWS.map(({ key, label }) => {
          const v = breakdown[key];
          const tone =
            v > 0.75 ? "bg-signal-danger" : v > 0.5 ? "bg-signal-warn" : "bg-signal-ok";
          return (
            <div key={key} className="flex items-center gap-2">
              <span className="w-20 text-[11px] text-ink-muted">{label}</span>
              <div className="flex-1 h-1.5 bg-bg-hover rounded-full overflow-hidden">
                <div
                  className={clsx("h-full transition-all", tone)}
                  style={{ width: `${v * 100}%` }}
                />
              </div>
              <span className="w-10 text-right text-[11px] font-mono text-ink-muted">
                {Math.round(v * 100)}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
