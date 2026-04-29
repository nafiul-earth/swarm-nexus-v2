"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Circle,
  Clock,
  CircleAlert,
  User,
  Cpu,
  ExternalLink,
  ShieldCheck,
  Play,
  Pause,
  Scale,
  Users,
  Workflow,
} from "lucide-react";
import ApproverChain from "./ApproverChain";
import TaskPipeline from "./TaskPipeline";
import { PLAYBOOK_PHASES } from "@/lib/playbook";
import clsx from "clsx";
import { useStore } from "@/lib/store";
import type { Task, TaskStatus } from "@/lib/types";
import { formatPct } from "@/lib/format";
import Pill from "./Pill";

const STATUS_GROUPS: { status: TaskStatus; label: string; tone: string }[] = [
  { status: "running", label: "Running", tone: "text-signal-info" },
  { status: "pending", label: "Pending", tone: "text-ink-muted" },
  { status: "blocked", label: "Blocked", tone: "text-signal-warn" },
  { status: "completed", label: "Completed", tone: "text-signal-ok" },
];

export default function TaskMesh({ caseId }: { caseId: string }) {
  const c = useStore((s) => s.cases.find((x) => x.id === caseId));
  const tick = useStore((s) => s.tick);
  const [running, setRunning] = useState(false);
  const [filter, setFilter] = useState<"all" | TaskStatus>("all");

  // simulation: tick every 2.5s while running
  useSimulation(caseId, running);

  if (!c) return null;

  const tasks = filter === "all" ? c.tasks : c.tasks.filter((t) => t.status === filter);

  const counts = STATUS_GROUPS.map((g) => ({
    ...g,
    count: c.tasks.filter((t) => t.status === g.status).length,
  }));

  return (
    <div className="flex flex-col h-full">
      <header className="flex items-center justify-between gap-3 px-4 py-3 border-b border-border">
        <div className="flex items-center gap-2">
          <span className="text-xs uppercase tracking-widest text-ink-dim">
            Decision mesh
          </span>
          <span className="text-[10px] text-ink-dim italic">
            tasks, not steps · parallel by default
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => tick(c.id)}
            className="text-xs px-2 py-1 rounded-md border border-border hover:border-accent/50 text-ink-muted hover:text-ink transition-colors"
            title="Advance one tick"
          >
            Step
          </button>
          <button
            onClick={() => setRunning((r) => !r)}
            className={clsx(
              "inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-md border transition-colors",
              running
                ? "bg-signal-warn/15 border-signal-warn/30 text-signal-warn"
                : "bg-accent/15 border-accent/30 text-accent-glow"
            )}
          >
            {running ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            {running ? "Pause sim" : "Run sim"}
          </button>
        </div>
      </header>

      <div className="flex flex-wrap items-center gap-2 px-4 py-2 border-b border-border bg-bg-subtle/30">
        <button
          onClick={() => setFilter("all")}
          className={clsx(
            "text-[11px] px-2 py-0.5 rounded-full border",
            filter === "all"
              ? "border-accent/40 text-accent-glow bg-accent/10"
              : "border-border text-ink-muted"
          )}
        >
          all · {c.tasks.length}
        </button>
        {counts.map((g) => (
          <button
            key={g.status}
            onClick={() => setFilter(g.status)}
            className={clsx(
              "text-[11px] px-2 py-0.5 rounded-full border flex items-center gap-1",
              filter === g.status
                ? "border-accent/40 text-accent-glow bg-accent/10"
                : "border-border text-ink-muted"
            )}
          >
            <span className={g.tone}>●</span>
            {g.label} · {g.count}
          </button>
        ))}
      </div>

      <ul className="flex-1 overflow-auto divide-y divide-border">
        {tasks.length === 0 && (
          <li className="px-4 py-6 text-sm text-ink-dim italic">
            No tasks match this filter.
          </li>
        )}
        {tasks.map((t) => (
          <TaskRow key={t.id} task={t} caseId={c.id} />
        ))}
      </ul>
    </div>
  );
}

// ---------- task row ----------

function TaskRow({ task, caseId }: { task: Task; caseId: string }) {
  const [open, setOpen] = useState(false);
  const approve = useStore((s) => s.approveTask);
  const override = useStore((s) => s.overrideTask);

  return (
    <li className="px-4 py-3 hover:bg-bg-subtle/40 transition-colors">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-start gap-3 text-left"
      >
        <StatusIcon status={task.status} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm text-ink truncate">{task.name}</span>
            <TaskTypePill type={task.type} />
            {task.requiresHuman && (
              <Pill tone="warn">
                <User className="w-3 h-3" />
                human
              </Pill>
            )}
            <UncertaintyPill u={task.uncertainty} />
            {task.playbookPhase && (
              <Pill tone="neutral" className="text-[10px]">
                {phaseLabel(task.playbookPhase)}
              </Pill>
            )}
            {task.pipeline && (
              <span
                className="inline-flex items-center gap-1 text-[10px] text-accent-glow"
                title="Pipeline available"
              >
                <Workflow className="w-3 h-3" />
                pipeline · v{task.pipeline.pipelineVersion}
              </span>
            )}
          </div>
          <div className="mt-1 flex items-center gap-3 text-[11px] text-ink-dim">
            <span className="font-mono">P{task.priority}</span>
            <span>·</span>
            <span>conf {formatPct(task.confidence)}</span>
            {task.assignedTo && (
              <>
                <span>·</span>
                <span className="truncate">@ {task.assignedTo}</span>
              </>
            )}
            {task.dependsOn && task.dependsOn.length > 0 && (
              <>
                <span>·</span>
                <span>depends on {task.dependsOn.length}</span>
              </>
            )}
          </div>
          <ConfidenceBar value={task.confidence} status={task.status} />
        </div>
      </button>

      {open && (
        <div className="mt-3 ml-7 space-y-3">
          {task.pipeline && (
            <TaskPipeline caseId={caseId} task={task} />
          )}
          {task.assignedKind && (
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase tracking-widest text-ink-dim">
                Assigned to
              </span>
              <AssignedKindPill kind={task.assignedKind} />
              {task.assignedTo && (
                <span className="text-xs text-ink-muted">{task.assignedTo}</span>
              )}
            </div>
          )}
          {task.approvers && task.approvers.length > 0 && (
            <ApproverChain
              caseId={caseId}
              taskId={task.id}
              approvers={task.approvers}
            />
          )}
          {task.evidence && task.evidence.length > 0 && (
            <div className="rounded-md border border-border bg-bg-subtle/60 p-2">
              <div className="text-[10px] uppercase tracking-widest text-ink-dim mb-1">
                Evidence
              </div>
              <ul className="space-y-0.5">
                {task.evidence.map((e, i) => (
                  <li
                    key={i}
                    className="text-xs text-ink-muted flex gap-2 items-start"
                  >
                    <span className="mt-1.5 w-1 h-1 rounded-full bg-accent shrink-0" />
                    <span>{e}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            {task.type === "approval" && task.status !== "completed" && (
              <button
                onClick={() => approve(caseId, task.id)}
                className="text-xs px-2.5 py-1 rounded-md bg-signal-ok/15 border border-signal-ok/30 text-signal-ok"
              >
                Approve
              </button>
            )}
            {task.status !== "completed" && (
              <button
                onClick={() => override(caseId, task.id, "completed")}
                className="text-xs px-2.5 py-1 rounded-md bg-accent/15 border border-accent/30 text-accent-glow"
              >
                Override → completed
              </button>
            )}
            {task.status !== "blocked" && task.status !== "completed" && (
              <button
                onClick={() => override(caseId, task.id, "blocked")}
                className="text-xs px-2.5 py-1 rounded-md border border-border text-ink-muted hover:border-signal-warn/40 hover:text-signal-warn"
              >
                Mark blocked
              </button>
            )}
          </div>
        </div>
      )}
    </li>
  );
}

function StatusIcon({ status }: { status: TaskStatus }) {
  if (status === "completed")
    return <CheckCircle2 className="w-4 h-4 text-signal-ok mt-0.5 shrink-0" />;
  if (status === "running")
    return (
      <div className="w-4 h-4 mt-0.5 shrink-0 flex items-center justify-center">
        <span className="w-2 h-2 rounded-full bg-signal-info pulse-dot" />
      </div>
    );
  if (status === "blocked")
    return <CircleAlert className="w-4 h-4 text-signal-warn mt-0.5 shrink-0" />;
  return <Circle className="w-4 h-4 text-ink-dim mt-0.5 shrink-0" />;
}

function TaskTypePill({ type }: { type: Task["type"] }) {
  const map = {
    system: { tone: "info" as const, icon: <Cpu className="w-3 h-3" /> },
    human: { tone: "violet" as const, icon: <User className="w-3 h-3" /> },
    approval: { tone: "warn" as const, icon: <ShieldCheck className="w-3 h-3" /> },
    external: {
      tone: "neutral" as const,
      icon: <ExternalLink className="w-3 h-3" />,
    },
    compliance: { tone: "danger" as const, icon: <Scale className="w-3 h-3" /> },
  };
  const m = map[type];
  return (
    <Pill tone={m.tone}>
      {m.icon}
      {type}
    </Pill>
  );
}

function AssignedKindPill({
  kind,
}: {
  kind?: Task["assignedKind"];
}) {
  if (!kind) return null;
  const map = {
    individual: { tone: "neutral" as const, icon: <User className="w-3 h-3" /> },
    team: { tone: "info" as const, icon: <Users className="w-3 h-3" /> },
    external: {
      tone: "violet" as const,
      icon: <ExternalLink className="w-3 h-3" />,
    },
  };
  const m = map[kind];
  return (
    <Pill tone={m.tone} className="text-[10px]">
      {m.icon}
      {kind}
    </Pill>
  );
}

function UncertaintyPill({ u }: { u: Task["uncertainty"] }) {
  const tone = u === "high" ? "danger" : u === "medium" ? "warn" : "ok";
  return <Pill tone={tone}>uncertainty: {u}</Pill>;
}

function phaseLabel(phase: NonNullable<Task["playbookPhase"]>) {
  return PLAYBOOK_PHASES.find((p) => p.phase === phase)?.label ?? phase;
}

function ConfidenceBar({
  value,
  status,
}: {
  value: number;
  status: TaskStatus;
}) {
  const tone =
    status === "completed"
      ? "bg-signal-ok"
      : value > 0.7
      ? "bg-accent"
      : value > 0.4
      ? "bg-signal-warn"
      : "bg-signal-danger";
  return (
    <div className="mt-1.5 h-0.5 w-full bg-bg-hover rounded-full overflow-hidden">
      <div
        className={clsx("h-full transition-all", tone)}
        style={{ width: `${Math.max(4, value * 100)}%` }}
      />
    </div>
  );
}

// ---------- simulation hook ----------

import { useEffect, useRef } from "react";

function useSimulation(caseId: string, on: boolean) {
  const tick = useStore((s) => s.tick);
  const ref = useRef<number | null>(null);
  useEffect(() => {
    if (!on) {
      if (ref.current !== null) {
        window.clearInterval(ref.current);
        ref.current = null;
      }
      return;
    }
    ref.current = window.setInterval(() => tick(caseId), 2500);
    return () => {
      if (ref.current !== null) window.clearInterval(ref.current);
      ref.current = null;
    };
  }, [on, caseId, tick]);
}
