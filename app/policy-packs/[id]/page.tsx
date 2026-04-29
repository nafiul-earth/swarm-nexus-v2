"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import {
  ArrowLeft,
  ShieldCheck,
  Pencil,
  Check,
  X,
  Plus,
  Target,
  Network,
  Cog,
  Trash2,
  BadgeCheck,
} from "lucide-react";
import clsx from "clsx";
import { useStore } from "@/lib/store";
import type { PackPolicyAssignment, Policy, Process } from "@/lib/types";
import PageHeader from "@/components/PageHeader";
import Pill from "@/components/Pill";
import { SAMPLE_ORGANIZATION } from "@/lib/mockData";

// =============================================================
// /policy-packs/[id]
// New page: edit each policy in a pack and assign it to specific
// processes, goals, and workers. Does not modify any existing screen.
// =============================================================

export default function PackDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id as string;

  const pack = useStore((s) => s.policyPacks.find((p) => p.id === id));
  const processes = useStore((s) => s.processes);
  const assignments = useStore((s) => s.packAssignments);
  const attach = useStore((s) => s.attachPackToProcess);
  const detach = useStore((s) => s.detachPackFromProcess);

  if (!pack) {
    if (typeof window !== "undefined") notFound();
    return null;
  }

  const policies = pack.policies ?? [];

  return (
    <>
      <PageHeader
        eyebrow={`${SAMPLE_ORGANIZATION.name} · ${pack.domain}`}
        title={pack.name}
        subtitle={`${pack.regulator} · edit policies, assign to processes, goals, or workers.`}
        right={
          <div className="flex items-center gap-2">
            <Link
              href="/policy-packs"
              className="inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-md border border-border text-ink-muted hover:text-ink hover:border-accent/40"
            >
              <ArrowLeft className="w-3 h-3" />
              All packs
            </Link>
          </div>
        }
      />
      <div className="p-6 max-w-[1200px] space-y-5">
        {/* Pack-level: which processes is the whole pack attached to? */}
        <section className="rounded-lg border border-border bg-bg-panel/60 p-4">
          <div className="flex items-baseline justify-between gap-3 mb-2">
            <div>
              <div className="text-[10px] uppercase tracking-widest text-ink-dim">
                Pack-level attachment
              </div>
              <div className="text-sm font-semibold tracking-tight">
                Apply this entire pack to a process
              </div>
              <div className="text-[11px] text-ink-dim leading-snug mt-0.5">
                Attaches every policy below to the chosen process. You can
                fine-tune per-policy assignment afterwards.
              </div>
            </div>
            <Pill tone="warn">
              <ShieldCheck className="w-3 h-3" />
              {policies.length} polic{policies.length === 1 ? "y" : "ies"}
            </Pill>
          </div>
          <ul className="flex flex-wrap gap-1.5 mt-2">
            {processes.map((p) => {
              const on = pack.attachedToProcessIds.includes(p.id);
              return (
                <li key={p.id}>
                  <button
                    onClick={() =>
                      on ? detach(pack.id, p.id) : attach(pack.id, p.id)
                    }
                    className={clsx(
                      "inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-md border transition-colors",
                      on
                        ? "border-signal-ok/40 bg-signal-ok/10 text-signal-ok"
                        : "border-border bg-bg-subtle text-ink-muted hover:border-accent/30"
                    )}
                  >
                    {on ? (
                      <BadgeCheck className="w-3 h-3" />
                    ) : (
                      <Plus className="w-3 h-3" />
                    )}
                    <span>{p.name}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Per-policy editor */}
        <section className="space-y-3">
          <div className="flex items-baseline justify-between">
            <div>
              <div className="text-[10px] uppercase tracking-widest text-ink-dim">
                Policies in pack
              </div>
              <div className="text-base font-semibold tracking-tight">
                Edit · assign · enforce
              </div>
            </div>
            <span className="text-[11px] font-mono text-ink-dim">
              {policies.length} polic{policies.length === 1 ? "y" : "ies"}
            </span>
          </div>
          <ul className="space-y-3">
            {policies.map((po, i) => (
              <li key={po.id}>
                <PolicyEditor
                  index={i}
                  packId={pack.id}
                  policy={po}
                  assignment={assignments[po.id]}
                  processes={processes}
                />
              </li>
            ))}
            {policies.length === 0 && (
              <li className="rounded-md border border-dashed border-border bg-bg-subtle/40 px-3 py-3 text-xs text-ink-dim italic">
                No editable policies in this pack yet.
              </li>
            )}
          </ul>
        </section>
      </div>
    </>
  );
}

// =================== policy editor ===================

function PolicyEditor({
  index,
  packId,
  policy,
  assignment,
  processes,
}: {
  index: number;
  packId: string;
  policy: Policy;
  assignment: PackPolicyAssignment | undefined;
  processes: Process[];
}) {
  const update = useStore((s) => s.updatePackPolicy);
  const toggle = useStore((s) => s.togglePackPolicyAssignment);

  const [editing, setEditing] = useState(false);
  const [draftRule, setDraftRule] = useState(policy.rule);
  const [draftSeverity, setDraftSeverity] = useState(policy.severity);

  const a: PackPolicyAssignment = assignment ?? {
    processIds: [],
    goalIds: [],
    workerIds: [],
  };

  function commit() {
    update(packId, policy.id, {
      rule: draftRule.trim() || policy.rule,
      severity: draftSeverity,
    });
    setEditing(false);
  }
  function cancel() {
    setDraftRule(policy.rule);
    setDraftSeverity(policy.severity);
    setEditing(false);
  }

  return (
    <article className="rounded-lg border border-border bg-bg-panel/60">
      <header className="flex items-start justify-between gap-3 px-4 py-3 border-b border-border">
        <div className="min-w-0 flex items-start gap-3">
          <span className="text-[10px] font-mono text-ink-dim mt-1">
            #{String(index + 1).padStart(2, "0")}
          </span>
          {editing ? (
            <div className="flex-1 min-w-0 space-y-2">
              <input
                value={draftRule}
                onChange={(e) => setDraftRule(e.target.value)}
                className="w-full bg-bg-subtle border border-border focus:border-accent outline-none rounded-md px-3 py-2 text-sm"
              />
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase tracking-widest text-ink-dim">
                  Severity
                </span>
                <select
                  value={draftSeverity}
                  onChange={(e) =>
                    setDraftSeverity(e.target.value as Policy["severity"])
                  }
                  className="bg-bg-subtle border border-border rounded-md px-2 py-1 text-xs"
                >
                  <option value="hard">hard</option>
                  <option value="warn">warn</option>
                  <option value="info">info</option>
                </select>
              </div>
            </div>
          ) : (
            <div className="flex-1 min-w-0">
              <div className="text-sm text-ink leading-snug">{policy.rule}</div>
              <div className="mt-1.5 flex items-center gap-2">
                <Pill
                  tone={
                    policy.severity === "hard"
                      ? "danger"
                      : policy.severity === "warn"
                      ? "warn"
                      : "info"
                  }
                >
                  {policy.severity}
                </Pill>
                <span className="text-[10px] text-ink-dim font-mono">
                  {policy.id}
                </span>
              </div>
            </div>
          )}
        </div>
        <div className="shrink-0 flex items-center gap-1.5">
          {editing ? (
            <>
              <button
                onClick={cancel}
                className="text-xs px-2 py-1 rounded border border-border text-ink-muted hover:text-ink"
              >
                <X className="w-3 h-3" />
              </button>
              <button
                onClick={commit}
                className="text-xs px-2 py-1 rounded border border-accent/30 bg-accent/15 text-accent-glow"
              >
                <Check className="w-3 h-3" />
              </button>
            </>
          ) : (
            <button
              onClick={() => setEditing(true)}
              className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded border border-border text-ink-muted hover:text-ink"
            >
              <Pencil className="w-3 h-3" />
              Edit
            </button>
          )}
        </div>
      </header>

      {/* Assignment grids */}
      <div className="p-4 grid grid-cols-1 md:grid-cols-3 gap-3">
        <AssignProcesses
          processes={processes}
          checked={a.processIds}
          onToggle={(id) => toggle(policy.id, "process", id)}
        />
        <AssignGoals
          processes={processes}
          activeProcessIds={a.processIds}
          checkedGoalIds={a.goalIds}
          onToggle={(id) => toggle(policy.id, "goal", id)}
        />
        <AssignWorkers
          processes={processes}
          activeProcessIds={a.processIds}
          checkedWorkerIds={a.workerIds}
          onToggle={(id) => toggle(policy.id, "worker", id)}
        />
      </div>
    </article>
  );
}

// ---- assign columns ----

function AssignProcesses({
  processes,
  checked,
  onToggle,
}: {
  processes: Process[];
  checked: string[];
  onToggle: (id: string) => void;
}) {
  return (
    <Group title="Assigned to processes" icon={<Network className="w-3 h-3 text-signal-info" />}>
      {processes.length === 0 ? (
        <Empty label="no processes yet" />
      ) : (
        <ul className="space-y-1">
          {processes.map((p) => (
            <ToggleRow
              key={p.id}
              label={p.name}
              meta={p.domain}
              checked={checked.includes(p.id)}
              onClick={() => onToggle(p.id)}
            />
          ))}
        </ul>
      )}
    </Group>
  );
}

function AssignGoals({
  processes,
  activeProcessIds,
  checkedGoalIds,
  onToggle,
}: {
  processes: Process[];
  activeProcessIds: string[];
  checkedGoalIds: string[];
  onToggle: (id: string) => void;
}) {
  // Show goals from processes the policy is currently assigned to
  // (else fall back to all processes so the user can still pick).
  const scopeProcesses =
    activeProcessIds.length > 0
      ? processes.filter((p) => activeProcessIds.includes(p.id))
      : processes;

  return (
    <Group title="Assigned to goals" icon={<Target className="w-3 h-3 text-signal-info" />}>
      {scopeProcesses.every((p) => p.goals.length === 0) ? (
        <Empty label="no goals available" />
      ) : (
        <ul className="space-y-2">
          {scopeProcesses.map((p) =>
            p.goals.length === 0 ? null : (
              <li key={p.id}>
                <div className="text-[10px] uppercase tracking-widest text-ink-dim mb-1">
                  {p.name}
                </div>
                <ul className="space-y-1">
                  {p.goals.map((g) => (
                    <ToggleRow
                      key={g.id}
                      label={g.name}
                      meta={g.priority}
                      checked={checkedGoalIds.includes(g.id)}
                      onClick={() => onToggle(g.id)}
                    />
                  ))}
                </ul>
              </li>
            )
          )}
        </ul>
      )}
    </Group>
  );
}

function AssignWorkers({
  processes,
  activeProcessIds,
  checkedWorkerIds,
  onToggle,
}: {
  processes: Process[];
  activeProcessIds: string[];
  checkedWorkerIds: string[];
  onToggle: (id: string) => void;
}) {
  const scopeProcesses =
    activeProcessIds.length > 0
      ? processes.filter((p) => activeProcessIds.includes(p.id))
      : processes;
  return (
    <Group title="Assigned to workers" icon={<Cog className="w-3 h-3 text-signal-ok" />}>
      {scopeProcesses.every((p) => p.workers.length === 0) ? (
        <Empty label="no workers available" />
      ) : (
        <ul className="space-y-2">
          {scopeProcesses.map((p) =>
            p.workers.length === 0 ? null : (
              <li key={p.id}>
                <div className="text-[10px] uppercase tracking-widest text-ink-dim mb-1">
                  {p.name}
                </div>
                <ul className="space-y-1">
                  {p.workers.map((w) => (
                    <ToggleRow
                      key={w.id}
                      label={w.name}
                      meta={w.type}
                      checked={checkedWorkerIds.includes(w.id)}
                      onClick={() => onToggle(w.id)}
                    />
                  ))}
                </ul>
              </li>
            )
          )}
        </ul>
      )}
    </Group>
  );
}

function Group({
  title,
  icon,
  children,
}: {
  title: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-md border border-border bg-bg-subtle/40 p-2.5">
      <header className="flex items-center gap-1.5 mb-2">
        {icon}
        <span className="text-[10px] uppercase tracking-widest text-ink-dim">
          {title}
        </span>
      </header>
      {children}
    </section>
  );
}

function ToggleRow({
  label,
  meta,
  checked,
  onClick,
}: {
  label: string;
  meta?: string;
  checked: boolean;
  onClick: () => void;
}) {
  return (
    <li>
      <button
        onClick={onClick}
        className={clsx(
          "w-full text-left rounded px-1.5 py-1 border text-[11px] transition-colors flex items-start gap-1.5",
          checked
            ? "border-accent/40 bg-accent/10"
            : "border-border bg-bg-panel/40 hover:border-accent/30"
        )}
      >
        <span
          className={clsx(
            "mt-0.5 inline-block w-3 h-3 rounded-sm border shrink-0",
            checked ? "bg-accent border-accent" : "border-border bg-transparent"
          )}
        />
        <span className="flex-1 min-w-0">
          <span className="block text-ink truncate">{label}</span>
          {meta && <span className="text-ink-dim">{meta}</span>}
        </span>
      </button>
    </li>
  );
}

function Empty({ label }: { label: string }) {
  return (
    <div className="text-[11px] text-ink-dim italic px-1.5">{label}</div>
  );
}
