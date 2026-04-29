"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Target,
  Gauge,
  ShieldCheck,
  BookOpen,
  Cog,
  FileText,
  FlaskConical,
  Plus,
  Trash2,
  Star,
  Cpu,
  ExternalLink,
  Users,
  Boxes,
  ChevronLeft,
  ChevronRight,
  Check,
  AlertTriangle,
} from "lucide-react";
import clsx from "clsx";
import { useStore } from "@/lib/store";
import { SAMPLE_ORGANIZATION } from "@/lib/mockData";
import type {
  Goal,
  KnowledgeRule,
  KPI,
  Policy,
  Worker,
  WorkerType,
} from "@/lib/types";
import Pill from "./Pill";

type StepId =
  | "basics"
  | "goals"
  | "kpis"
  | "policies"
  | "knowledge"
  | "workers"
  | "simulate";

const STEPS: { id: StepId; label: string; icon: any }[] = [
  { id: "basics", label: "Basics", icon: FileText },
  { id: "goals", label: "Goals", icon: Target },
  { id: "kpis", label: "KPIs", icon: Gauge },
  { id: "policies", label: "Policies", icon: ShieldCheck },
  { id: "knowledge", label: "Knowledge", icon: BookOpen },
  { id: "workers", label: "Workers", icon: Cog },
  { id: "simulate", label: "Simulate", icon: FlaskConical },
];

const newId = (prefix: string) =>
  `${prefix}-${Math.random().toString(36).slice(2, 8)}`;

interface Draft {
  name: string;
  domain: string;
  description: string;
  goals: Goal[];
  kpis: KPI[];
  policies: Policy[];
  knowledge: KnowledgeRule[];
  workers: Worker[];
}

export default function ProcessWizard() {
  const router = useRouter();
  const createProcess = useStore((s) => s.createProcess);

  const [stepIdx, setStepIdx] = useState(0);
  const [draft, setDraft] = useState<Draft>({
    name: "",
    domain: "",
    description: "",
    goals: [],
    kpis: [],
    policies: [],
    knowledge: [],
    workers: [],
  });

  const step = STEPS[stepIdx];

  // ---- per-step validation rules ----
  const validation = useMemo(() => validate(draft), [draft]);
  const stepReady = stepValid(step.id, validation);

  // Overall completeness — drives the progress bar.
  const overall = computeCompleteness(draft, validation);

  function next() {
    if (stepIdx < STEPS.length - 1) setStepIdx(stepIdx + 1);
  }
  function back() {
    if (stepIdx > 0) setStepIdx(stepIdx - 1);
  }

  function publish() {
    if (overall.percent < 100) return;
    const id = createProcess({
      name: draft.name.trim(),
      domain: draft.domain.trim(),
      description: draft.description.trim() || undefined,
      goals: draft.goals,
      kpis: draft.kpis,
      policies: draft.policies,
      knowledge: draft.knowledge,
      workers: draft.workers,
      organizationId: SAMPLE_ORGANIZATION.id,
    });
    router.push(`/processes/${id}/studio`);
  }

  return (
    <div className="grid grid-cols-12 gap-4">
      {/* Step rail */}
      <aside className="col-span-12 md:col-span-3">
        <div className="rounded-lg border border-border bg-bg-panel/60 p-2">
          {STEPS.map((s, i) => {
            const Icon = s.icon;
            const done = stepValid(s.id, validation) && i < stepIdx;
            const active = i === stepIdx;
            return (
              <button
                key={s.id}
                onClick={() => setStepIdx(i)}
                className={clsx(
                  "w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-sm transition-colors text-left",
                  active
                    ? "bg-accent/15 text-accent-glow"
                    : "text-ink-muted hover:text-ink hover:bg-bg-subtle"
                )}
              >
                <span
                  className={clsx(
                    "shrink-0 w-5 h-5 rounded flex items-center justify-center text-[10px] font-mono border",
                    done
                      ? "bg-signal-ok/20 border-signal-ok/40 text-signal-ok"
                      : active
                      ? "border-accent/40 text-accent-glow"
                      : "border-border text-ink-dim"
                  )}
                >
                  {done ? <Check className="w-3 h-3" /> : i + 1}
                </span>
                <Icon className="w-3.5 h-3.5 opacity-80" />
                <span>{s.label}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-3 rounded-lg border border-border bg-bg-panel/60 p-3">
          <div className="flex items-baseline justify-between mb-1">
            <span className="text-[10px] uppercase tracking-widest text-ink-dim">
              Process completeness
            </span>
            <span className="text-xs font-mono text-ink">
              {overall.percent}%
            </span>
          </div>
          <div className="h-1.5 bg-bg-hover rounded-full overflow-hidden">
            <div
              className={clsx(
                "h-full transition-all",
                overall.percent >= 100
                  ? "bg-signal-ok"
                  : overall.percent >= 60
                  ? "bg-signal-warn"
                  : "bg-signal-danger"
              )}
              style={{ width: `${overall.percent}%` }}
            />
          </div>
          <ul className="mt-2 space-y-0.5">
            {overall.checks.map((c) => (
              <li
                key={c.label}
                className="flex items-center gap-1.5 text-[11px]"
              >
                {c.passed ? (
                  <Check className="w-3 h-3 text-signal-ok shrink-0" />
                ) : (
                  <AlertTriangle className="w-3 h-3 text-signal-warn shrink-0" />
                )}
                <span className={c.passed ? "text-ink-muted" : "text-ink"}>
                  {c.label}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </aside>

      {/* Step body */}
      <section className="col-span-12 md:col-span-6">
        <div className="rounded-lg border border-border bg-bg-panel/60 p-4 min-h-[400px]">
          <div className="text-[10px] uppercase tracking-widest text-ink-dim">
            Step {stepIdx + 1} of {STEPS.length}
          </div>
          <h2 className="text-lg font-semibold tracking-tight mt-0.5 mb-3">
            {STEPS[stepIdx].label}
          </h2>

          {step.id === "basics" && (
            <BasicsStep draft={draft} setDraft={setDraft} />
          )}
          {step.id === "goals" && (
            <GoalsStep draft={draft} setDraft={setDraft} />
          )}
          {step.id === "kpis" && (
            <KPIsStep draft={draft} setDraft={setDraft} />
          )}
          {step.id === "policies" && (
            <PoliciesStep draft={draft} setDraft={setDraft} />
          )}
          {step.id === "knowledge" && (
            <KnowledgeStep draft={draft} setDraft={setDraft} />
          )}
          {step.id === "workers" && (
            <WorkersStep draft={draft} setDraft={setDraft} />
          )}
          {step.id === "simulate" && (
            <SimulateStep draft={draft} validation={validation} />
          )}
        </div>

        <div className="flex items-center justify-between mt-3">
          <button
            onClick={back}
            disabled={stepIdx === 0}
            className={clsx(
              "inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-md border",
              stepIdx === 0
                ? "border-border text-ink-dim cursor-not-allowed"
                : "border-border text-ink-muted hover:text-ink"
            )}
          >
            <ChevronLeft className="w-3 h-3" />
            Back
          </button>
          {stepIdx < STEPS.length - 1 ? (
            <button
              onClick={next}
              disabled={!stepReady}
              className={clsx(
                "inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-md border",
                stepReady
                  ? "bg-accent/20 hover:bg-accent/30 border-accent/30 text-accent-glow"
                  : "border-border text-ink-dim cursor-not-allowed"
              )}
            >
              Next
              <ChevronRight className="w-3 h-3" />
            </button>
          ) : (
            <button
              onClick={publish}
              disabled={overall.percent < 100}
              className={clsx(
                "inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-md border",
                overall.percent >= 100
                  ? "bg-signal-ok/15 hover:bg-signal-ok/25 border-signal-ok/30 text-signal-ok"
                  : "border-border text-ink-dim cursor-not-allowed"
              )}
            >
              <Check className="w-3 h-3" />
              Publish process
            </button>
          )}
        </div>
      </section>

      {/* Live preview */}
      <aside className="col-span-12 md:col-span-3">
        <LivePreview draft={draft} />
      </aside>
    </div>
  );
}

// =================== STEP COMPONENTS ===================

function BasicsStep({
  draft,
  setDraft,
}: {
  draft: Draft;
  setDraft: (d: Draft) => void;
}) {
  return (
    <div className="space-y-3">
      <Field label="Process name" required>
        <input
          value={draft.name}
          onChange={(e) => setDraft({ ...draft, name: e.target.value })}
          placeholder="e.g. Vendor Onboarding"
          className="w-full bg-bg-subtle border border-border focus:border-accent outline-none rounded-md px-3 py-2 text-sm"
        />
      </Field>
      <Field label="Domain" required hint="e.g. Procurement, Security, Insurance">
        <input
          value={draft.domain}
          onChange={(e) => setDraft({ ...draft, domain: e.target.value })}
          placeholder="e.g. Procurement"
          className="w-full bg-bg-subtle border border-border focus:border-accent outline-none rounded-md px-3 py-2 text-sm"
        />
      </Field>
      <Field label="Description">
        <textarea
          value={draft.description}
          onChange={(e) => setDraft({ ...draft, description: e.target.value })}
          rows={3}
          placeholder="What outcomes does this process drive?"
          className="w-full bg-bg-subtle border border-border focus:border-accent outline-none rounded-md px-3 py-2 text-sm"
        />
      </Field>
      <div className="rounded-md border border-accent/30 bg-accent/5 px-3 py-2 text-[11px] text-ink-muted">
        Organization: <span className="text-ink">{SAMPLE_ORGANIZATION.name}</span> ·{" "}
        {SAMPLE_ORGANIZATION.industry}
      </div>
    </div>
  );
}

function GoalsStep({
  draft,
  setDraft,
}: {
  draft: Draft;
  setDraft: (d: Draft) => void;
}) {
  return (
    <ListEditor
      items={draft.goals}
      empty="At least one primary goal is required."
      render={(g, remove) => (
        <div className="flex items-start gap-2">
          {g.priority === "primary" ? (
            <Pill tone="violet">
              <Star className="w-3 h-3" /> primary
            </Pill>
          ) : (
            <Pill tone="neutral">secondary</Pill>
          )}
          <div className="flex-1 min-w-0">
            <div className="text-sm text-ink truncate">{g.name}</div>
            {g.description && (
              <div className="text-xs text-ink-dim truncate">{g.description}</div>
            )}
          </div>
          <button onClick={remove} className="text-ink-dim hover:text-signal-danger">
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
      adder={
        <GoalAdder
          onAdd={(g) => setDraft({ ...draft, goals: [...draft.goals, g] })}
        />
      }
      onRemove={(id) =>
        setDraft({ ...draft, goals: draft.goals.filter((x) => x.id !== id) })
      }
    />
  );
}

function GoalAdder({ onAdd }: { onAdd: (g: Goal) => void }) {
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [priority, setPriority] = useState<"primary" | "secondary">("primary");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!name.trim()) return;
        onAdd({
          id: newId("goal"),
          name: name.trim(),
          description: desc.trim() || undefined,
          priority,
        });
        setName("");
        setDesc("");
      }}
      className="space-y-2"
    >
      <div className="flex items-center gap-2">
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value as any)}
          className="bg-bg-subtle border border-border rounded-md px-2 py-2 text-sm"
        >
          <option value="primary">primary</option>
          <option value="secondary">secondary</option>
        </select>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Goal name"
          className="flex-1 bg-bg-subtle border border-border focus:border-accent outline-none rounded-md px-3 py-2 text-sm"
        />
      </div>
      <input
        value={desc}
        onChange={(e) => setDesc(e.target.value)}
        placeholder="Why this goal matters (optional)"
        className="w-full bg-bg-subtle border border-border focus:border-accent outline-none rounded-md px-3 py-2 text-sm"
      />
      <div className="flex justify-end">
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-accent/15 hover:bg-accent/25 border border-accent/30 text-accent-glow text-sm"
        >
          <Plus className="w-3.5 h-3.5" /> Add goal
        </button>
      </div>
    </form>
  );
}

function KPIsStep({
  draft,
  setDraft,
}: {
  draft: Draft;
  setDraft: (d: Draft) => void;
}) {
  const [name, setName] = useState("");
  const [target, setTarget] = useState("");
  return (
    <ListEditor
      items={draft.kpis}
      empty="Add at least one KPI."
      render={(k, remove) => (
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-sm text-ink truncate">{k.name}</div>
            {k.target && (
              <div className="text-xs text-ink-dim truncate">target {k.target}</div>
            )}
          </div>
          <button onClick={remove} className="text-ink-dim hover:text-signal-danger">
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
      adder={
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) return;
            setDraft({
              ...draft,
              kpis: [
                ...draft.kpis,
                {
                  id: newId("kpi"),
                  name: name.trim(),
                  target: target.trim() || undefined,
                },
              ],
            });
            setName("");
            setTarget("");
          }}
          className="flex flex-col sm:flex-row gap-2"
        >
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="KPI name (e.g. Cycle time)"
            className="flex-1 bg-bg-subtle border border-border focus:border-accent outline-none rounded-md px-3 py-2 text-sm"
          />
          <input
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            placeholder="target (e.g. ≤ 14d)"
            className="flex-1 bg-bg-subtle border border-border focus:border-accent outline-none rounded-md px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-accent/15 hover:bg-accent/25 border border-accent/30 text-accent-glow text-sm"
          >
            <Plus className="w-3.5 h-3.5" /> Add
          </button>
        </form>
      }
      onRemove={(id) =>
        setDraft({ ...draft, kpis: draft.kpis.filter((x) => x.id !== id) })
      }
    />
  );
}

function PoliciesStep({
  draft,
  setDraft,
}: {
  draft: Draft;
  setDraft: (d: Draft) => void;
}) {
  const [rule, setRule] = useState("");
  const [severity, setSeverity] = useState<"info" | "warn" | "hard">("hard");
  return (
    <ListEditor
      items={draft.policies}
      empty="Add at least one hard policy."
      render={(p, remove) => (
        <div className="flex items-start gap-2">
          <Pill
            tone={
              p.severity === "hard"
                ? "danger"
                : p.severity === "warn"
                ? "warn"
                : "info"
            }
          >
            {p.severity}
          </Pill>
          <div className="flex-1 text-sm text-ink leading-snug">{p.rule}</div>
          <button onClick={remove} className="text-ink-dim hover:text-signal-danger">
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
      adder={
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!rule.trim()) return;
            setDraft({
              ...draft,
              policies: [
                ...draft.policies,
                { id: newId("pol"), rule: rule.trim(), severity },
              ],
            });
            setRule("");
          }}
          className="flex flex-col sm:flex-row gap-2"
        >
          <select
            value={severity}
            onChange={(e) => setSeverity(e.target.value as any)}
            className="bg-bg-subtle border border-border rounded-md px-2 py-2 text-sm"
          >
            <option value="hard">hard</option>
            <option value="warn">warn</option>
            <option value="info">info</option>
          </select>
          <input
            value={rule}
            onChange={(e) => setRule(e.target.value)}
            placeholder="e.g. PO > €100k requires CFO approval"
            className="flex-1 bg-bg-subtle border border-border focus:border-accent outline-none rounded-md px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-accent/15 hover:bg-accent/25 border border-accent/30 text-accent-glow text-sm"
          >
            <Plus className="w-3.5 h-3.5" /> Add
          </button>
        </form>
      }
      onRemove={(id) =>
        setDraft({
          ...draft,
          policies: draft.policies.filter((x) => x.id !== id),
        })
      }
    />
  );
}

function KnowledgeStep({
  draft,
  setDraft,
}: {
  draft: Draft;
  setDraft: (d: Draft) => void;
}) {
  const [trigger, setTrigger] = useState("");
  const [guidance, setGuidance] = useState("");
  return (
    <ListEditor
      items={draft.knowledge}
      empty="Add at least one knowledge rule."
      render={(k, remove) => (
        <div>
          <div className="flex items-start justify-between gap-2">
            <div className="text-sm text-ink font-medium">{k.trigger}</div>
            <button
              onClick={remove}
              className="text-ink-dim hover:text-signal-danger"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
          <ul className="mt-1 space-y-0.5">
            {k.guidance.map((g, i) => (
              <li
                key={i}
                className="flex items-start gap-2 text-xs text-ink-muted"
              >
                <span className="mt-1.5 w-1 h-1 rounded-full bg-signal-violet shrink-0" />
                <span>{g}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      adder={
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const t = trigger.trim();
            const lines = guidance
              .split("\n")
              .map((s) => s.trim())
              .filter(Boolean);
            if (!t || lines.length === 0) return;
            setDraft({
              ...draft,
              knowledge: [
                ...draft.knowledge,
                { id: newId("kn"), trigger: t, guidance: lines },
              ],
            });
            setTrigger("");
            setGuidance("");
          }}
          className="space-y-2"
        >
          <input
            value={trigger}
            onChange={(e) => setTrigger(e.target.value)}
            placeholder="If situation X..."
            className="w-full bg-bg-subtle border border-border focus:border-accent outline-none rounded-md px-3 py-2 text-sm"
          />
          <textarea
            value={guidance}
            onChange={(e) => setGuidance(e.target.value)}
            rows={3}
            placeholder={"consider Y\nverify Z\nescalate to W"}
            className="w-full bg-bg-subtle border border-border focus:border-accent outline-none rounded-md px-3 py-2 text-sm font-mono"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-accent/15 hover:bg-accent/25 border border-accent/30 text-accent-glow text-sm"
            >
              <Plus className="w-3.5 h-3.5" /> Add knowledge rule
            </button>
          </div>
        </form>
      }
      onRemove={(id) =>
        setDraft({
          ...draft,
          knowledge: draft.knowledge.filter((x) => x.id !== id),
        })
      }
    />
  );
}

function WorkersStep({
  draft,
  setDraft,
}: {
  draft: Draft;
  setDraft: (d: Draft) => void;
}) {
  return (
    <div className="space-y-3">
      <p className="text-xs text-ink-muted leading-snug">
        Connect workers to the goals, policies, and knowledge they should act on.
        Toggle each connection — at least one worker must serve a goal before publishing.
      </p>
      <ul className="space-y-2">
        {draft.workers.map((w) => (
          <li
            key={w.id}
            className="rounded-md border border-border bg-bg-subtle/60 p-2.5"
          >
            <div className="flex items-start justify-between gap-2 mb-2">
              <div className="flex items-center gap-1.5">
                <WorkerTypeIcon type={w.type} />
                <input
                  value={w.name}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      workers: draft.workers.map((x) =>
                        x.id === w.id ? { ...x, name: e.target.value } : x
                      ),
                    })
                  }
                  className="bg-transparent text-sm font-medium outline-none border-b border-transparent focus:border-accent"
                />
                <Pill tone="neutral">{w.type}</Pill>
              </div>
              <button
                onClick={() =>
                  setDraft({
                    ...draft,
                    workers: draft.workers.filter((x) => x.id !== w.id),
                  })
                }
                className="text-ink-dim hover:text-signal-danger"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <ToggleList
                title="Goals"
                tone="info"
                items={draft.goals.map((g) => ({ id: g.id, label: g.name }))}
                checked={w.connectedGoalIds}
                onToggle={(id) => toggleConn(setDraft, draft, w.id, "connectedGoalIds", id)}
              />
              <ToggleList
                title="Policies"
                tone="warn"
                items={draft.policies.map((p) => ({ id: p.id, label: p.rule }))}
                checked={w.connectedPolicyIds}
                onToggle={(id) =>
                  toggleConn(setDraft, draft, w.id, "connectedPolicyIds", id)
                }
              />
              <ToggleList
                title="Knowledge"
                tone="violet"
                items={draft.knowledge.map((k) => ({ id: k.id, label: k.trigger }))}
                checked={w.connectedKnowledgeIds}
                onToggle={(id) =>
                  toggleConn(setDraft, draft, w.id, "connectedKnowledgeIds", id)
                }
              />
            </div>
          </li>
        ))}
        {draft.workers.length === 0 && (
          <li className="text-[12px] italic text-ink-dim px-2 py-3 rounded-md border border-dashed border-border">
            No workers yet. Add one below.
          </li>
        )}
      </ul>
      <WorkerAdder
        onAdd={(w) => setDraft({ ...draft, workers: [...draft.workers, w] })}
      />
    </div>
  );
}

function toggleConn(
  setDraft: (d: Draft) => void,
  draft: Draft,
  workerId: string,
  field:
    | "connectedGoalIds"
    | "connectedPolicyIds"
    | "connectedKnowledgeIds"
    | "connectedKpiIds",
  id: string
) {
  setDraft({
    ...draft,
    workers: draft.workers.map((w) => {
      if (w.id !== workerId) return w;
      const arr = (w[field] as string[]) ?? [];
      const has = arr.includes(id);
      return {
        ...w,
        [field]: has ? arr.filter((x) => x !== id) : [...arr, id],
      };
    }),
  });
}

function ToggleList({
  title,
  tone,
  items,
  checked,
  onToggle,
}: {
  title: string;
  tone: "info" | "warn" | "violet";
  items: { id: string; label: string }[];
  checked: string[];
  onToggle: (id: string) => void;
}) {
  return (
    <div className="rounded border border-border bg-bg-panel/40 p-1.5">
      <div className="text-[9px] uppercase tracking-widest text-ink-dim mb-1">
        {title}{" "}
        <span className="font-mono">
          {checked.length}/{items.length}
        </span>
      </div>
      <ul className="space-y-0.5 max-h-28 overflow-auto pr-1">
        {items.map((it) => {
          const on = checked.includes(it.id);
          return (
            <li key={it.id}>
              <button
                onClick={() => onToggle(it.id)}
                className={clsx(
                  "w-full text-left px-1 py-0.5 rounded text-[10px] flex items-start gap-1 leading-snug",
                  on
                    ? "bg-accent/10 text-ink"
                    : "text-ink-muted hover:bg-bg-hover"
                )}
              >
                <span
                  className={clsx(
                    "mt-0.5 inline-block w-2.5 h-2.5 rounded-sm border shrink-0",
                    on
                      ? "bg-accent border-accent"
                      : "border-border bg-transparent"
                  )}
                />
                <span className="truncate">{it.label}</span>
              </button>
            </li>
          );
        })}
        {items.length === 0 && (
          <li className="text-[10px] text-ink-dim italic">
            (add some in earlier steps)
          </li>
        )}
      </ul>
    </div>
  );
}

function WorkerAdder({ onAdd }: { onAdd: (w: Worker) => void }) {
  const [name, setName] = useState("");
  const [type, setType] = useState<WorkerType>("system");
  return (
    <div className="rounded-md border border-accent/30 bg-accent/5 p-2 space-y-2">
      <div className="flex items-center gap-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Worker name"
          className="flex-1 bg-bg-subtle border border-border focus:border-accent outline-none rounded-md px-3 py-1.5 text-sm"
        />
        <select
          value={type}
          onChange={(e) => setType(e.target.value as WorkerType)}
          className="bg-bg-subtle border border-border rounded-md px-2 py-1.5 text-sm"
        >
          <option value="system">system</option>
          <option value="external">external</option>
          <option value="human-team">human-team</option>
          <option value="hybrid">hybrid</option>
        </select>
        <button
          onClick={() => {
            if (!name.trim()) return;
            onAdd({
              id: newId("wk"),
              name: name.trim(),
              type,
              status: "draft",
              description: "",
              capabilities: [],
              connectedGoalIds: [],
              connectedPolicyIds: [],
              connectedKnowledgeIds: [],
              connectedKpiIds: [],
            });
            setName("");
          }}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-accent/20 hover:bg-accent/30 border border-accent/30 text-accent-glow text-sm"
        >
          <Plus className="w-3.5 h-3.5" /> Add worker
        </button>
      </div>
    </div>
  );
}

function SimulateStep({
  draft,
  validation,
}: {
  draft: Draft;
  validation: Validation;
}) {
  // Simulated case ingestion: what would happen if a case opened?
  const goalsCovered = draft.goals.filter((g) =>
    draft.workers.some((w) => w.connectedGoalIds.includes(g.id))
  );
  const orphanGoals = draft.goals.filter(
    (g) => !draft.workers.some((w) => w.connectedGoalIds.includes(g.id))
  );
  const orphanPolicies = draft.policies.filter(
    (p) => !draft.workers.some((w) => w.connectedPolicyIds.includes(p.id))
  );
  const orphanKnowledge = draft.knowledge.filter(
    (k) => !draft.workers.some((w) => w.connectedKnowledgeIds.includes(k.id))
  );

  const expectedTasks = Math.min(
    24,
    draft.workers.length * 2 +
      draft.policies.filter((p) => p.severity === "hard").length +
      draft.knowledge.length
  );
  const expectedApprovals = draft.policies.filter(
    (p) => p.severity === "hard"
  ).length;
  const readyToRun =
    validation.basics &&
    validation.goals &&
    validation.kpis &&
    validation.policies &&
    validation.knowledge &&
    validation.workers;

  return (
    <div className="space-y-3">
      <p className="text-xs text-ink-muted leading-snug">
        Dry-run preview — if a case opened on this process tomorrow, here is what
        the intelligence layer would do.
      </p>

      <div
        className={clsx(
          "rounded-md border px-3 py-2 flex items-center gap-2",
          readyToRun
            ? "border-signal-ok/30 bg-signal-ok/10"
            : "border-signal-warn/30 bg-signal-warn/10"
        )}
      >
        {readyToRun ? (
          <Check className="w-4 h-4 text-signal-ok" />
        ) : (
          <AlertTriangle className="w-4 h-4 text-signal-warn" />
        )}
        <span className="text-sm">
          {readyToRun ? "Process is ready to run." : "Some checks have not passed yet."}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <Stat label="Goals covered" value={`${goalsCovered.length}/${draft.goals.length}`} />
        <Stat label="Expected tasks" value={String(expectedTasks)} />
        <Stat label="Expected approvals" value={String(expectedApprovals)} />
      </div>

      <Section title="Simulated case ingestion">
        <ul className="space-y-1 text-sm">
          <Li
            done
            text={`Load process context (${draft.goals.length} goals, ${draft.policies.length} policies, ${draft.knowledge.length} knowledge rules).`}
          />
          <Li
            done
            text={`Generate ${expectedTasks} candidate tasks across ${draft.workers.length} workers.`}
          />
          <Li
            done={expectedApprovals > 0}
            text={
              expectedApprovals > 0
                ? `Surface ${expectedApprovals} hard-policy approval gate${
                    expectedApprovals > 1 ? "s" : ""
                  } as pending human actions.`
                : "No hard policies — no automatic approval gates would fire."
            }
          />
          <Li
            done={goalsCovered.length === draft.goals.length}
            warn={goalsCovered.length !== draft.goals.length}
            text={
              goalsCovered.length === draft.goals.length
                ? "Every goal has at least one worker."
                : `Goal coverage incomplete — ${orphanGoals.length} goal${
                    orphanGoals.length > 1 ? "s have" : " has"
                  } no worker.`
            }
          />
          <Li
            done={orphanPolicies.length === 0}
            warn={orphanPolicies.length > 0}
            text={
              orphanPolicies.length === 0
                ? "All policies are bound to at least one worker."
                : `${orphanPolicies.length} polic${
                    orphanPolicies.length > 1 ? "ies are" : "y is"
                  } not bound to any worker — enforcement will rely on the intelligence layer alone.`
            }
          />
          <Li
            done={orphanKnowledge.length === 0}
            warn={orphanKnowledge.length > 0}
            text={
              orphanKnowledge.length === 0
                ? "All knowledge rules are owned by at least one worker."
                : `${orphanKnowledge.length} knowledge rule${
                    orphanKnowledge.length > 1 ? "s are" : " is"
                  } not used by any worker.`
            }
          />
        </ul>
      </Section>

      {orphanGoals.length + orphanPolicies.length + orphanKnowledge.length > 0 && (
        <Section title="Issues to fix (or accept)">
          <ul className="space-y-1 text-xs text-ink-muted">
            {orphanGoals.map((g) => (
              <li key={g.id}>
                — Goal <span className="text-ink">{g.name}</span> has no worker.
              </li>
            ))}
            {orphanPolicies.map((p) => (
              <li key={p.id}>
                — Policy <span className="text-ink">{p.rule}</span> not bound to any worker.
              </li>
            ))}
            {orphanKnowledge.map((k) => (
              <li key={k.id}>
                — Knowledge <span className="text-ink">{k.trigger}</span> unused.
              </li>
            ))}
          </ul>
        </Section>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-border bg-bg-subtle/60 p-2.5">
      <div className="text-[9px] uppercase tracking-widest text-ink-dim">
        {label}
      </div>
      <div className="mt-0.5 text-base font-semibold tracking-tight">
        {value}
      </div>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-md border border-border bg-bg-subtle/40 p-3">
      <div className="text-[10px] uppercase tracking-widest text-ink-dim mb-1.5">
        {title}
      </div>
      {children}
    </div>
  );
}

function Li({
  done,
  warn,
  text,
}: {
  done?: boolean;
  warn?: boolean;
  text: string;
}) {
  return (
    <li className="flex items-start gap-2">
      {done ? (
        <Check className="w-3.5 h-3.5 text-signal-ok mt-0.5 shrink-0" />
      ) : warn ? (
        <AlertTriangle className="w-3.5 h-3.5 text-signal-warn mt-0.5 shrink-0" />
      ) : (
        <span className="w-3.5 h-3.5 mt-0.5 shrink-0" />
      )}
      <span className="text-ink-muted">{text}</span>
    </li>
  );
}

// =================== LIVE PREVIEW ===================

function LivePreview({ draft }: { draft: Draft }) {
  return (
    <div className="rounded-lg border border-border bg-bg-panel/60 p-3 sticky top-3">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[10px] uppercase tracking-widest text-ink-dim">
          Live preview
        </span>
      </div>
      <div className="text-base font-semibold tracking-tight">
        {draft.name || "Untitled process"}
      </div>
      {draft.domain && (
        <div className="text-[11px] text-ink-dim">{draft.domain}</div>
      )}
      <div className="grid grid-cols-5 gap-1.5 mt-3">
        <MiniStat label="goals" value={draft.goals.length} tone="info" />
        <MiniStat label="kpis" value={draft.kpis.length} tone="ok" />
        <MiniStat label="policies" value={draft.policies.length} tone="warn" />
        <MiniStat label="knwl" value={draft.knowledge.length} tone="violet" />
        <MiniStat label="workers" value={draft.workers.length} tone="ok" />
      </div>
      {draft.workers.length > 0 && (
        <div className="mt-3">
          <div className="text-[10px] uppercase tracking-widest text-ink-dim mb-1">
            Workers
          </div>
          <ul className="space-y-1">
            {draft.workers.map((w) => (
              <li
                key={w.id}
                className="flex items-center gap-1.5 text-xs"
              >
                <WorkerTypeIcon type={w.type} />
                <span className="text-ink truncate">{w.name}</span>
                <span className="ml-auto text-[10px] text-ink-dim font-mono">
                  {w.connectedGoalIds.length +
                    w.connectedPolicyIds.length +
                    w.connectedKnowledgeIds.length}
                  ↑
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function MiniStat({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "info" | "ok" | "warn" | "violet";
}) {
  const map = {
    info: "border-signal-info/30 text-signal-info",
    ok: "border-signal-ok/30 text-signal-ok",
    warn: "border-signal-warn/30 text-signal-warn",
    violet: "border-signal-violet/30 text-signal-violet",
  };
  return (
    <div className={clsx("rounded border bg-bg-subtle/60 px-1.5 py-1 text-center", map[tone])}>
      <div className="text-[8px] uppercase tracking-widest opacity-70">
        {label}
      </div>
      <div className="text-sm font-mono">{value}</div>
    </div>
  );
}

function WorkerTypeIcon({ type }: { type: WorkerType }) {
  if (type === "system") return <Cpu className="w-3 h-3 text-signal-info" />;
  if (type === "external")
    return <ExternalLink className="w-3 h-3 text-signal-violet" />;
  if (type === "human-team") return <Users className="w-3 h-3 text-signal-warn" />;
  return <Boxes className="w-3 h-3 text-signal-ok" />;
}

// =================== HELPERS ===================

interface Validation {
  basics: boolean;
  goals: boolean;
  kpis: boolean;
  policies: boolean;
  knowledge: boolean;
  workers: boolean;
}

function validate(draft: Draft): Validation {
  return {
    basics: draft.name.trim().length > 0 && draft.domain.trim().length > 0,
    goals: draft.goals.some((g) => g.priority === "primary"),
    kpis: draft.kpis.length > 0,
    policies: draft.policies.some((p) => p.severity === "hard"),
    knowledge: draft.knowledge.length > 0,
    workers:
      draft.workers.length > 0 &&
      draft.workers.some((w) => w.connectedGoalIds.length > 0),
  };
}

function stepValid(id: StepId, v: Validation) {
  if (id === "basics") return v.basics;
  if (id === "goals") return v.goals;
  if (id === "kpis") return v.kpis;
  if (id === "policies") return v.policies;
  if (id === "knowledge") return v.knowledge;
  if (id === "workers") return v.workers;
  return v.basics && v.goals && v.kpis && v.policies && v.knowledge && v.workers;
}

function computeCompleteness(draft: Draft, v: Validation) {
  const checks = [
    { label: "Name + domain set", passed: v.basics },
    { label: "≥ 1 primary goal", passed: v.goals },
    { label: "≥ 1 KPI", passed: v.kpis },
    { label: "≥ 1 hard policy", passed: v.policies },
    { label: "≥ 1 knowledge rule", passed: v.knowledge },
    { label: "≥ 1 worker serving a goal", passed: v.workers },
  ];
  const passed = checks.filter((c) => c.passed).length;
  return {
    percent: Math.round((passed / checks.length) * 100),
    checks,
  };
}

function ListEditor<T extends { id: string }>({
  items,
  empty,
  render,
  adder,
  onRemove,
}: {
  items: T[];
  empty: string;
  render: (it: T, remove: () => void) => React.ReactNode;
  adder: React.ReactNode;
  onRemove: (id: string) => void;
}) {
  return (
    <div className="space-y-3">
      <ul className="space-y-2">
        {items.map((it) => (
          <li
            key={it.id}
            className="rounded-md border border-border bg-bg-subtle/60 p-2"
          >
            {render(it, () => onRemove(it.id))}
          </li>
        ))}
        {items.length === 0 && (
          <li className="text-[12px] italic text-ink-dim px-2 py-3 rounded-md border border-dashed border-border">
            {empty}
          </li>
        )}
      </ul>
      {adder}
    </div>
  );
}

function Field({
  label,
  required,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="text-[10px] uppercase tracking-widest text-ink-dim flex items-center gap-1.5">
        {label}
        {required && (
          <span className="text-[9px] text-signal-warn">required</span>
        )}
      </label>
      <div className="mt-1">{children}</div>
      {hint && <div className="text-[11px] text-ink-dim mt-1">{hint}</div>}
    </div>
  );
}
