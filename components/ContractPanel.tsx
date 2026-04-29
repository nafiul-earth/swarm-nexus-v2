"use client";

import { useState } from "react";
import { FileText, Pencil, RotateCcw, Check } from "lucide-react";
import { useStore } from "@/lib/store";
import type { Case, ExecutionContract } from "@/lib/types";

const SECTIONS: Array<{
  key: keyof ExecutionContract;
  label: string;
  hint: string;
}> = [
  { key: "goal", label: "Goal", hint: "from process + situation" },
  { key: "constraints", label: "Constraints", hint: "from policies" },
  { key: "scope", label: "Scope", hint: "derived" },
  { key: "state", label: "State", hint: "current case state" },
  { key: "authority", label: "Authority", hint: "allowed actions" },
  { key: "successCriteria", label: "Success criteria", hint: "from KPIs" },
];

export default function ContractPanel({ caseId }: { caseId: string }) {
  const c = useStore((s) => s.cases.find((x) => x.id === caseId)) as Case;
  const setContract = useStore((s) => s.setContract);
  const resetContract = useStore((s) => s.resetContract);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<ExecutionContract | null>(null);

  if (!c) return null;
  const k = editing && draft ? draft : c.contract;

  function startEdit() {
    setDraft({ ...c.contract });
    setEditing(true);
  }
  function commit() {
    if (draft) setContract(c.id, draft);
    setEditing(false);
  }
  function cancel() {
    setDraft(null);
    setEditing(false);
  }
  function reset() {
    resetContract(c.id);
    setEditing(false);
    setDraft(null);
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <FileText className="w-3.5 h-3.5 text-accent-glow" />
        <span className="text-xs uppercase tracking-widest text-ink-dim">
          Execution contract
        </span>
        <span className="ml-auto flex items-center gap-2">
          {c.contractEditedByHuman && !editing && (
            <span className="text-[10px] text-signal-warn italic">
              human-edited
            </span>
          )}
          {!editing && !c.contractEditedByHuman && (
            <span className="text-[10px] text-ink-dim italic">
              live · regenerated on input
            </span>
          )}
          {!editing ? (
            <>
              {c.contractEditedByHuman && (
                <button
                  onClick={reset}
                  title="Resume auto-regeneration"
                  className="inline-flex items-center gap-1 text-[10px] text-ink-muted hover:text-ink"
                >
                  <RotateCcw className="w-3 h-3" />
                  reset
                </button>
              )}
              <button
                onClick={startEdit}
                className="inline-flex items-center gap-1 text-[10px] text-ink-muted hover:text-ink"
              >
                <Pencil className="w-3 h-3" />
                edit
              </button>
            </>
          ) : (
            <>
              <button
                onClick={cancel}
                className="text-[10px] text-ink-muted hover:text-ink"
              >
                cancel
              </button>
              <button
                onClick={commit}
                className="inline-flex items-center gap-1 text-[10px] text-accent-glow"
              >
                <Check className="w-3 h-3" />
                save
              </button>
            </>
          )}
        </span>
      </div>

      <div className="rounded-lg border border-border bg-bg-subtle/60 divide-y divide-border">
        {SECTIONS.map(({ key, label, hint }) => {
          const value = k[key];
          return (
            <div key={key} className="px-3 py-2.5">
              <div className="flex items-baseline justify-between gap-3">
                <div className="text-[11px] uppercase tracking-widest text-ink-dim">
                  {label}
                </div>
                <div className="text-[10px] text-ink-dim italic">{hint}</div>
              </div>
              <div className="mt-1 text-sm text-ink leading-snug">
                {editing && draft ? (
                  Array.isArray(value) ? (
                    <textarea
                      value={(value as string[]).join("\n")}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          [key]: e.target.value
                            .split("\n")
                            .map((s) => s.trim())
                            .filter(Boolean),
                        })
                      }
                      rows={Math.max(2, (value as string[]).length)}
                      className="w-full bg-bg-subtle border border-border focus:border-accent outline-none rounded-md px-2 py-1.5 text-sm font-mono"
                    />
                  ) : (
                    <input
                      value={(value as string) ?? ""}
                      onChange={(e) =>
                        setDraft({ ...draft, [key]: e.target.value })
                      }
                      className="w-full bg-bg-subtle border border-border focus:border-accent outline-none rounded-md px-2 py-1.5 text-sm"
                    />
                  )
                ) : Array.isArray(value) ? (
                  value.length === 0 ? (
                    <span className="text-ink-dim italic">— none —</span>
                  ) : (
                    <ul className="space-y-1">
                      {value.map((v, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="mt-1.5 w-1 h-1 rounded-full bg-accent shrink-0" />
                          <span>{v}</span>
                        </li>
                      ))}
                    </ul>
                  )
                ) : (
                  value || <span className="text-ink-dim italic">—</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
