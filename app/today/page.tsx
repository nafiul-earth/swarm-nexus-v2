"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ShieldCheck,
  ArrowRight,
  Activity,
  GitBranch,
  Briefcase,
  History as HistoryIcon,
  ChevronDown,
  Sparkles,
} from "lucide-react";
import clsx from "clsx";
import { useStore } from "@/lib/store";
import { PERSONAS, type Persona } from "@/lib/personas";
import type { Case, Process, Task } from "@/lib/types";
import { formatEUR, formatTimeAgo } from "@/lib/format";
import PageHeader from "@/components/PageHeader";
import Pill from "@/components/Pill";
import ConfidenceMeter from "@/components/ConfidenceMeter";
import AskIntelligence from "@/components/AskIntelligence";
import type { InquiryScope } from "@/lib/intelligenceQA";

export default function TodayPage() {
  const cases = useStore((s) => s.cases);
  const processes = useStore((s) => s.processes);
  const [personaId, setPersonaId] = useState<Persona["id"]>(PERSONAS[0].id);
  const [askScope, setAskScope] = useState<InquiryScope | null>(null);

  const persona = PERSONAS.find((p) => p.id === personaId)!;
  const view = useMemo(
    () => buildPersonaView(persona, cases, processes),
    [persona, cases, processes]
  );

  return (
    <>
      <PageHeader
        eyebrow={persona.greeting}
        title={`Hi ${persona.name.split(" ")[0]} — here's what needs you`}
        subtitle={`${persona.role} · ${view.openActions.length} action${
          view.openActions.length === 1 ? "" : "s"
        } awaiting you across ${view.assignedCases.length} case${
          view.assignedCases.length === 1 ? "" : "s"
        }.`}
        right={
          <div className="flex items-center gap-2 flex-wrap justify-end">
            <PersonaSwitcher
              persona={persona}
              onSelect={setPersonaId}
            />
            <button
              onClick={() => setAskScope({ kind: "global" })}
              className="inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-md bg-signal-violet/15 border border-signal-violet/30 text-signal-violet"
            >
              <Sparkles className="w-3 h-3" />
              Ask intelligence
            </button>
          </div>
        }
      />

      <div className="p-6 space-y-6 max-w-[1400px]">
        {/* What's happening */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <Stat
            label="Action queue"
            value={String(view.openActions.length)}
            icon={<AlertTriangle className="w-3.5 h-3.5" />}
            tone={view.openActions.length > 0 ? "warn" : "neutral"}
          />
          <Stat
            label="Cases I touch"
            value={String(view.assignedCases.length)}
            icon={<Briefcase className="w-3.5 h-3.5" />}
          />
          <Stat
            label="Processes I author"
            value={String(view.authoredProcesses.length)}
            icon={<GitBranch className="w-3.5 h-3.5" />}
          />
          <Stat
            label="Approvals waiting"
            value={String(view.approverChains.length)}
            icon={<ShieldCheck className="w-3.5 h-3.5" />}
            tone={view.approverChains.length > 0 ? "danger" : "neutral"}
          />
        </section>

        {/* Action queue — what I need to do */}
        <Section
          title="What you need to do"
          subtitle="Sorted by urgency · approvals first, then required info, then ack."
        >
          {view.openActions.length === 0 ? (
            <Empty hint="No actions waiting on you. Everything is in motion." />
          ) : (
            <ul className="divide-y divide-border">
              {view.openActions.map((row) => (
                <li
                  key={`${row.caseId}-${row.action.id}`}
                  className="px-4 py-3 hover:bg-bg-subtle/40 flex items-start gap-3"
                >
                  <ActionToneIcon kind={row.action.kind} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm text-ink leading-snug">
                        {row.action.title}
                      </span>
                      <span className="text-[10px] text-ink-dim">
                        on {row.caseTitle}
                      </span>
                    </div>
                    <div className="text-xs text-ink-muted mt-0.5 leading-snug">
                      {row.action.detail}
                    </div>
                    <div className="text-[10px] text-ink-dim mt-1">
                      opened {formatTimeAgo(row.action.createdAt)}
                    </div>
                  </div>
                  <div className="flex flex-col gap-1 shrink-0">
                    <Link
                      href={`/cases/${row.caseId}`}
                      className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-md bg-accent/15 border border-accent/30 text-accent-glow"
                    >
                      Open case
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                    <button
                      onClick={() =>
                        setAskScope({ kind: "case", caseId: row.caseId })
                      }
                      className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-md border border-border text-ink-muted hover:text-ink"
                    >
                      <Sparkles className="w-3 h-3" />
                      Ask
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Section>

        {/* Cases I touch */}
        <Section
          title="Cases I'm touching"
          subtitle="Where I'm an approver, an assignee, or part of an approver chain."
        >
          {view.assignedCases.length === 0 ? (
            <Empty hint="No cases touch you right now." />
          ) : (
            <ul className="divide-y divide-border">
              {view.assignedCases.map((c) => {
                const proc = processes.find((p) => p.id === c.processId);
                const myTasks = c.tasks.filter((t) =>
                  matchesAssignee(t, persona)
                );
                return (
                  <li
                    key={c.id}
                    className="px-4 py-3 hover:bg-bg-subtle/40"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <RiskDot level={c.riskLevel} />
                          <Link
                            href={`/cases/${c.id}`}
                            className="text-sm text-ink font-medium hover:text-accent-glow truncate"
                          >
                            {c.title}
                          </Link>
                          <Pill
                            tone={
                              c.status === "escalated"
                                ? "danger"
                                : c.status === "resolved"
                                ? "ok"
                                : "info"
                            }
                          >
                            {c.status.replace("_", " ")}
                          </Pill>
                        </div>
                        <div className="text-[11px] text-ink-dim mt-0.5">
                          {proc?.name} · {formatEUR(c.financialImpactEUR)}
                          {myTasks.length > 0 && (
                            <span> · {myTasks.length} task{myTasks.length === 1 ? "" : "s"} on you</span>
                          )}
                        </div>
                        {myTasks.length > 0 && (
                          <ul className="mt-1.5 space-y-0.5">
                            {myTasks.slice(0, 3).map((t) => (
                              <li key={t.id} className="flex items-center gap-2 text-xs">
                                <Pill
                                  tone={
                                    t.status === "completed"
                                      ? "ok"
                                      : t.status === "running"
                                      ? "info"
                                      : t.status === "blocked"
                                      ? "warn"
                                      : "neutral"
                                  }
                                >
                                  {t.status}
                                </Pill>
                                <span className="text-ink-muted truncate">
                                  {t.name}
                                </span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <ConfidenceMeter value={c.confidence} size="sm" />
                        <button
                          onClick={() =>
                            setAskScope({ kind: "case", caseId: c.id })
                          }
                          className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-md border border-border text-ink-muted hover:text-ink"
                        >
                          <Sparkles className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Section>

        {/* Processes I author / care about */}
        {view.authoredProcesses.length > 0 && (
          <Section
            title="Processes I author"
            subtitle="Where I've published a version."
          >
            <ul className="divide-y divide-border">
              {view.authoredProcesses.map((p) => (
                <li
                  key={p.id}
                  className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-bg-subtle/40"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/processes/${p.id}/studio`}
                      className="text-sm text-ink font-medium hover:text-accent-glow truncate"
                    >
                      {p.name}
                    </Link>
                    <div className="text-[11px] text-ink-dim">
                      {p.domain} · v{p.version} · {p.workers.length} workers
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Link
                      href={`/processes/${p.id}/studio`}
                      className="text-xs px-2 py-1 rounded-md border border-border text-ink-muted hover:text-ink"
                    >
                      Studio
                    </Link>
                    <button
                      onClick={() =>
                        setAskScope({ kind: "process", processId: p.id })
                      }
                      className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-md border border-border text-ink-muted hover:text-ink"
                    >
                      <Sparkles className="w-3 h-3" />
                      Ask
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </Section>
        )}

        {/* What's happening — recent activity */}
        <Section
          title="What's happening"
          subtitle="Recent events touching me."
        >
          {view.activity.length === 0 ? (
            <Empty hint="Quiet. Nothing involving you in the last day." />
          ) : (
            <ul className="divide-y divide-border">
              {view.activity.slice(0, 8).map((row, i) => (
                <li
                  key={i}
                  className="px-4 py-2 flex items-start gap-3 hover:bg-bg-subtle/40"
                >
                  <Activity className="w-3.5 h-3.5 text-signal-info mt-1 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-ink leading-snug">{row.message}</div>
                    <div className="text-[10px] text-ink-dim font-mono mt-0.5">
                      {formatTimeAgo(row.ts)} ·{" "}
                      <Link href={`/cases/${row.caseId}`} className="hover:text-accent-glow">
                        {row.caseTitle}
                      </Link>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>

      {askScope && (
        <AskIntelligence
          scope={askScope}
          onClose={() => setAskScope(null)}
          variant="drawer"
        />
      )}
    </>
  );
}

// ---------- subcomponents ----------

function PersonaSwitcher({
  persona,
  onSelect,
}: {
  persona: Persona;
  onSelect: (id: Persona["id"]) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-2 text-xs px-3 py-1.5 rounded-md border border-border bg-bg-subtle text-ink hover:border-accent/40"
      >
        <span className="w-5 h-5 rounded-full bg-gradient-to-br from-accent to-signal-violet flex items-center justify-center text-[10px] text-white font-medium">
          {persona.name
            .split(" ")
            .map((s) => s[0])
            .join("")
            .slice(0, 2)}
        </span>
        <span className="leading-tight text-left">
          <span className="block">{persona.name}</span>
          <span className="block text-[10px] text-ink-dim">{persona.role}</span>
        </span>
        <ChevronDown className="w-3 h-3 text-ink-dim" />
      </button>
      {open && (
        <div className="absolute right-0 mt-1 w-72 rounded-md border border-border bg-bg-panel shadow-2xl z-30">
          <ul className="py-1">
            {PERSONAS.map((p) => (
              <li key={p.id}>
                <button
                  onClick={() => {
                    onSelect(p.id);
                    setOpen(false);
                  }}
                  className={clsx(
                    "w-full text-left px-3 py-2 text-sm flex items-center gap-2 hover:bg-bg-subtle",
                    p.id === persona.id && "bg-bg-hover"
                  )}
                >
                  <span className="w-6 h-6 rounded-full bg-gradient-to-br from-accent to-signal-violet flex items-center justify-center text-[11px] text-white font-medium shrink-0">
                    {p.name
                      .split(" ")
                      .map((s) => s[0])
                      .join("")
                      .slice(0, 2)}
                  </span>
                  <span className="leading-tight">
                    <span className="block">{p.name}</span>
                    <span className="block text-[10px] text-ink-dim">{p.role}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function Section({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-lg border border-border bg-bg-panel/60">
      <header className="px-4 py-3 border-b border-border">
        <div className="text-sm font-semibold tracking-tight">{title}</div>
        {subtitle && (
          <div className="text-[11px] text-ink-dim mt-0.5">{subtitle}</div>
        )}
      </header>
      {children}
    </section>
  );
}

function Empty({ hint }: { hint: string }) {
  return (
    <div className="px-4 py-5 text-sm text-ink-dim italic">{hint}</div>
  );
}

function Stat({
  label,
  value,
  icon,
  tone = "neutral",
}: {
  label: string;
  value: string;
  icon?: React.ReactNode;
  tone?: "neutral" | "warn" | "danger";
}) {
  const toneClass =
    tone === "warn"
      ? "text-signal-warn"
      : tone === "danger"
      ? "text-signal-danger"
      : "text-ink";
  return (
    <div className="rounded-lg border border-border bg-bg-panel/60 p-4">
      <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-ink-dim">
        {icon}
        {label}
      </div>
      <div className={`mt-1 text-2xl font-semibold tracking-tight ${toneClass}`}>
        {value}
      </div>
    </div>
  );
}

function RiskDot({ level }: { level: "low" | "medium" | "high" | "critical" }) {
  const tone =
    level === "critical"
      ? "bg-signal-danger"
      : level === "high"
      ? "bg-signal-warn"
      : level === "medium"
      ? "bg-signal-info"
      : "bg-signal-ok";
  return <span className={`inline-block w-2 h-2 rounded-full ${tone} shrink-0`} />;
}

function ActionToneIcon({ kind }: { kind: string }) {
  if (kind === "approve_decision")
    return <ShieldCheck className="w-4 h-4 text-signal-ok mt-0.5 shrink-0" />;
  if (kind === "provide_info")
    return <AlertTriangle className="w-4 h-4 text-signal-info mt-0.5 shrink-0" />;
  return <HistoryIcon className="w-4 h-4 text-signal-warn mt-0.5 shrink-0" />;
}

// ---------- persona view computation ----------

interface PersonaView {
  openActions: { caseId: string; caseTitle: string; action: Case["pendingActions"][number] }[];
  assignedCases: Case[];
  authoredProcesses: Process[];
  approverChains: { caseId: string; caseTitle: string; taskName: string }[];
  activity: { caseId: string; caseTitle: string; ts: string; message: string }[];
}

function matchesAssignee(t: Task, persona: Persona): boolean {
  const at = t.assignedTo ?? "";
  return persona.matchTokens.some((tok) => at.includes(tok));
}

function matchesApprover(t: Task, persona: Persona): boolean {
  return (t.approvers ?? []).some((a) =>
    persona.matchTokens.some((tok) => a.name.includes(tok) || a.role.includes(tok))
  );
}

function buildPersonaView(
  persona: Persona,
  cases: Case[],
  processes: Process[]
): PersonaView {
  const assignedCases = cases.filter((c) =>
    c.tasks.some((t) => matchesAssignee(t, persona) || matchesApprover(t, persona))
  );

  const openActions: PersonaView["openActions"] = [];
  for (const c of cases) {
    for (const a of c.pendingActions) {
      if (a.resolved) continue;
      const linkedTask = a.taskId ? c.tasks.find((t) => t.id === a.taskId) : null;
      const isMine =
        (linkedTask && (matchesAssignee(linkedTask, persona) || matchesApprover(linkedTask, persona))) ||
        persona.matchTokens.some((tok) => a.detail.includes(tok) || a.title.includes(tok));
      if (isMine) {
        openActions.push({ caseId: c.id, caseTitle: c.title, action: a });
      }
    }
  }
  // urgency-ish ordering: approve_decision > provide_info > confirm_constraint > override
  const order = { approve_decision: 0, provide_info: 1, confirm_constraint: 2, override: 3 };
  openActions.sort((a, b) => (order as any)[a.action.kind] - (order as any)[b.action.kind]);

  const approverChains: PersonaView["approverChains"] = [];
  for (const c of cases) {
    for (const t of c.tasks) {
      if (t.status === "completed") continue;
      if (matchesApprover(t, persona)) {
        approverChains.push({ caseId: c.id, caseTitle: c.title, taskName: t.name });
      }
    }
  }

  const authoredProcesses = processes.filter((p) =>
    p.versions.some((v) =>
      persona.matchTokens.some((tok) => v.author.includes(tok))
    )
  );

  const activity: PersonaView["activity"] = [];
  for (const c of cases) {
    for (const e of c.activity) {
      const matches = persona.matchTokens.some((tok) => e.message.includes(tok));
      if (matches) {
        activity.push({
          caseId: c.id,
          caseTitle: c.title,
          ts: e.ts,
          message: e.message,
        });
      }
    }
  }
  activity.sort((a, b) => new Date(b.ts).getTime() - new Date(a.ts).getTime());

  return { openActions, assignedCases, authoredProcesses, approverChains, activity };
}
