"use client";

import { useMemo, useState } from "react";
import {
  Target,
  Gauge,
  ShieldCheck,
  BookOpen,
  Cog,
  Plus,
  Trash2,
  Star,
  Cpu,
  ExternalLink,
  Users,
  Boxes,
  Pause,
  Play,
  Pencil,
} from "lucide-react";
import clsx from "clsx";
import { useStore } from "@/lib/store";
import type {
  ConnectionKind,
  Goal,
  KnowledgeRule,
  KPI,
  Policy,
  Process,
  StudioEntityKind,
  Worker,
  WorkerType,
} from "@/lib/types";
import Pill from "./Pill";
import ConnectionMap from "./ConnectionMap";

const newId = (prefix: string) =>
  `${prefix}-${Math.random().toString(36).slice(2, 8)}`;

type Selection = { kind: StudioEntityKind; id: string } | null;

export default function ProcessStudio({ process }: { process: Process }) {
  const [selection, setSelection] = useState<Selection>({
    kind: "worker",
    id: process.workers[0]?.id ?? "",
  });

  // Counts of inbound connections per non-worker entity
  const inbound = useMemo(() => {
    const m = new Map<string, number>();
    for (const w of process.workers) {
      for (const id of w.connectedGoalIds) m.set(id, (m.get(id) ?? 0) + 1);
      for (const id of w.connectedPolicyIds) m.set(id, (m.get(id) ?? 0) + 1);
      for (const id of w.connectedKnowledgeIds)
        m.set(id, (m.get(id) ?? 0) + 1);
      for (const id of w.connectedKpiIds) m.set(id, (m.get(id) ?? 0) + 1);
    }
    return m;
  }, [process]);

  function isSelected(kind: StudioEntityKind, id: string) {
    return selection?.kind === kind && selection.id === id;
  }

  function isHighlightedFromSelection(kind: StudioEntityKind, id: string) {
    if (!selection) return false;
    if (selection.kind === "worker") {
      const w = process.workers.find((x) => x.id === selection.id);
      if (!w) return false;
      if (kind === "goal") return w.connectedGoalIds.includes(id);
      if (kind === "policy") return w.connectedPolicyIds.includes(id);
      if (kind === "knowledge") return w.connectedKnowledgeIds.includes(id);
      if (kind === "kpi") return w.connectedKpiIds.includes(id);
      return false;
    }
    // entity selected — highlight workers connected to it
    if (kind === "worker") {
      const w = process.workers.find((x) => x.id === id);
      if (!w) return false;
      if (selection.kind === "goal")
        return w.connectedGoalIds.includes(selection.id);
      if (selection.kind === "policy")
        return w.connectedPolicyIds.includes(selection.id);
      if (selection.kind === "knowledge")
        return w.connectedKnowledgeIds.includes(selection.id);
      if (selection.kind === "kpi")
        return w.connectedKpiIds.includes(selection.id);
    }
    return false;
  }

  const sel = selection
    ? selection.kind === "worker"
      ? process.workers.find((w) => w.id === selection.id)
      : selection.kind === "goal"
      ? process.goals.find((g) => g.id === selection.id)
      : selection.kind === "policy"
      ? process.policies.find((p) => p.id === selection.id)
      : selection.kind === "knowledge"
      ? process.knowledge.find((k) => k.id === selection.id)
      : process.kpis.find((k) => k.id === selection.id)
    : null;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-12 gap-3">
        {/* 5-column entity board */}
        <Column
          icon={<Target className="w-4 h-4 text-signal-info" />}
          title="Goals"
          eyebrow="why"
          colSpan={2}
          items={process.goals}
          renderItem={(g) => (
            <EntityRow
              key={g.id}
              label={g.name}
              meta={g.priority === "primary" ? "primary" : "secondary"}
              metaTone={g.priority === "primary" ? "violet" : "neutral"}
              count={inbound.get(g.id) ?? 0}
              selected={isSelected("goal", g.id)}
              highlighted={isHighlightedFromSelection("goal", g.id)}
              onClick={() =>
                setSelection(
                  isSelected("goal", g.id) ? null : { kind: "goal", id: g.id }
                )
              }
            />
          )}
        />

        <Column
          icon={<Gauge className="w-4 h-4 text-signal-ok" />}
          title="KPIs"
          eyebrow="success"
          colSpan={2}
          items={process.kpis}
          renderItem={(k) => (
            <EntityRow
              key={k.id}
              label={k.name}
              meta={k.target}
              count={inbound.get(k.id) ?? 0}
              selected={isSelected("kpi", k.id)}
              highlighted={isHighlightedFromSelection("kpi", k.id)}
              onClick={() =>
                setSelection(
                  isSelected("kpi", k.id) ? null : { kind: "kpi", id: k.id }
                )
              }
            />
          )}
        />

        <Column
          icon={<ShieldCheck className="w-4 h-4 text-signal-warn" />}
          title="Policies"
          eyebrow="constraints"
          colSpan={3}
          items={process.policies}
          renderItem={(p) => (
            <EntityRow
              key={p.id}
              label={p.rule}
              meta={p.severity}
              metaTone={
                p.severity === "hard"
                  ? "danger"
                  : p.severity === "warn"
                  ? "warn"
                  : "info"
              }
              count={inbound.get(p.id) ?? 0}
              selected={isSelected("policy", p.id)}
              highlighted={isHighlightedFromSelection("policy", p.id)}
              onClick={() =>
                setSelection(
                  isSelected("policy", p.id)
                    ? null
                    : { kind: "policy", id: p.id }
                )
              }
            />
          )}
        />

        <Column
          icon={<BookOpen className="w-4 h-4 text-signal-violet" />}
          title="Knowledge"
          eyebrow="guidance"
          colSpan={2}
          items={process.knowledge}
          renderItem={(k) => (
            <EntityRow
              key={k.id}
              label={k.trigger}
              meta={`${k.guidance.length} steps`}
              count={inbound.get(k.id) ?? 0}
              selected={isSelected("knowledge", k.id)}
              highlighted={isHighlightedFromSelection("knowledge", k.id)}
              onClick={() =>
                setSelection(
                  isSelected("knowledge", k.id)
                    ? null
                    : { kind: "knowledge", id: k.id }
                )
              }
            />
          )}
        />

        <WorkersColumn
          process={process}
          colSpan={3}
          isSelected={(id) => isSelected("worker", id)}
          isHighlighted={(id) => isHighlightedFromSelection("worker", id)}
          onSelect={(id) =>
            setSelection(
              isSelected("worker", id) ? null : { kind: "worker", id }
            )
          }
        />
      </div>

      {/* Selected entity editor */}
      {selection && sel && (
        <SelectedEditor
          process={process}
          selection={selection}
          entity={sel}
          onClose={() => setSelection(null)}
        />
      )}

      {/* Connection map at the bottom */}
      <ConnectionMap
        process={process}
        selected={
          selection && selection.kind !== "kpi"
            ? { kind: selection.kind, id: selection.id }
            : null
        }
        onSelect={(s) => setSelection(s)}
      />
    </div>
  );
}

// ---------- generic column ----------

function Column<T extends { id: string }>({
  icon,
  title,
  eyebrow,
  colSpan,
  items,
  renderItem,
}: {
  icon: React.ReactNode;
  title: string;
  eyebrow: string;
  colSpan: number;
  items: T[];
  renderItem: (it: T) => React.ReactNode;
}) {
  return (
    <section
      className={clsx("rounded-lg border border-border bg-bg-panel/60", colSpanClass(colSpan))}
    >
      <header className="flex items-center justify-between px-3 py-2 border-b border-border">
        <div className="flex items-center gap-2">
          {icon}
          <div>
            <div className="text-xs font-semibold tracking-tight">{title}</div>
            <div className="text-[10px] uppercase tracking-widest text-ink-dim">
              {eyebrow}
            </div>
          </div>
        </div>
        <span className="text-[11px] font-mono text-ink-dim">
          {items.length}
        </span>
      </header>
      <ul className="p-2 space-y-1">
        {items.map(renderItem)}
        {items.length === 0 && (
          <li className="text-[11px] italic text-ink-dim px-1.5 py-2">
            None yet.
          </li>
        )}
      </ul>
    </section>
  );
}

function colSpanClass(n: number) {
  // Tailwind purges dynamic strings — use a static lookup.
  const map: Record<number, string> = {
    1: "col-span-12 md:col-span-1",
    2: "col-span-12 md:col-span-2",
    3: "col-span-12 md:col-span-3",
    4: "col-span-12 md:col-span-4",
    5: "col-span-12 md:col-span-5",
    6: "col-span-12 md:col-span-6",
    7: "col-span-12 md:col-span-7",
    8: "col-span-12 md:col-span-8",
    9: "col-span-12 md:col-span-9",
    10: "col-span-12 md:col-span-10",
    11: "col-span-12 md:col-span-11",
    12: "col-span-12",
  };
  return map[n] ?? "col-span-12";
}

// ---------- entity row ----------

function EntityRow({
  label,
  meta,
  metaTone = "neutral",
  count,
  selected,
  highlighted,
  onClick,
}: {
  label: string;
  meta?: string;
  metaTone?: "neutral" | "ok" | "warn" | "danger" | "info" | "violet";
  count: number;
  selected: boolean;
  highlighted: boolean;
  onClick: () => void;
}) {
  return (
    <li>
      <button
        onClick={onClick}
        className={clsx(
          "w-full text-left rounded-md px-2 py-1.5 border transition-colors",
          selected
            ? "border-accent/60 bg-accent/15"
            : highlighted
            ? "border-accent/30 bg-accent/5"
            : "border-border bg-bg-subtle/40 hover:border-accent/30"
        )}
      >
        <div className="flex items-start justify-between gap-2">
          <span className="text-xs text-ink leading-snug">{label}</span>
          {count > 0 && (
            <span className="shrink-0 text-[9px] font-mono text-ink-dim">
              {count}↓
            </span>
          )}
        </div>
        {meta && (
          <div className="mt-1">
            <Pill tone={metaTone} className="text-[9px]">
              {meta}
            </Pill>
          </div>
        )}
      </button>
    </li>
  );
}

// ---------- workers column (richer cards) ----------

function WorkersColumn({
  process,
  colSpan,
  isSelected,
  isHighlighted,
  onSelect,
}: {
  process: Process;
  colSpan: number;
  isSelected: (id: string) => boolean;
  isHighlighted: (id: string) => boolean;
  onSelect: (id: string) => void;
}) {
  const [adding, setAdding] = useState(false);
  const addWorker = useStore((s) => s.addWorker);

  return (
    <section
      className={clsx("rounded-lg border border-border bg-bg-panel/60", colSpanClass(colSpan))}
    >
      <header className="flex items-center justify-between px-3 py-2 border-b border-border">
        <div className="flex items-center gap-2">
          <Cog className="w-4 h-4 text-signal-ok" />
          <div>
            <div className="text-xs font-semibold tracking-tight">Workers</div>
            <div className="text-[10px] uppercase tracking-widest text-ink-dim">
              who acts
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono text-ink-dim">
            {process.workers.length}
          </span>
          <button
            onClick={() => setAdding((a) => !a)}
            className="inline-flex items-center gap-0.5 text-[11px] px-1.5 py-0.5 rounded-md border border-accent/30 bg-accent/10 text-accent-glow"
          >
            <Plus className="w-3 h-3" />
            new
          </button>
        </div>
      </header>
      <ul className="p-2 space-y-1.5">
        {process.workers.map((w) => (
          <WorkerRow
            key={w.id}
            worker={w}
            selected={isSelected(w.id)}
            highlighted={isHighlighted(w.id)}
            onClick={() => onSelect(w.id)}
          />
        ))}
        {process.workers.length === 0 && (
          <li className="text-[11px] italic text-ink-dim px-1.5 py-2">
            No workers connected yet.
          </li>
        )}
        {adding && (
          <NewWorkerForm
            onAdd={(w) => {
              addWorker(process.id, w);
              setAdding(false);
            }}
            onCancel={() => setAdding(false)}
          />
        )}
      </ul>
    </section>
  );
}

function WorkerRow({
  worker,
  selected,
  highlighted,
  onClick,
}: {
  worker: Worker;
  selected: boolean;
  highlighted: boolean;
  onClick: () => void;
}) {
  const totalConnections =
    worker.connectedGoalIds.length +
    worker.connectedPolicyIds.length +
    worker.connectedKnowledgeIds.length +
    worker.connectedKpiIds.length;
  return (
    <li>
      <button
        onClick={onClick}
        className={clsx(
          "w-full text-left rounded-md px-2 py-2 border transition-colors",
          selected
            ? "border-accent/60 bg-accent/15"
            : highlighted
            ? "border-accent/30 bg-accent/5"
            : "border-border bg-bg-subtle/40 hover:border-accent/30"
        )}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <WorkerTypeIcon type={worker.type} />
              <span className="text-xs text-ink truncate font-medium">
                {worker.name}
              </span>
            </div>
            <div className="text-[10px] text-ink-dim mt-0.5">
              {worker.type}
              {worker.status !== "active" && ` · ${worker.status}`}
            </div>
            <div className="flex items-center gap-1.5 mt-1">
              <ConnDot color="#5b8dff" n={worker.connectedGoalIds.length} />
              <ConnDot color="#d29922" n={worker.connectedPolicyIds.length} />
              <ConnDot color="#a371f7" n={worker.connectedKnowledgeIds.length} />
              <ConnDot color="#3fb950" n={worker.connectedKpiIds.length} />
            </div>
          </div>
          <span className="text-[10px] font-mono text-ink-dim shrink-0">
            {totalConnections}↑
          </span>
        </div>
      </button>
    </li>
  );
}

function ConnDot({ color, n }: { color: string; n: number }) {
  if (n === 0)
    return (
      <span
        className="inline-flex items-center justify-center w-4 h-4 rounded text-[9px] text-ink-dim border border-border"
      >
        0
      </span>
    );
  return (
    <span
      className="inline-flex items-center justify-center w-4 h-4 rounded text-[9px] text-white"
      style={{ background: color }}
    >
      {n}
    </span>
  );
}

function WorkerTypeIcon({ type }: { type: WorkerType }) {
  if (type === "system") return <Cpu className="w-3 h-3 text-signal-info" />;
  if (type === "external")
    return <ExternalLink className="w-3 h-3 text-signal-violet" />;
  if (type === "human-team") return <Users className="w-3 h-3 text-signal-warn" />;
  return <Boxes className="w-3 h-3 text-signal-ok" />;
}

function NewWorkerForm({
  onAdd,
  onCancel,
}: {
  onAdd: (w: Worker) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState("");
  const [type, setType] = useState<WorkerType>("system");
  return (
    <li className="rounded-md border border-accent/30 bg-accent/5 p-2 space-y-2">
      <input
        autoFocus
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Worker name"
        className="w-full bg-bg-subtle border border-border focus:border-accent outline-none rounded px-2 py-1 text-xs"
      />
      <div className="flex items-center gap-1">
        {(["system", "external", "human-team", "hybrid"] as WorkerType[]).map(
          (t) => (
            <button
              key={t}
              onClick={() => setType(t)}
              className={clsx(
                "text-[10px] px-1.5 py-0.5 rounded border",
                type === t
                  ? "border-accent/50 bg-accent/15 text-accent-glow"
                  : "border-border text-ink-muted"
              )}
            >
              {t}
            </button>
          )
        )}
      </div>
      <div className="flex justify-end gap-1.5">
        <button
          onClick={onCancel}
          className="text-[10px] px-2 py-0.5 rounded border border-border text-ink-muted hover:text-ink"
        >
          cancel
        </button>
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
          }}
          className="text-[10px] px-2 py-0.5 rounded border border-accent/30 bg-accent/15 text-accent-glow"
        >
          add
        </button>
      </div>
    </li>
  );
}

// ---------- selected entity editor ----------

function SelectedEditor({
  process,
  selection,
  entity,
  onClose,
}: {
  process: Process;
  selection: { kind: StudioEntityKind; id: string };
  entity:
    | Goal
    | KPI
    | Policy
    | KnowledgeRule
    | Worker;
  onClose: () => void;
}) {
  if (selection.kind === "worker") {
    return (
      <WorkerEditor
        process={process}
        worker={entity as Worker}
        onClose={onClose}
      />
    );
  }
  return (
    <EntityInspector
      process={process}
      kind={selection.kind}
      entity={entity as Goal | KPI | Policy | KnowledgeRule}
      onClose={onClose}
    />
  );
}

// ---- worker editor: toggle connections ----

function WorkerEditor({
  process,
  worker,
  onClose,
}: {
  process: Process;
  worker: Worker;
  onClose: () => void;
}) {
  const toggle = useStore((s) => s.toggleWorkerConnection);
  const update = useStore((s) => s.updateWorker);
  const remove = useStore((s) => s.removeWorker);

  const [name, setName] = useState(worker.name);
  const [description, setDescription] = useState(worker.description);
  const [capsRaw, setCapsRaw] = useState(worker.capabilities.join(", "));

  function commitMeta() {
    const next: Worker = {
      ...worker,
      name: name.trim() || worker.name,
      description: description.trim(),
      capabilities: capsRaw
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    };
    update(process.id, next);
  }

  function setStatus(status: Worker["status"]) {
    update(process.id, { ...worker, status });
  }

  return (
    <section className="rounded-lg border border-accent/30 bg-bg-panel/80 p-4">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-1">
            <WorkerTypeIcon type={worker.type} />
            <span className="text-[10px] uppercase tracking-widest text-ink-dim">
              Worker · {worker.type}
            </span>
            <Pill
              tone={
                worker.status === "active"
                  ? "ok"
                  : worker.status === "paused"
                  ? "warn"
                  : "neutral"
              }
            >
              {worker.status}
            </Pill>
          </div>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={commitMeta}
            className="bg-transparent text-base font-semibold tracking-tight outline-none border-b border-transparent focus:border-accent w-full"
          />
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {worker.status === "active" ? (
            <button
              onClick={() => setStatus("paused")}
              className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded border border-signal-warn/30 bg-signal-warn/10 text-signal-warn"
            >
              <Pause className="w-3 h-3" />
              Pause
            </button>
          ) : (
            <button
              onClick={() => setStatus("active")}
              className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded border border-signal-ok/30 bg-signal-ok/10 text-signal-ok"
            >
              <Play className="w-3 h-3" />
              Activate
            </button>
          )}
          <button
            onClick={() => {
              remove(process.id, worker.id);
              onClose();
            }}
            className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded border border-signal-danger/30 text-signal-danger hover:bg-signal-danger/10"
          >
            <Trash2 className="w-3 h-3" />
            Remove
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
        <div className="md:col-span-2">
          <label className="text-[10px] uppercase tracking-widest text-ink-dim">
            Description
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            onBlur={commitMeta}
            rows={2}
            className="mt-1 w-full bg-bg-subtle border border-border focus:border-accent outline-none rounded-md px-2.5 py-1.5 text-sm"
          />
        </div>
        <div>
          <label className="text-[10px] uppercase tracking-widest text-ink-dim">
            Capabilities (comma-sep)
          </label>
          <input
            value={capsRaw}
            onChange={(e) => setCapsRaw(e.target.value)}
            onBlur={commitMeta}
            className="mt-1 w-full bg-bg-subtle border border-border focus:border-accent outline-none rounded-md px-2.5 py-1.5 text-sm font-mono"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <ConnectionGroup
          title="Serves goals"
          tone="info"
          items={process.goals.map((g) => ({
            id: g.id,
            label: g.name,
            meta: g.priority,
          }))}
          checked={worker.connectedGoalIds}
          onToggle={(id) =>
            toggle(process.id, worker.id, "goal", id)
          }
        />
        <ConnectionGroup
          title="Bound by policies"
          tone="warn"
          items={process.policies.map((p) => ({
            id: p.id,
            label: p.rule,
            meta: p.severity,
          }))}
          checked={worker.connectedPolicyIds}
          onToggle={(id) =>
            toggle(process.id, worker.id, "policy", id)
          }
        />
        <ConnectionGroup
          title="Uses knowledge"
          tone="violet"
          items={process.knowledge.map((k) => ({
            id: k.id,
            label: k.trigger,
          }))}
          checked={worker.connectedKnowledgeIds}
          onToggle={(id) =>
            toggle(process.id, worker.id, "knowledge", id)
          }
        />
        <ConnectionGroup
          title="Measured by KPIs"
          tone="ok"
          items={process.kpis.map((k) => ({
            id: k.id,
            label: k.name,
            meta: k.target,
          }))}
          checked={worker.connectedKpiIds}
          onToggle={(id) => toggle(process.id, worker.id, "kpi", id)}
        />
      </div>
    </section>
  );
}

function ConnectionGroup({
  title,
  tone,
  items,
  checked,
  onToggle,
}: {
  title: string;
  tone: "info" | "warn" | "violet" | "ok";
  items: { id: string; label: string; meta?: string }[];
  checked: string[];
  onToggle: (id: string) => void;
}) {
  return (
    <div className="rounded-md border border-border bg-bg-subtle/60 p-2">
      <div className="text-[10px] uppercase tracking-widest text-ink-dim mb-1.5">
        {title}{" "}
        <span className="text-ink-muted font-mono">
          {checked.length}/{items.length}
        </span>
      </div>
      <ul className="space-y-1 max-h-44 overflow-auto pr-1">
        {items.map((it) => {
          const on = checked.includes(it.id);
          return (
            <li key={it.id}>
              <button
                onClick={() => onToggle(it.id)}
                className={clsx(
                  "w-full text-left rounded px-1.5 py-1 border text-[11px] transition-colors flex items-start gap-1.5",
                  on
                    ? "border-accent/40 bg-accent/10"
                    : "border-border bg-bg-subtle hover:border-accent/30"
                )}
              >
                <span
                  className={clsx(
                    "shrink-0 inline-block w-3 h-3 rounded-sm border mt-0.5",
                    on
                      ? "bg-accent border-accent"
                      : "border-border bg-transparent"
                  )}
                />
                <span className="flex-1 min-w-0">
                  <span className="block text-ink truncate">{it.label}</span>
                  {it.meta && (
                    <span className="text-ink-dim">{it.meta}</span>
                  )}
                </span>
              </button>
            </li>
          );
        })}
        {items.length === 0 && (
          <li className="text-[10px] text-ink-dim italic">none</li>
        )}
      </ul>
    </div>
  );
}

// ---- entity inspector: shows which workers connect to it ----

function EntityInspector({
  process,
  kind,
  entity,
  onClose,
}: {
  process: Process;
  kind: StudioEntityKind;
  entity: Goal | KPI | Policy | KnowledgeRule;
  onClose: () => void;
}) {
  const toggle = useStore((s) => s.toggleWorkerConnection);

  const connKind: ConnectionKind =
    kind === "goal"
      ? "goal"
      : kind === "policy"
      ? "policy"
      : kind === "knowledge"
      ? "knowledge"
      : "kpi";

  const connectedWorkers = process.workers.filter((w) => {
    if (connKind === "goal") return w.connectedGoalIds.includes(entity.id);
    if (connKind === "policy") return w.connectedPolicyIds.includes(entity.id);
    if (connKind === "knowledge") return w.connectedKnowledgeIds.includes(entity.id);
    return w.connectedKpiIds.includes(entity.id);
  });

  const label =
    kind === "goal"
      ? (entity as Goal).name
      : kind === "policy"
      ? (entity as Policy).rule
      : kind === "knowledge"
      ? (entity as KnowledgeRule).trigger
      : (entity as KPI).name;

  return (
    <section className="rounded-lg border border-accent/30 bg-bg-panel/80 p-4">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <KindIcon kind={kind} />
            <span className="text-[10px] uppercase tracking-widest text-ink-dim">
              {kind}
            </span>
            {kind === "goal" && (entity as Goal).priority && (
              <Pill
                tone={
                  (entity as Goal).priority === "primary" ? "violet" : "neutral"
                }
              >
                <Star className="w-3 h-3" />
                {(entity as Goal).priority}
              </Pill>
            )}
            {kind === "policy" && (
              <Pill
                tone={
                  (entity as Policy).severity === "hard"
                    ? "danger"
                    : (entity as Policy).severity === "warn"
                    ? "warn"
                    : "info"
                }
              >
                {(entity as Policy).severity}
              </Pill>
            )}
            {kind === "kpi" && (entity as KPI).target && (
              <Pill tone="ok">target {(entity as KPI).target}</Pill>
            )}
          </div>
          <div className="text-base font-semibold tracking-tight leading-snug">
            {label}
          </div>
          {kind === "goal" && (entity as Goal).description && (
            <p className="text-sm text-ink-muted mt-1">
              {(entity as Goal).description}
            </p>
          )}
          {kind === "knowledge" && (
            <ul className="mt-2 space-y-1">
              {(entity as KnowledgeRule).guidance.map((g, i) => (
                <li key={i} className="text-sm text-ink-muted flex gap-2">
                  <span className="mt-1.5 w-1 h-1 rounded-full bg-signal-violet shrink-0" />
                  <span>{g}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <button
          onClick={onClose}
          className="text-xs text-ink-muted hover:text-ink"
        >
          close
        </button>
      </div>

      <div className="rounded-md border border-border bg-bg-subtle/60 p-2">
        <div className="text-[10px] uppercase tracking-widest text-ink-dim mb-1.5">
          Connected workers · {connectedWorkers.length}/{process.workers.length}
        </div>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1">
          {process.workers.map((w) => {
            const on =
              connKind === "goal"
                ? w.connectedGoalIds.includes(entity.id)
                : connKind === "policy"
                ? w.connectedPolicyIds.includes(entity.id)
                : connKind === "knowledge"
                ? w.connectedKnowledgeIds.includes(entity.id)
                : w.connectedKpiIds.includes(entity.id);
            return (
              <li key={w.id}>
                <button
                  onClick={() => toggle(process.id, w.id, connKind, entity.id)}
                  className={clsx(
                    "w-full text-left rounded px-1.5 py-1 border text-[11px] flex items-center gap-2 transition-colors",
                    on
                      ? "border-accent/40 bg-accent/10"
                      : "border-border bg-bg-subtle hover:border-accent/30"
                  )}
                >
                  <span
                    className={clsx(
                      "shrink-0 inline-block w-3 h-3 rounded-sm border",
                      on
                        ? "bg-accent border-accent"
                        : "border-border bg-transparent"
                    )}
                  />
                  <WorkerTypeIcon type={w.type} />
                  <span className="text-ink truncate">{w.name}</span>
                  <span className="ml-auto text-[10px] text-ink-dim">
                    {w.type}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

function KindIcon({ kind }: { kind: StudioEntityKind }) {
  if (kind === "goal") return <Target className="w-3.5 h-3.5 text-signal-info" />;
  if (kind === "policy") return <ShieldCheck className="w-3.5 h-3.5 text-signal-warn" />;
  if (kind === "knowledge") return <BookOpen className="w-3.5 h-3.5 text-signal-violet" />;
  if (kind === "kpi") return <Gauge className="w-3.5 h-3.5 text-signal-ok" />;
  return <Cog className="w-3.5 h-3.5 text-signal-ok" />;
}
