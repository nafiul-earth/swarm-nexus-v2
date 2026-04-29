"use client";

import { Brain, Lightbulb, AlertTriangle, ShieldCheck, GaugeCircle } from "lucide-react";
import clsx from "clsx";
import { useStore } from "@/lib/store";
import { detectMissingInfo } from "@/lib/intelligenceEngine";
import type { Suggestion } from "@/lib/types";
import { formatPct } from "@/lib/format";

export default function IntelligencePanel({ caseId }: { caseId: string }) {
  const c = useStore((s) => s.cases.find((x) => x.id === caseId));
  if (!c) return null;

  // Live: combine static suggestions with dynamic missing-info detection.
  const live: Suggestion[] = [
    ...c.suggestions.filter((s) => s.kind !== "missing_info"),
    ...detectMissingInfo(c),
  ];

  return (
    <section className="rounded-lg border border-border bg-bg-panel/60">
      <header className="flex items-center justify-between px-4 py-3 border-b border-border">
        <div className="flex items-center gap-2">
          <Brain className="w-3.5 h-3.5 text-accent-glow" />
          <span className="text-xs uppercase tracking-widest text-ink-dim">
            Intelligence layer
          </span>
        </div>
        <span className="text-[10px] text-ink-dim italic">single layer</span>
      </header>
      <ul className="divide-y divide-border">
        {live.length === 0 && (
          <li className="px-4 py-5 text-sm text-ink-dim italic">
            Nothing flagged. Confidence is high.
          </li>
        )}
        {live.map((s) => (
          <li key={s.id} className="px-4 py-3">
            <div className="flex items-start gap-3">
              <SuggestionIcon kind={s.kind} />
              <div className="flex-1 min-w-0">
                <div className="text-sm text-ink leading-snug">{s.title}</div>
                <div className="text-xs text-ink-muted mt-0.5 leading-snug">
                  {s.detail}
                </div>
                {s.outcomeProjection && s.outcomeProjection.length > 0 && (
                  <div className="mt-2 rounded-md bg-bg-subtle/60 border border-border px-2 py-1.5">
                    <div className="text-[9px] uppercase tracking-widest text-ink-dim mb-1">
                      Projected KPI impact
                    </div>
                    <ul className="space-y-0.5">
                      {s.outcomeProjection.map((p, i) => (
                        <li
                          key={i}
                          className="text-[11px] text-ink-muted flex gap-2"
                        >
                          <span className="text-ink-dim min-w-[68px]">
                            {p.kpi}
                          </span>
                          <span className="text-ink">{p.delta}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="flex items-center gap-2 mt-1.5">
                  <ConfBar value={s.confidence} />
                  <span className="text-[10px] font-mono text-ink-dim">
                    {formatPct(s.confidence)}
                  </span>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function SuggestionIcon({ kind }: { kind: Suggestion["kind"] }) {
  const map = {
    next_task: <Lightbulb className="w-4 h-4 text-signal-info mt-0.5" />,
    missing_info: <AlertTriangle className="w-4 h-4 text-signal-warn mt-0.5" />,
    policy_check: <ShieldCheck className="w-4 h-4 text-signal-violet mt-0.5" />,
    confidence_warning: (
      <GaugeCircle className="w-4 h-4 text-signal-danger mt-0.5" />
    ),
  };
  return <>{map[kind]}</>;
}

function ConfBar({ value }: { value: number }) {
  const tone =
    value > 0.75 ? "bg-signal-ok" : value > 0.5 ? "bg-signal-warn" : "bg-signal-danger";
  return (
    <div className="flex-1 h-1 rounded-full bg-bg-hover overflow-hidden">
      <div
        className={clsx("h-full", tone)}
        style={{ width: `${value * 100}%` }}
      />
    </div>
  );
}
