"use client";

import { useMemo, useState } from "react";
import {
  Plus,
  Trash2,
  Target,
  Gauge,
  ShieldCheck,
  BookOpen,
  Search,
  Star,
} from "lucide-react";
import clsx from "clsx";
import { useStore } from "@/lib/store";
import type { Process } from "@/lib/types";
import Pill from "./Pill";

const newId = (prefix: string) =>
  `${prefix}-${Math.random().toString(36).slice(2, 8)}`;

export default function ProcessBuilder({ process }: { process: Process }) {
  const {
    addGoal,
    removeGoal,
    addKPI,
    removeKPI,
    addPolicy,
    removePolicy,
    addKnowledge,
    removeKnowledge,
  } = useStore();

  const [knowledgeQuery, setKnowledgeQuery] = useState("");
  const filteredKnowledge = useMemo(() => {
    const q = knowledgeQuery.trim().toLowerCase();
    if (!q) return process.knowledge;
    return process.knowledge.filter(
      (k) =>
        k.trigger.toLowerCase().includes(q) ||
        k.guidance.some((g) => g.toLowerCase().includes(q))
    );
  }, [knowledgeQuery, process.knowledge]);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
      {/* Goals */}
      <Section
        title="Goals"
        eyebrow="Why this process exists"
        icon={<Target className="w-4 h-4 text-signal-info" />}
      >
        <div className="space-y-2 mb-3">
          {process.goals.map((g) => (
            <div
              key={g.id}
              className="flex items-start gap-3 px-3 py-2 rounded-md border border-border bg-bg-subtle"
            >
              {g.priority === "primary" ? (
                <Pill tone="violet" className="mt-0.5">
                  <Star className="w-3 h-3" /> primary
                </Pill>
              ) : (
                <Pill tone="neutral" className="mt-0.5">
                  secondary
                </Pill>
              )}
              <div className="flex-1 min-w-0">
                <div className="text-sm text-ink truncate">{g.name}</div>
                {g.description && (
                  <div className="text-xs text-ink-dim truncate">
                    {g.description}
                  </div>
                )}
              </div>
              <button
                onClick={() => removeGoal(process.id, g.id)}
                className="text-ink-dim hover:text-signal-danger"
                aria-label="Remove goal"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
          {process.goals.length === 0 && (
            <Empty hint="No goals yet — add the first." />
          )}
        </div>
        <AddGoalBlock
          onAdd={(name, desc, priority) =>
            addGoal(process.id, {
              id: newId("goal"),
              name,
              description: desc,
              priority,
            })
          }
        />
      </Section>

      {/* KPIs */}
      <Section
        title="KPIs"
        eyebrow="How success is measured"
        icon={<Gauge className="w-4 h-4 text-signal-ok" />}
      >
        <ItemList
          items={process.kpis.map((k) => ({
            id: k.id,
            primary: k.name,
            secondary: k.target ? `target ${k.target}` : undefined,
          }))}
          onRemove={(id) => removeKPI(process.id, id)}
        />
        <AddBlock
          placeholder="e.g. SLA met"
          secondaryPlaceholder="target (e.g. ≥ 98%)"
          onAdd={(name, target) =>
            addKPI(process.id, {
              id: newId("kpi"),
              name,
              target: target || undefined,
            })
          }
          withDescription
        />
      </Section>

      {/* Policies */}
      <Section
        title="Policies & Constraints"
        eyebrow="What must hold true"
        icon={<ShieldCheck className="w-4 h-4 text-signal-warn" />}
      >
        <div className="space-y-2 mb-3">
          {process.policies.map((p) => (
            <div
              key={p.id}
              className="flex items-start gap-3 px-3 py-2 rounded-md border border-border bg-bg-subtle"
            >
              <Pill
                tone={
                  p.severity === "hard"
                    ? "danger"
                    : p.severity === "warn"
                    ? "warn"
                    : "info"
                }
                className="mt-0.5"
              >
                {p.severity}
              </Pill>
              <div className="flex-1 text-sm text-ink leading-snug">{p.rule}</div>
              <button
                onClick={() => removePolicy(process.id, p.id)}
                className="text-ink-dim hover:text-signal-danger transition-colors"
                aria-label="Remove policy"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
          {process.policies.length === 0 && (
            <Empty hint="No policies yet — add the first constraint." />
          )}
        </div>
        <AddPolicyBlock
          onAdd={(rule, severity) =>
            addPolicy(process.id, { id: newId("pol"), rule, severity })
          }
        />
      </Section>

      {/* Knowledge */}
      <Section
        title="Knowledge"
        eyebrow="Guidance, not workflow"
        icon={<BookOpen className="w-4 h-4 text-signal-violet" />}
        right={
          <div className="relative">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-ink-dim" />
            <input
              value={knowledgeQuery}
              onChange={(e) => setKnowledgeQuery(e.target.value)}
              placeholder="Search knowledge…"
              className="bg-bg-subtle border border-border rounded-md pl-7 pr-2 py-1 text-xs w-44 placeholder:text-ink-dim outline-none focus:border-accent"
            />
          </div>
        }
      >
        <div className="space-y-2 mb-3">
          {filteredKnowledge.map((k) => (
            <div
              key={k.id}
              className="px-3 py-2 rounded-md border border-border bg-bg-subtle"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="text-sm text-ink font-medium">
                  <Highlight text={k.trigger} q={knowledgeQuery} />
                </div>
                <button
                  onClick={() => removeKnowledge(process.id, k.id)}
                  className="text-ink-dim hover:text-signal-danger"
                  aria-label="Remove knowledge"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <ul className="mt-2 space-y-1">
                {k.guidance.map((g, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 text-sm text-ink-muted"
                  >
                    <span className="mt-1.5 w-1 h-1 rounded-full bg-signal-violet shrink-0" />
                    <span>
                      <Highlight text={g} q={knowledgeQuery} />
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          {filteredKnowledge.length === 0 && (
            <Empty
              hint={
                knowledgeQuery
                  ? `No knowledge rules match "${knowledgeQuery}".`
                  : "No guidance rules yet."
              }
            />
          )}
        </div>
        <AddKnowledgeBlock
          onAdd={(trigger, guidance) =>
            addKnowledge(process.id, {
              id: newId("kn"),
              trigger,
              guidance,
            })
          }
        />
      </Section>
    </div>
  );
}

// ---------- subcomponents ----------

function Section({
  title,
  eyebrow,
  icon,
  right,
  children,
}: {
  title: string;
  eyebrow?: string;
  icon?: React.ReactNode;
  right?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-lg border border-border bg-bg-panel/60">
      <header className="flex items-center justify-between gap-3 px-4 py-3 border-b border-border">
        <div className="flex items-center gap-2">
          {icon}
          <div>
            <div className="text-sm font-semibold tracking-tight">{title}</div>
            {eyebrow && (
              <div className="text-[10px] uppercase tracking-widest text-ink-dim">
                {eyebrow}
              </div>
            )}
          </div>
        </div>
        {right}
      </header>
      <div className="p-4">{children}</div>
    </section>
  );
}

function ItemList({
  items,
  onRemove,
}: {
  items: { id: string; primary: string; secondary?: string }[];
  onRemove: (id: string) => void;
}) {
  if (items.length === 0)
    return <Empty hint="No items yet — add your first below." />;
  return (
    <ul className="space-y-2 mb-3">
      {items.map((it) => (
        <li
          key={it.id}
          className="flex items-center justify-between gap-3 px-3 py-2 rounded-md border border-border bg-bg-subtle"
        >
          <div className="min-w-0">
            <div className="text-sm text-ink truncate">{it.primary}</div>
            {it.secondary && (
              <div className="text-xs text-ink-dim truncate">{it.secondary}</div>
            )}
          </div>
          <button
            onClick={() => onRemove(it.id)}
            className="text-ink-dim hover:text-signal-danger transition-colors"
            aria-label="Remove"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </li>
      ))}
    </ul>
  );
}

function AddBlock({
  placeholder,
  secondaryPlaceholder = "description (optional)",
  onAdd,
  withDescription,
}: {
  placeholder: string;
  secondaryPlaceholder?: string;
  onAdd: (primary: string, secondary?: string) => void;
  withDescription?: boolean;
}) {
  const [primary, setPrimary] = useState("");
  const [secondary, setSecondary] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const v = primary.trim();
        if (!v) return;
        onAdd(v, secondary.trim() || undefined);
        setPrimary("");
        setSecondary("");
      }}
      className="flex flex-col sm:flex-row gap-2"
    >
      <input
        value={primary}
        onChange={(e) => setPrimary(e.target.value)}
        placeholder={placeholder}
        className="flex-1 bg-bg-subtle border border-border focus:border-accent outline-none rounded-md px-3 py-2 text-sm placeholder:text-ink-dim"
      />
      {withDescription && (
        <input
          value={secondary}
          onChange={(e) => setSecondary(e.target.value)}
          placeholder={secondaryPlaceholder}
          className="flex-1 bg-bg-subtle border border-border focus:border-accent outline-none rounded-md px-3 py-2 text-sm placeholder:text-ink-dim"
        />
      )}
      <button
        type="submit"
        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-accent/15 hover:bg-accent/25 border border-accent/30 text-accent-glow text-sm transition-colors"
      >
        <Plus className="w-3.5 h-3.5" />
        Add
      </button>
    </form>
  );
}

function AddGoalBlock({
  onAdd,
}: {
  onAdd: (
    name: string,
    desc: string | undefined,
    priority: "primary" | "secondary"
  ) => void;
}) {
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [priority, setPriority] = useState<"primary" | "secondary">("primary");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const v = name.trim();
        if (!v) return;
        onAdd(v, desc.trim() || undefined, priority);
        setName("");
        setDesc("");
      }}
      className="flex flex-col sm:flex-row gap-2"
    >
      <select
        value={priority}
        onChange={(e) => setPriority(e.target.value as typeof priority)}
        className="bg-bg-subtle border border-border rounded-md px-2 py-2 text-sm"
      >
        <option value="primary">primary</option>
        <option value="secondary">secondary</option>
      </select>
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="e.g. Loss Minimization"
        className="flex-1 bg-bg-subtle border border-border focus:border-accent outline-none rounded-md px-3 py-2 text-sm"
      />
      <input
        value={desc}
        onChange={(e) => setDesc(e.target.value)}
        placeholder="description (optional)"
        className="flex-1 bg-bg-subtle border border-border focus:border-accent outline-none rounded-md px-3 py-2 text-sm"
      />
      <button
        type="submit"
        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-accent/15 hover:bg-accent/25 border border-accent/30 text-accent-glow text-sm"
      >
        <Plus className="w-3.5 h-3.5" />
        Add
      </button>
    </form>
  );
}

function AddPolicyBlock({
  onAdd,
}: {
  onAdd: (rule: string, severity: "info" | "warn" | "hard") => void;
}) {
  const [rule, setRule] = useState("");
  const [severity, setSeverity] = useState<"info" | "warn" | "hard">("hard");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const v = rule.trim();
        if (!v) return;
        onAdd(v, severity);
        setRule("");
      }}
      className="flex flex-col sm:flex-row gap-2"
    >
      <select
        value={severity}
        onChange={(e) => setSeverity(e.target.value as typeof severity)}
        className="bg-bg-subtle border border-border rounded-md px-2 py-2 text-sm"
      >
        <option value="hard">hard</option>
        <option value="warn">warn</option>
        <option value="info">info</option>
      </select>
      <input
        value={rule}
        onChange={(e) => setRule(e.target.value)}
        placeholder="e.g. Shipment > €10M requires approval"
        className="flex-1 bg-bg-subtle border border-border focus:border-accent outline-none rounded-md px-3 py-2 text-sm placeholder:text-ink-dim"
      />
      <button
        type="submit"
        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-accent/15 hover:bg-accent/25 border border-accent/30 text-accent-glow text-sm"
      >
        <Plus className="w-3.5 h-3.5" />
        Add
      </button>
    </form>
  );
}

function AddKnowledgeBlock({
  onAdd,
}: {
  onAdd: (trigger: string, guidance: string[]) => void;
}) {
  const [trigger, setTrigger] = useState("");
  const [guidance, setGuidance] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const t = trigger.trim();
        const lines = guidance
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean);
        if (!t || lines.length === 0) return;
        onAdd(t, lines);
        setTrigger("");
        setGuidance("");
      }}
      className="space-y-2"
    >
      <input
        value={trigger}
        onChange={(e) => setTrigger(e.target.value)}
        placeholder="If shipment missing"
        className="w-full bg-bg-subtle border border-border focus:border-accent outline-none rounded-md px-3 py-2 text-sm placeholder:text-ink-dim"
      />
      <textarea
        value={guidance}
        onChange={(e) => setGuidance(e.target.value)}
        rows={3}
        placeholder={"check GPS\ncontact driver\nnotify local ops"}
        className="w-full bg-bg-subtle border border-border focus:border-accent outline-none rounded-md px-3 py-2 text-sm placeholder:text-ink-dim font-mono"
      />
      <div className="flex justify-end">
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-accent/15 hover:bg-accent/25 border border-accent/30 text-accent-glow text-sm"
        >
          <Plus className="w-3.5 h-3.5" />
          Add knowledge rule
        </button>
      </div>
    </form>
  );
}

function Highlight({ text, q }: { text: string; q: string }) {
  if (!q.trim()) return <>{text}</>;
  const parts = text.split(new RegExp(`(${escapeRegex(q)})`, "ig"));
  return (
    <>
      {parts.map((p, i) =>
        p.toLowerCase() === q.toLowerCase() ? (
          <mark key={i} className="bg-accent/25 text-ink rounded px-0.5">
            {p}
          </mark>
        ) : (
          <span key={i}>{p}</span>
        )
      )}
    </>
  );
}

function escapeRegex(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function Empty({ hint }: { hint: string }) {
  return (
    <div className="text-xs text-ink-dim italic px-3 py-3 rounded-md border border-dashed border-border bg-bg-subtle/50">
      {hint}
    </div>
  );
}
