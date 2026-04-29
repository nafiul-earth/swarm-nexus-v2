"use client";

import { useState } from "react";
import { X, FlaskConical, ShieldCheck, ShieldX, Check } from "lucide-react";
import clsx from "clsx";
import type { DecisionOption } from "@/lib/types";
import { formatEUR, formatPct } from "@/lib/format";
import { useStore } from "@/lib/store";

export default function SimulationDialog({
  caseId,
  options,
  open,
  onClose,
}: {
  caseId: string;
  options: DecisionOption[];
  open: boolean;
  onClose: () => void;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const appendActivity = useStore((s) => s.appendActivity);

  if (!open) return null;

  const selected = options.find((o) => o.id === selectedId);

  function commit() {
    if (!selected) return;
    appendActivity(caseId, {
      id: `ac-${Math.random().toString(36).slice(2, 8)}`,
      ts: new Date().toISOString(),
      actor: "human",
      kind: "decision",
      message: `Selected decision option (dry-run): ${selected.label}. Awaiting approval before execution.`,
    });
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-5xl max-h-[88vh] overflow-auto bg-bg-panel border border-border rounded-lg shadow-2xl">
        <header className="flex items-center justify-between px-5 py-3 border-b border-border">
          <div className="flex items-center gap-2">
            <FlaskConical className="w-4 h-4 text-accent-glow" />
            <div>
              <div className="text-sm font-semibold tracking-tight">
                Simulation · dry-run
              </div>
              <div className="text-[11px] text-ink-dim">
                Compare decision options before execution. Nothing is committed.
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-ink-dim hover:text-ink"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-3">
          {options.map((o) => (
            <OptionCard
              key={o.id}
              option={o}
              selected={selectedId === o.id}
              onSelect={() => setSelectedId(o.id)}
            />
          ))}
        </div>

        <div className="px-5 py-3 border-t border-border flex items-center justify-between">
          <div className="text-[11px] text-ink-dim">
            {selected ? (
              <>
                Selected: <span className="text-ink">{selected.label}</span>
              </>
            ) : (
              "Select an option to record the dry-run."
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="text-xs px-3 py-1.5 rounded-md border border-border text-ink-muted hover:text-ink"
            >
              Close
            </button>
            <button
              onClick={commit}
              disabled={!selected}
              className={clsx(
                "text-xs px-3 py-1.5 rounded-md border",
                selected
                  ? "bg-accent/20 hover:bg-accent/30 border-accent/30 text-accent-glow"
                  : "border-border text-ink-dim cursor-not-allowed"
              )}
            >
              Record dry-run
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function OptionCard({
  option,
  selected,
  onSelect,
}: {
  option: DecisionOption;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      onClick={onSelect}
      className={clsx(
        "text-left rounded-lg border p-4 transition-colors",
        selected
          ? "border-accent/60 bg-accent/10"
          : "border-border bg-bg-subtle/40 hover:border-accent/40"
      )}
    >
      <div className="flex items-start justify-between gap-2 mb-1">
        <div className="text-sm font-semibold tracking-tight">{option.label}</div>
        {selected && <Check className="w-4 h-4 text-accent-glow shrink-0" />}
      </div>
      <p className="text-xs text-ink-muted leading-snug mb-3">
        {option.description}
      </p>
      <div className="grid grid-cols-3 gap-1.5 text-[11px]">
        <Cell label="SLA Δ" value={`${option.expectedSlaDeltaH > 0 ? "+" : ""}${option.expectedSlaDeltaH}h`} />
        <Cell label="Cost" value={formatEUR(option.expectedCostEUR)} />
        <Cell label="Confidence" value={formatPct(option.confidence)} />
      </div>
      <div className="mt-3 flex items-center gap-1.5">
        {option.policyCompliant ? (
          <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full border border-signal-ok/30 bg-signal-ok/10 text-signal-ok">
            <ShieldCheck className="w-3 h-3" />
            policy compliant
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full border border-signal-danger/30 bg-signal-danger/10 text-signal-danger">
            <ShieldX className="w-3 h-3" />
            policy violation
          </span>
        )}
      </div>
      <div className="mt-3 pt-3 border-t border-border">
        <div className="text-[10px] uppercase tracking-widest text-ink-dim mb-1">
          KPI impact
        </div>
        <ul className="space-y-0.5">
          {option.kpiImpact.map((k, i) => (
            <li key={i} className="text-[11px] text-ink-muted flex gap-2">
              <span className="text-ink-dim min-w-[68px]">{k.kpi}</span>
              <span className="text-ink">{k.delta}</span>
            </li>
          ))}
        </ul>
      </div>
    </button>
  );
}

function Cell({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md bg-bg-subtle/60 border border-border px-2 py-1">
      <div className="text-[9px] uppercase tracking-widest text-ink-dim">
        {label}
      </div>
      <div className="text-xs font-mono text-ink">{value}</div>
    </div>
  );
}
