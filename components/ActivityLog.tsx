"use client";

import { Cpu, Brain, User, ShieldCheck } from "lucide-react";
import clsx from "clsx";
import { useStore } from "@/lib/store";
import type { ActivityEntry } from "@/lib/types";
import { formatTimestamp } from "@/lib/format";

export default function ActivityLog({ caseId }: { caseId: string }) {
  const c = useStore((s) => s.cases.find((x) => x.id === caseId));
  if (!c) return null;
  const entries = [...c.activity].sort(
    (a, b) => new Date(b.ts).getTime() - new Date(a.ts).getTime()
  );

  return (
    <section className="rounded-lg border border-border bg-bg-panel/60 h-full flex flex-col">
      <header className="flex items-center justify-between px-4 py-2.5 border-b border-border">
        <span className="text-xs uppercase tracking-widest text-ink-dim">
          Activity log · audit trail
        </span>
        <span className="text-[11px] font-mono text-ink-dim">
          {entries.length} events
        </span>
      </header>
      <ul className="flex-1 overflow-auto divide-y divide-border">
        {entries.map((e) => (
          <li
            key={e.id}
            className={clsx(
              "px-4 py-2 flex items-start gap-3",
              e.kind === "policy_violation_prevented" &&
                "bg-signal-violet/5 border-l-2 border-signal-violet"
            )}
          >
            <ActorIcon entry={e} />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                {e.kind === "policy_violation_prevented" && (
                  <span className="text-[9px] uppercase tracking-widest text-signal-violet font-medium">
                    policy enforced
                  </span>
                )}
                {e.kind === "decision" && (
                  <span className="text-[9px] uppercase tracking-widest text-signal-ok font-medium">
                    decision
                  </span>
                )}
                {e.kind === "override" && (
                  <span className="text-[9px] uppercase tracking-widest text-signal-warn font-medium">
                    override
                  </span>
                )}
              </div>
              <div className="text-sm text-ink leading-snug">{e.message}</div>
              <div className="text-[10px] text-ink-dim mt-0.5 font-mono">
                {formatTimestamp(e.ts)} · {e.actor}
              </div>
            </div>
          </li>
        ))}
        {entries.length === 0 && (
          <li className="px-4 py-5 text-sm text-ink-dim italic">
            No activity yet.
          </li>
        )}
      </ul>
    </section>
  );
}

function ActorIcon({ entry }: { entry: ActivityEntry }) {
  if (entry.kind === "policy_violation_prevented") {
    return (
      <ShieldCheck className="w-3.5 h-3.5 text-signal-violet mt-1 shrink-0" />
    );
  }
  const map = {
    system: <Cpu className="w-3.5 h-3.5 text-signal-info mt-1 shrink-0" />,
    intelligence: (
      <Brain className="w-3.5 h-3.5 text-signal-violet mt-1 shrink-0" />
    ),
    human: <User className="w-3.5 h-3.5 text-signal-warn mt-1 shrink-0" />,
  };
  return <>{map[entry.actor]}</>;
}
