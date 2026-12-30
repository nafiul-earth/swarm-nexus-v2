"use client";

import {
  Cpu,
  ExternalLink,
  Scale,
  ShieldCheck,
  User,
  Users,
} from "lucide-react";
import ApproverChain from "./ApproverChain";
import TaskPipeline from "./TaskPipeline";
import Pill from "./Pill";
import { PLAYBOOK_PHASES } from "@/lib/playbook";
import { useStore } from "@/lib/store";
import type { Task } from "@/lib/types";
import { formatPct } from "@/lib/format";

export default function TaskDetail({
  caseId,
  task,
}: {
  caseId: string;
  task: Task;
}) {
  const approve = useStore((s) => s.approveTask);
  const override = useStore((s) => s.overrideTask);

  return (
    <div className="space-y-3">
      <header className="flex items-start justify-between gap-3 flex-wrap">
        <div className="min-w-0">
          <div className="text-sm font-semibold tracking-tight">{task.name}</div>
          <div className="mt-1.5 flex items-center gap-2 flex-wrap">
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
          </div>
          <div className="mt-1 flex items-center gap-3 text-[11px] text-ink-dim">
            <span className="font-mono">P{task.priority}</span>
            <span>·</span>
            <span>conf {formatPct(task.confidence)}</span>
            {task.assignedTo && (
              <>
                <span>·</span>
                <span>@ {task.assignedTo}</span>
              </>
            )}
          </div>
        </div>
      </header>

      {task.pipeline && <TaskPipeline caseId={caseId} task={task} />}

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
  );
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
