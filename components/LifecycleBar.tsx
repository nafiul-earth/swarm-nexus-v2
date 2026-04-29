"use client";

import { useStore } from "@/lib/store";
import { PLAYBOOK_PHASES } from "@/lib/playbook";
import type { PlaybookPhase, Task } from "@/lib/types";
import clsx from "clsx";

export default function LifecycleBar({ caseId }: { caseId: string }) {
  const c = useStore((s) => s.cases.find((x) => x.id === caseId));
  if (!c) return null;

  const tasks = c.tasks;

  return (
    <section className="rounded-lg border border-border bg-bg-panel/60 p-3">
      <div className="flex items-center justify-between mb-2">
        <div>
          <div className="text-xs uppercase tracking-widest text-ink-dim">
            Case lifecycle
          </div>
          <div className="text-[11px] text-ink-dim">
            standard playbook · same rhythm across every process
          </div>
        </div>
        <div className="text-[11px] font-mono text-ink-dim">
          {tasks.filter((t) => t.status === "completed").length}/{tasks.length}{" "}
          tasks complete
        </div>
      </div>

      <ol className="grid grid-cols-6 gap-1.5">
        {PLAYBOOK_PHASES.map((p, idx) => {
          const inPhase = tasks.filter((t) => t.playbookPhase === p.phase);
          const done = inPhase.filter((t) => t.status === "completed").length;
          const running = inPhase.filter((t) => t.status === "running").length;
          const blocked = inPhase.filter((t) => t.status === "blocked").length;
          const total = inPhase.length;
          const phaseStatus = phaseStatusFor(inPhase);
          return (
            <li key={p.phase} className="relative">
              <div
                className={clsx(
                  "rounded-md border p-2.5 transition-colors h-full",
                  phaseStatus === "complete"
                    ? "border-signal-ok/30 bg-signal-ok/5"
                    : phaseStatus === "active"
                    ? "border-accent/40 bg-accent/10"
                    : phaseStatus === "blocked"
                    ? "border-signal-warn/40 bg-signal-warn/10"
                    : "border-border bg-bg-subtle/40"
                )}
              >
                <div className="flex items-center gap-1.5 mb-1">
                  <span
                    className={clsx(
                      "inline-flex items-center justify-center w-4 h-4 rounded-full text-[9px] font-mono border",
                      phaseStatus === "complete"
                        ? "bg-signal-ok/20 border-signal-ok/40 text-signal-ok"
                        : phaseStatus === "active"
                        ? "border-accent/40 text-accent-glow bg-accent/10"
                        : "border-border text-ink-dim"
                    )}
                  >
                    {idx + 1}
                  </span>
                  <span className="text-[10px] uppercase tracking-widest text-ink-dim">
                    {p.label}
                  </span>
                </div>
                <div className="text-xs font-mono text-ink">
                  {done}/{total || 0}
                </div>
                <div className="flex items-center gap-1 mt-1">
                  {running > 0 && (
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-signal-info pulse-dot" />
                  )}
                  {blocked > 0 && (
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-signal-warn" />
                  )}
                  <span className="text-[10px] text-ink-dim">
                    {running > 0 && `${running} running`}
                    {running > 0 && blocked > 0 && " · "}
                    {blocked > 0 && `${blocked} blocked`}
                  </span>
                </div>
              </div>
              {idx < PLAYBOOK_PHASES.length - 1 && (
                <span className="hidden md:block absolute right-[-6px] top-1/2 -translate-y-1/2 w-3 h-0.5 bg-border" />
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function phaseStatusFor(tasks: Task[]) {
  if (tasks.length === 0) return "empty";
  if (tasks.some((t) => t.status === "blocked")) return "blocked";
  if (tasks.some((t) => t.status === "running" || t.status === "pending")) return "active";
  if (tasks.every((t) => t.status === "completed")) return "complete";
  return "active";
}
