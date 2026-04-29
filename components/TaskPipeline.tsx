"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Circle,
  CircleAlert,
  Pause,
  Play,
  RefreshCw,
  SkipForward,
  Lock,
  Pencil,
  ChevronRight,
  GitBranch,
  Clock,
  AlertOctagon,
  Cpu,
  ScrollText,
  Hand,
  Sparkles,
} from "lucide-react";
import clsx from "clsx";
import { useStore } from "@/lib/store";
import type {
  PipelineLog,
  PipelineRun,
  PipelineStageId,
  PipelineStageRun,
  Task,
} from "@/lib/types";
import { formatTimestamp } from "@/lib/format";

// =============================================================
// Task Pipeline — CI/CD-style human-machine interaction surface
// Five stages (Plan · Gather · Decide · Act · Verify), each with
// status, inputs, outputs, logs, and human controls.
// =============================================================

export default function TaskPipeline({
  caseId,
  task,
  defaultAuthor = "Caoimhe Ní Mhaoileoin",
}: {
  caseId: string;
  task: Task;
  defaultAuthor?: string;
}) {
  const advance = useStore((s) => s.advanceStage);
  const approve = useStore((s) => s.approveStageGate);
  const retry = useStore((s) => s.retryStage);
  const skip = useStore((s) => s.skipStage);
  const refine = useStore((s) => s.refineStage);
  const setInputs = useStore((s) => s.setStageInputs);

  const pipeline = task.pipeline;
  const initial = useMemo<PipelineStageId>(() => {
    if (!pipeline) return "plan";
    return (
      pipeline.stages.find((s) => s.status === "running")?.id ??
      pipeline.stages.find((s) => s.status === "manual-hold")?.id ??
      pipeline.stages.find((s) => s.status === "needs-input")?.id ??
      pipeline.stages[pipeline.stages.length - 1].id
    );
  }, [pipeline]);
  const [selected, setSelected] = useState<PipelineStageId>(initial);
  const [showRefine, setShowRefine] = useState(false);
  const [refineNote, setRefineNote] = useState("");

  if (!pipeline) {
    return (
      <div className="rounded-md border border-dashed border-border bg-bg-subtle/40 px-3 py-2 text-xs text-ink-dim">
        No pipeline attached to this task yet.
      </div>
    );
  }

  const stage = pipeline.stages.find((s) => s.id === selected) ?? pipeline.stages[0];

  return (
    <div className="rounded-lg border border-border bg-bg-panel/80">
      <Header pipeline={pipeline} task={task} />

      {/* Stage strip */}
      <div className="px-3 py-3 border-b border-border">
        <div className="flex items-center gap-1 overflow-x-auto pb-1">
          {pipeline.stages.map((s, i) => (
            <StageNode
              key={s.id}
              stage={s}
              selected={selected === s.id}
              onClick={() => setSelected(s.id)}
              connectorTo={i < pipeline.stages.length - 1 ? pipeline.stages[i + 1] : null}
            />
          ))}
        </div>
      </div>

      {/* Stage detail */}
      <div className="px-3 py-3 grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="md:col-span-2">
          <StageDetail
            stage={stage}
            onSetInputs={(inputs) =>
              setInputs(caseId, task.id, stage.id, inputs)
            }
          />
          <Logs logs={stage.logs} />
        </div>
        <div className="md:col-span-1 space-y-2">
          <Controls
            stage={stage}
            onAdvance={() => advance(caseId, task.id)}
            onApprove={() =>
              approve(caseId, task.id, stage.id, defaultAuthor)
            }
            onRetry={() => retry(caseId, task.id, stage.id)}
            onSkip={() => skip(caseId, task.id, stage.id, defaultAuthor)}
            onRefine={() => setShowRefine(true)}
          />
          <RefinementHistory pipeline={pipeline} stage={stage.id} />
        </div>
      </div>

      {showRefine && (
        <div className="border-t border-border bg-bg-subtle/40 px-3 py-3">
          <div className="text-[10px] uppercase tracking-widest text-ink-dim mb-1.5 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-accent-glow" />
            Refine stage "{stage.label}"
          </div>
          <textarea
            value={refineNote}
            onChange={(e) => setRefineNote(e.target.value)}
            placeholder="What should the worker do differently next time?"
            rows={2}
            className="w-full bg-bg-panel border border-border focus:border-accent outline-none rounded-md px-3 py-2 text-sm"
          />
          <div className="flex justify-end gap-2 mt-2">
            <button
              onClick={() => {
                setShowRefine(false);
                setRefineNote("");
              }}
              className="text-xs px-2.5 py-1 rounded-md border border-border text-ink-muted hover:text-ink"
            >
              Cancel
            </button>
            <button
              disabled={!refineNote.trim()}
              onClick={() => {
                if (!refineNote.trim()) return;
                refine(caseId, task.id, stage.id, refineNote.trim(), defaultAuthor);
                setRefineNote("");
                setShowRefine(false);
              }}
              className={clsx(
                "text-xs px-2.5 py-1 rounded-md border",
                refineNote.trim()
                  ? "bg-accent/20 hover:bg-accent/30 border-accent/30 text-accent-glow"
                  : "border-border text-ink-dim cursor-not-allowed"
              )}
            >
              Save refinement (bumps to v{pipeline.pipelineVersion + 1})
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ---------- header ----------

function Header({ pipeline, task }: { pipeline: PipelineRun; task: Task }) {
  return (
    <header className="px-3 py-2.5 border-b border-border flex items-center justify-between gap-3 flex-wrap">
      <div className="min-w-0 flex items-center gap-2">
        <Cpu className="w-3.5 h-3.5 text-accent-glow shrink-0" />
        <div className="min-w-0">
          <div className="text-[10px] uppercase tracking-widest text-ink-dim">
            Pipeline · {task.type} task
          </div>
          <div className="text-sm font-semibold tracking-tight truncate">
            {task.name}
          </div>
        </div>
      </div>
      <div className="flex items-center gap-2 text-[11px] text-ink-dim">
        <span className="inline-flex items-center gap-1 font-mono">
          <GitBranch className="w-3 h-3" />v{pipeline.pipelineVersion}
        </span>
        <span>·</span>
        <span>started {formatTimestamp(pipeline.startedAt)}</span>
        {pipeline.workerId && (
          <>
            <span>·</span>
            <span>by {pipeline.workerId}</span>
          </>
        )}
      </div>
    </header>
  );
}

// ---------- stage node (in the strip) ----------

function StageNode({
  stage,
  selected,
  onClick,
  connectorTo,
}: {
  stage: PipelineStageRun;
  selected: boolean;
  onClick: () => void;
  connectorTo: PipelineStageRun | null;
}) {
  return (
    <div className="flex items-center shrink-0">
      <button
        onClick={onClick}
        className={clsx(
          "flex items-center gap-2 px-2.5 py-1.5 rounded-md border transition-colors",
          selected
            ? "border-accent/60 bg-accent/15"
            : "border-border bg-bg-subtle/40 hover:border-accent/30"
        )}
      >
        <StatusIcon status={stage.status} />
        <span className="text-xs text-ink leading-tight text-left">
          <span className="block font-medium">{stage.label}</span>
          <span className="block text-[10px] text-ink-dim">
            {stageStatusLabel(stage)}
          </span>
        </span>
      </button>
      {connectorTo && (
        <span
          className={clsx(
            "inline-block w-3 h-0.5 mx-0.5",
            stage.status === "success" ? "bg-signal-ok" : "bg-border"
          )}
        />
      )}
    </div>
  );
}

function StatusIcon({ status }: { status: PipelineStageRun["status"] }) {
  if (status === "success")
    return <CheckCircle2 className="w-3.5 h-3.5 text-signal-ok" />;
  if (status === "failed")
    return <CircleAlert className="w-3.5 h-3.5 text-signal-danger" />;
  if (status === "running")
    return (
      <span className="inline-flex items-center justify-center w-3.5 h-3.5">
        <span className="w-2 h-2 rounded-full bg-signal-info pulse-dot" />
      </span>
    );
  if (status === "manual-hold")
    return <Lock className="w-3.5 h-3.5 text-signal-warn" />;
  if (status === "needs-input")
    return <Pause className="w-3.5 h-3.5 text-signal-warn" />;
  if (status === "skipped")
    return <SkipForward className="w-3.5 h-3.5 text-ink-dim" />;
  return <Circle className="w-3.5 h-3.5 text-ink-dim" />;
}

function stageStatusLabel(stage: PipelineStageRun) {
  if (stage.status === "running") return "running…";
  if (stage.status === "manual-hold") return "human gate";
  if (stage.status === "needs-input") return "needs input";
  if (stage.status === "success" && stage.durationMs)
    return `${(stage.durationMs / 1000).toFixed(0)}s`;
  return stage.status;
}

// ---------- stage detail ----------

function StageDetail({
  stage,
  onSetInputs,
}: {
  stage: PipelineStageRun;
  onSetInputs: (inputs: { key: string; value: string }[]) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(stage.inputs);

  return (
    <div className="space-y-3">
      <div>
        <div className="flex items-center justify-between gap-2 mb-1">
          <div className="text-[10px] uppercase tracking-widest text-ink-dim">
            {stage.label} · {stage.description}
          </div>
          {stage.startedAt && (
            <div className="text-[10px] text-ink-dim font-mono inline-flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {formatTimestamp(stage.startedAt)}
              {stage.finishedAt && ` → ${formatTimestamp(stage.finishedAt)}`}
            </div>
          )}
        </div>
        {stage.humanNote && (
          <div className="rounded-md border border-signal-warn/30 bg-signal-warn/10 px-2 py-1.5 text-[12px] text-signal-warn flex items-start gap-2">
            <Hand className="w-3.5 h-3.5 mt-0.5 shrink-0" />
            <span>{stage.humanNote}</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <KvSection
          title="Inputs"
          items={editing ? draft : stage.inputs}
          editable={editing}
          onChange={(arr) => setDraft(arr)}
        />
        <KvSection title="Outputs" items={stage.outputs} editable={false} />
      </div>

      <div className="flex items-center justify-end gap-2">
        {!editing ? (
          <button
            onClick={() => {
              setDraft(stage.inputs);
              setEditing(true);
            }}
            className="inline-flex items-center gap-1 text-[11px] text-ink-muted hover:text-ink"
          >
            <Pencil className="w-3 h-3" />
            Edit inputs
          </button>
        ) : (
          <>
            <button
              onClick={() => {
                setEditing(false);
              }}
              className="text-[11px] text-ink-muted hover:text-ink"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                onSetInputs(draft);
                setEditing(false);
              }}
              className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded border border-accent/30 bg-accent/10 text-accent-glow"
            >
              Save inputs
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function KvSection({
  title,
  items,
  editable,
  onChange,
}: {
  title: string;
  items: { key: string; value: string }[];
  editable: boolean;
  onChange?: (arr: { key: string; value: string }[]) => void;
}) {
  return (
    <div className="rounded-md border border-border bg-bg-subtle/60 p-2">
      <div className="text-[10px] uppercase tracking-widest text-ink-dim mb-1">
        {title}
      </div>
      {items.length === 0 && (
        <div className="text-[11px] text-ink-dim italic">— none —</div>
      )}
      <ul className="space-y-1">
        {items.map((kv, i) => (
          <li
            key={`${kv.key}-${i}`}
            className="flex items-start gap-2 text-[11px]"
          >
            <span className="text-ink-dim min-w-[88px] truncate">{kv.key}</span>
            {editable ? (
              <input
                value={kv.value}
                onChange={(e) => {
                  if (!onChange) return;
                  const next = items.map((x, idx) =>
                    idx === i ? { ...x, value: e.target.value } : x
                  );
                  onChange(next);
                }}
                className="flex-1 bg-bg-panel border border-border rounded px-1.5 py-0.5 text-[11px]"
              />
            ) : (
              <span className="text-ink break-all">{kv.value}</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Logs({ logs }: { logs: PipelineLog[] }) {
  if (logs.length === 0) return null;
  return (
    <div className="mt-3 rounded-md border border-border bg-black/30 p-2 max-h-40 overflow-auto">
      <div className="text-[10px] uppercase tracking-widest text-ink-dim mb-1 flex items-center gap-1">
        <ScrollText className="w-3 h-3" />
        Logs
      </div>
      <ul className="font-mono text-[11px] leading-tight space-y-0.5">
        {logs.map((l) => (
          <li key={l.id} className="flex gap-2">
            <span className="text-ink-dim shrink-0">{formatTimestamp(l.ts)}</span>
            <span className={logToneClass(l.level)}>{logLevelLabel(l.level)}</span>
            <span className="text-ink-muted">{l.message}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function logToneClass(level: PipelineLog["level"]) {
  if (level === "warn") return "text-signal-warn shrink-0";
  if (level === "error") return "text-signal-danger shrink-0";
  if (level === "human") return "text-signal-violet shrink-0";
  return "text-signal-info shrink-0";
}
function logLevelLabel(level: PipelineLog["level"]) {
  if (level === "warn") return "WARN";
  if (level === "error") return "ERR ";
  if (level === "human") return "HUM ";
  return "INFO";
}

// ---------- controls ----------

function Controls({
  stage,
  onAdvance,
  onApprove,
  onRetry,
  onSkip,
  onRefine,
}: {
  stage: PipelineStageRun;
  onAdvance: () => void;
  onApprove: () => void;
  onRetry: () => void;
  onSkip: () => void;
  onRefine: () => void;
}) {
  const canApprove = stage.status === "manual-hold";
  const canAdvance = stage.status === "running";
  const canRetry =
    stage.status === "failed" ||
    stage.status === "success" ||
    stage.status === "skipped";
  const canSkip =
    stage.status === "running" ||
    stage.status === "needs-input" ||
    stage.status === "manual-hold" ||
    stage.status === "failed" ||
    stage.status === "pending";

  return (
    <div className="rounded-md border border-border bg-bg-subtle/60 p-2.5 space-y-2">
      <div className="text-[10px] uppercase tracking-widest text-ink-dim">
        Human controls
      </div>
      <div className="grid grid-cols-2 gap-1.5">
        <Btn
          enabled={canApprove}
          onClick={onApprove}
          icon={<CheckCircle2 className="w-3 h-3" />}
          tone="ok"
          label="Approve gate"
        />
        <Btn
          enabled={canAdvance}
          onClick={onAdvance}
          icon={<Play className="w-3 h-3" />}
          tone="info"
          label="Advance"
        />
        <Btn
          enabled={canRetry}
          onClick={onRetry}
          icon={<RefreshCw className="w-3 h-3" />}
          tone="neutral"
          label="Retry"
        />
        <Btn
          enabled={canSkip}
          onClick={onSkip}
          icon={<SkipForward className="w-3 h-3" />}
          tone="warn"
          label="Skip"
        />
      </div>
      <button
        onClick={onRefine}
        className="w-full inline-flex items-center justify-center gap-1.5 text-xs px-2 py-1.5 rounded-md border border-accent/30 bg-accent/10 text-accent-glow hover:bg-accent/20"
      >
        <Pencil className="w-3 h-3" />
        Refine this stage…
      </button>
      <p className="text-[10px] text-ink-dim italic leading-snug">
        Refinements bump the pipeline version. The worker uses the new version
        on the next case.
      </p>
    </div>
  );
}

function Btn({
  enabled,
  onClick,
  icon,
  tone,
  label,
}: {
  enabled: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  tone: "ok" | "info" | "warn" | "neutral";
  label: string;
}) {
  const toneMap = {
    ok: "bg-signal-ok/15 hover:bg-signal-ok/25 border-signal-ok/30 text-signal-ok",
    info: "bg-signal-info/15 hover:bg-signal-info/25 border-signal-info/30 text-signal-info",
    warn: "bg-signal-warn/15 hover:bg-signal-warn/25 border-signal-warn/30 text-signal-warn",
    neutral: "bg-bg-subtle hover:bg-bg-hover border-border text-ink-muted",
  };
  return (
    <button
      onClick={onClick}
      disabled={!enabled}
      className={clsx(
        "inline-flex items-center justify-center gap-1 text-[11px] px-2 py-1 rounded-md border transition-colors",
        enabled ? toneMap[tone] : "border-border text-ink-dim cursor-not-allowed"
      )}
    >
      {icon}
      {label}
    </button>
  );
}

// ---------- refinement history ----------

function RefinementHistory({
  pipeline,
  stage,
}: {
  pipeline: PipelineRun;
  stage: PipelineStageId;
}) {
  const all = pipeline.refinements;
  const forStage = all.filter((r) => r.stage === stage || r.stage === "all");
  return (
    <div className="rounded-md border border-border bg-bg-subtle/60 p-2.5">
      <div className="text-[10px] uppercase tracking-widest text-ink-dim mb-1.5 flex items-center gap-1">
        <GitBranch className="w-3 h-3" />
        Refinement history · stage
      </div>
      {forStage.length === 0 ? (
        <div className="text-[11px] text-ink-dim italic">
          No refinements at this stage yet.
        </div>
      ) : (
        <ul className="space-y-2">
          {forStage.map((r) => (
            <li key={r.id} className="text-[11px]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-ink-muted">{r.author}</span>
                <span className="text-[10px] text-ink-dim font-mono">
                  {formatTimestamp(r.ts)}
                </span>
              </div>
              <div className="text-ink leading-snug mt-0.5">{r.note}</div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
