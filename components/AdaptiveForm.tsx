"use client";

import { Sparkles } from "lucide-react";
import clsx from "clsx";
import { useStore } from "@/lib/store";
import { visibleFields } from "@/lib/intelligenceEngine";
import type { AdaptiveField, Case } from "@/lib/types";
import Pill from "./Pill";

export default function AdaptiveForm({ caseId }: { caseId: string }) {
  const c = useStore((s) => s.cases.find((x) => x.id === caseId)) as Case;
  const updateField = useStore((s) => s.updateField);
  if (!c) return null;

  const visible = visibleFields(c.adaptiveFields);
  const total = c.adaptiveFields.length;
  const shown = visible.length;
  const filled = visible.filter(
    (f) => f.value !== null && f.value !== "" && f.value !== undefined
  ).length;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-accent-glow" />
          <span className="text-xs uppercase tracking-widest text-ink-dim">
            Adaptive form
          </span>
        </div>
        <span className="text-[11px] font-mono text-ink-dim">
          {filled}/{shown} filled · {total - shown} hidden
        </span>
      </div>

      <div className="space-y-3">
        {visible.map((f, idx) => (
          <FieldRow
            key={f.id}
            field={f}
            index={idx}
            onChange={(v) => updateField(c.id, f.id, v)}
          />
        ))}
      </div>

      <p className="text-[11px] text-ink-dim italic leading-snug pt-1">
        Fields appear progressively based on situation — not a static form, not
        a workflow.
      </p>
    </div>
  );
}

function FieldRow({
  field,
  onChange,
  index,
}: {
  field: AdaptiveField;
  onChange: (v: AdaptiveField["value"]) => void;
  index: number;
}) {
  const isAnswered =
    field.value !== null && field.value !== "" && field.value !== undefined;

  return (
    <div
      className={clsx(
        "rounded-md border px-3 py-2.5 transition-colors",
        isAnswered
          ? "bg-bg-subtle border-border"
          : "bg-bg-subtle/60 border-accent/30 ring-1 ring-accent/10"
      )}
    >
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <label className="text-sm text-ink flex items-center gap-2">
          <span className="font-mono text-[10px] text-ink-dim">
            #{String(index + 1).padStart(2, "0")}
          </span>
          {field.label}
          {field.required && (
            <Pill tone="warn" className="text-[9px]">required</Pill>
          )}
        </label>
        {field.showWhen && (
          <span className="text-[10px] text-ink-dim italic">
            unlocked
          </span>
        )}
      </div>
      {renderInput(field, onChange)}
      {field.hint && (
        <div className="text-[11px] text-ink-dim mt-1.5">{field.hint}</div>
      )}
    </div>
  );
}

function renderInput(
  f: AdaptiveField,
  onChange: (v: AdaptiveField["value"]) => void
) {
  switch (f.type) {
    case "radio":
      return (
        <div className="flex flex-wrap gap-2">
          {(f.options ?? []).map((o) => {
            const active = f.value === o;
            return (
              <button
                key={o}
                type="button"
                onClick={() => onChange(o)}
                className={clsx(
                  "px-2.5 py-1 rounded-md text-xs border transition-colors",
                  active
                    ? "bg-accent/20 border-accent/50 text-accent-glow"
                    : "bg-bg-subtle border-border text-ink-muted hover:text-ink hover:border-accent/30"
                )}
              >
                {o}
              </button>
            );
          })}
        </div>
      );
    case "select":
      return (
        <select
          value={(f.value as string) ?? ""}
          onChange={(e) => onChange(e.target.value || null)}
          className="w-full bg-bg-subtle border border-border focus:border-accent outline-none rounded-md px-2.5 py-1.5 text-sm"
        >
          <option value="">— select —</option>
          {(f.options ?? []).map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
      );
    case "text":
      return (
        <input
          value={(f.value as string) ?? ""}
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-bg-subtle border border-border focus:border-accent outline-none rounded-md px-2.5 py-1.5 text-sm"
        />
      );
    case "textarea":
      return (
        <textarea
          value={(f.value as string) ?? ""}
          onChange={(e) => onChange(e.target.value)}
          rows={3}
          className="w-full bg-bg-subtle border border-border focus:border-accent outline-none rounded-md px-2.5 py-1.5 text-sm"
        />
      );
    case "number":
      return (
        <input
          type="number"
          value={(f.value as number) ?? ""}
          onChange={(e) =>
            onChange(e.target.value === "" ? null : Number(e.target.value))
          }
          className="w-full bg-bg-subtle border border-border focus:border-accent outline-none rounded-md px-2.5 py-1.5 text-sm font-mono"
        />
      );
    case "date":
      return (
        <input
          type="date"
          value={(f.value as string) ?? ""}
          onChange={(e) => onChange(e.target.value || null)}
          className="bg-bg-subtle border border-border focus:border-accent outline-none rounded-md px-2.5 py-1.5 text-sm font-mono"
        />
      );
    case "boolean":
      return (
        <label className="inline-flex items-center gap-2 select-none">
          <input
            type="checkbox"
            checked={Boolean(f.value)}
            onChange={(e) => onChange(e.target.checked)}
            className="accent-accent"
          />
          <span className="text-sm text-ink-muted">Yes</span>
        </label>
      );
  }
}
