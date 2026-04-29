"use client";

import { useState } from "react";
import {
  ShieldCheck,
  HelpCircle,
  CheckCheck,
  AlertOctagon,
  ArrowRight,
  FlaskConical,
} from "lucide-react";
import clsx from "clsx";
import { useStore } from "@/lib/store";
import type { ActionKind } from "@/lib/types";
import { formatTimeAgo } from "@/lib/format";
import SimulationDialog from "./SimulationDialog";

const KIND_META: Record<
  ActionKind,
  { tone: string; bg: string; icon: React.ReactNode; label: string }
> = {
  approve_decision: {
    tone: "text-signal-ok",
    bg: "bg-signal-ok/10 border-signal-ok/30",
    icon: <ShieldCheck className="w-3.5 h-3.5" />,
    label: "approve",
  },
  provide_info: {
    tone: "text-signal-info",
    bg: "bg-signal-info/10 border-signal-info/30",
    icon: <HelpCircle className="w-3.5 h-3.5" />,
    label: "info needed",
  },
  confirm_constraint: {
    tone: "text-signal-violet",
    bg: "bg-signal-violet/10 border-signal-violet/30",
    icon: <CheckCheck className="w-3.5 h-3.5" />,
    label: "confirm",
  },
  override: {
    tone: "text-signal-danger",
    bg: "bg-signal-danger/10 border-signal-danger/30",
    icon: <AlertOctagon className="w-3.5 h-3.5" />,
    label: "override",
  },
};

export default function ActionPanel({ caseId }: { caseId: string }) {
  const c = useStore((s) => s.cases.find((x) => x.id === caseId));
  const resolveAction = useStore((s) => s.resolveAction);
  const approveTask = useStore((s) => s.approveTask);
  const [simOpen, setSimOpen] = useState(false);

  if (!c) return null;
  const open = c.pendingActions.filter((a) => !a.resolved);
  const hasOptions = (c.decisionOptions?.length ?? 0) > 0;

  return (
    <section className="rounded-lg border border-border bg-bg-panel/60">
      <header className="flex items-center justify-between gap-2 px-4 py-3 border-b border-border">
        <span className="text-xs uppercase tracking-widest text-ink-dim">
          Action required
        </span>
        <div className="flex items-center gap-2">
          {hasOptions && (
            <button
              onClick={() => setSimOpen(true)}
              className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md border border-accent/30 bg-accent/10 text-accent-glow hover:bg-accent/20"
              title="Compare decision options before execution"
            >
              <FlaskConical className="w-3 h-3" />
              dry-run
            </button>
          )}
          <span className="text-[11px] font-mono text-ink-dim">
            {open.length} pending
          </span>
        </div>
      </header>
      <ul className="divide-y divide-border">
        {open.length === 0 && (
          <li className="px-4 py-5 text-sm text-ink-dim italic">
            No actions waiting on a human.
          </li>
        )}
        {open.map((a) => {
          const meta = KIND_META[a.kind];
          return (
            <li key={a.id} className="px-4 py-3">
              <div className="flex items-start gap-3">
                <div
                  className={clsx(
                    "shrink-0 w-7 h-7 rounded-md border flex items-center justify-center",
                    meta.bg,
                    meta.tone
                  )}
                >
                  {meta.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-ink leading-snug">
                      {a.title}
                    </span>
                    <span
                      className={clsx(
                        "text-[10px] uppercase tracking-widest",
                        meta.tone
                      )}
                    >
                      {meta.label}
                    </span>
                  </div>
                  <div className="text-xs text-ink-muted mt-0.5 leading-snug">
                    {a.detail}
                  </div>
                  <div className="text-[10px] text-ink-dim mt-1">
                    opened {formatTimeAgo(a.createdAt)}
                  </div>
                  <div className="flex items-center gap-2 mt-2 flex-wrap">
                    {a.kind === "approve_decision" && a.taskId && (
                      <button
                        onClick={() => {
                          approveTask(c.id, a.taskId!);
                          resolveAction(c.id, a.id);
                        }}
                        className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-md bg-signal-ok/15 border border-signal-ok/30 text-signal-ok hover:bg-signal-ok/25"
                      >
                        Approve
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    )}
                    {a.kind === "approve_decision" && hasOptions && (
                      <button
                        onClick={() => setSimOpen(true)}
                        className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-md border border-accent/30 bg-accent/10 text-accent-glow hover:bg-accent/20"
                      >
                        <FlaskConical className="w-3 h-3" />
                        Run simulation
                      </button>
                    )}
                    <button
                      onClick={() => resolveAction(c.id, a.id)}
                      className="text-xs px-2.5 py-1 rounded-md border border-border text-ink-muted hover:text-ink hover:border-accent/40"
                    >
                      Acknowledge
                    </button>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      {hasOptions && (
        <SimulationDialog
          caseId={c.id}
          options={c.decisionOptions!}
          open={simOpen}
          onClose={() => setSimOpen(false)}
        />
      )}
    </section>
  );
}
