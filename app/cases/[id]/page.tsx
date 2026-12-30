"use client";

import { useState } from "react";
import { notFound, useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  AlertOctagon,
  CheckCircle2,
  History,
  Sparkles,
  Workflow,
} from "lucide-react";
import clsx from "clsx";
import { useStore } from "@/lib/store";
import PageHeader from "@/components/PageHeader";
import Pill from "@/components/Pill";
import ConfidenceMeter from "@/components/ConfidenceMeter";
import ConfidenceTrend from "@/components/ConfidenceTrend";
import RiskBreakdown from "@/components/RiskBreakdown";
import LifecycleBar from "@/components/LifecycleBar";
import AdaptiveForm from "@/components/AdaptiveForm";
import ContractPanel from "@/components/ContractPanel";
import TaskMesh from "@/components/TaskMesh";
import IntelligencePanel from "@/components/IntelligencePanel";
import ActionPanel from "@/components/ActionPanel";
import ActivityLog from "@/components/ActivityLog";
import { formatEUR } from "@/lib/format";

const TABS = [
  { id: "lifecycle", label: "Lifecycle" },
  { id: "situation", label: "Situation" },
  { id: "form", label: "Adaptive form" },
  { id: "contract", label: "Contract" },
  { id: "mesh", label: "Decision mesh" },
  { id: "actions", label: "Actions" },
  { id: "intelligence", label: "Intelligence" },
  { id: "activity", label: "Activity" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function CaseDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id as string;
  const c = useStore((s) => s.cases.find((x) => x.id === id));
  const proc = useStore((s) =>
    s.processes.find((p) => p.id === c?.processId)
  );
  const escalateCase = useStore((s) => s.escalateCase);
  const resolveCase = useStore((s) => s.resolveCase);
  const [tab, setTab] = useState<TabId>("mesh");

  if (!c) {
    if (typeof window !== "undefined") notFound();
    return null;
  }

  const fill = tab === "mesh" || tab === "activity";

  return (
    <div className="flex flex-col h-screen">
      <PageHeader
        eyebrow={proc?.name ?? "Case"}
        title={c.title}
        subtitle={c.description}
        right={
          <div className="flex items-center gap-3 flex-wrap justify-end">
            <Link
              href={`/plan/${c.id}`}
              className="inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-md bg-accent/15 border border-accent/30 text-accent-glow"
            >
              <Sparkles className="w-3 h-3" />
              Plan view
            </Link>
            <Link
              href={`/tasks/${c.id}`}
              className="inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-md border border-border text-ink-muted hover:text-ink hover:border-accent/40"
            >
              <Workflow className="w-3 h-3" />
              Task view
            </Link>
            <Link
              href={`/replay/${c.id}`}
              className="inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-md border border-border text-ink-muted hover:text-ink hover:border-accent/40"
            >
              <History className="w-3 h-3" />
              Replay
            </Link>
            <Link
              href="/cases"
              className="inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-md border border-border text-ink-muted hover:text-ink hover:border-accent/40"
            >
              <ArrowLeft className="w-3 h-3" />
              All cases
            </Link>
            <div className="flex items-center gap-2 flex-wrap">
              <Pill
                tone={
                  c.status === "escalated"
                    ? "danger"
                    : c.status === "resolved"
                    ? "ok"
                    : c.status === "in_progress"
                    ? "info"
                    : "warn"
                }
              >
                {c.status.replace("_", " ")}
              </Pill>
              <Pill
                tone={
                  c.riskLevel === "critical"
                    ? "danger"
                    : c.riskLevel === "high"
                    ? "warn"
                    : c.riskLevel === "medium"
                    ? "info"
                    : "ok"
                }
              >
                risk: {c.riskLevel}
              </Pill>
              {c.financialImpactEUR && (
                <Pill tone="violet">
                  {formatEUR(c.financialImpactEUR)} at stake
                </Pill>
              )}
              <ConfidenceMeter value={c.confidence} />
              {c.status !== "escalated" && c.status !== "resolved" && (
                <button
                  onClick={() => escalateCase(c.id)}
                  className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-md border border-signal-warn/30 bg-signal-warn/10 text-signal-warn hover:bg-signal-warn/20"
                >
                  <AlertOctagon className="w-3 h-3" />
                  Escalate
                </button>
              )}
              {c.status !== "resolved" && (
                <button
                  onClick={() => resolveCase(c.id)}
                  className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-md border border-signal-ok/30 bg-signal-ok/10 text-signal-ok hover:bg-signal-ok/20"
                >
                  <CheckCircle2 className="w-3 h-3" />
                  Mark resolved
                </button>
              )}
            </div>
          </div>
        }
      />

      <div
        role="tablist"
        aria-label="Case sections"
        className="flex items-center gap-1 px-3 pt-3 overflow-x-auto shrink-0"
      >
        {TABS.map((item) => (
          <button
            key={item.id}
            role="tab"
            aria-selected={tab === item.id}
            onClick={() => setTab(item.id)}
            className={clsx(
              "text-xs px-3 py-1.5 rounded-md border whitespace-nowrap transition-colors",
              tab === item.id
                ? "border-accent/40 bg-accent/15 text-accent-glow"
                : "border-border text-ink-muted hover:text-ink hover:border-accent/30"
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div
        className={clsx(
          "flex-1 min-h-0 p-3",
          fill ? "overflow-hidden flex flex-col" : "overflow-auto"
        )}
      >
        {tab === "lifecycle" && <LifecycleBar caseId={c.id} />}

        {tab === "situation" && (
          <Section title="Situation">
            <div className="text-sm text-ink-muted leading-snug">
              {c.description}
            </div>
            <div className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-2">
              <Mini label="Risk" value={c.riskLevel} />
              <Mini
                label="Impact"
                value={formatEUR(c.financialImpactEUR)}
              />
              <Mini label="Status" value={c.status.replace("_", " ")} />
              <Mini
                label="SLA deadline"
                value={
                  c.slaDeadline
                    ? new Date(c.slaDeadline).toLocaleString(undefined, {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : "—"
                }
              />
            </div>
            {c.riskBreakdown && (
              <div className="mt-4">
                <RiskBreakdown breakdown={c.riskBreakdown} />
              </div>
            )}
            {c.confidenceTrend && c.confidenceTrend.length > 1 && (
              <div className="mt-4">
                <div className="flex items-center justify-between mb-1">
                  <div className="text-xs uppercase tracking-widest text-ink-dim flex items-center gap-1">
                    <History className="w-3 h-3" />
                    Confidence trend
                  </div>
                  <div className="text-[10px] text-ink-dim font-mono">
                    {c.confidenceTrend.length} points
                  </div>
                </div>
                <ConfidenceTrend points={c.confidenceTrend} />
              </div>
            )}
            {c.similarCases && c.similarCases.length > 0 && (
              <div className="mt-4">
                <div className="text-xs uppercase tracking-widest text-ink-dim mb-1.5">
                  Similar past cases
                </div>
                <ul className="space-y-1.5">
                  {c.similarCases.map((sc) => (
                    <li
                      key={sc.id}
                      className="rounded-md border border-border bg-bg-subtle/60 px-2 py-1.5"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-xs text-ink truncate">
                          {sc.title}
                        </span>
                        <span className="text-[10px] font-mono text-ink-dim shrink-0">
                          {Math.round(sc.similarity * 100)}% match
                        </span>
                      </div>
                      <div className="text-[11px] text-ink-muted mt-0.5 leading-snug">
                        {sc.outcome}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Section>
        )}

        {tab === "form" && (
          <Section title="">
            <AdaptiveForm caseId={c.id} />
          </Section>
        )}

        {tab === "contract" && (
          <Section title="">
            <ContractPanel caseId={c.id} />
          </Section>
        )}

        {tab === "mesh" && (
          <div className="flex-1 min-h-0 rounded-lg border border-border bg-bg-panel/60 overflow-hidden">
            <TaskMesh caseId={c.id} />
          </div>
        )}

        {tab === "actions" && <ActionPanel caseId={c.id} />}

        {tab === "intelligence" && <IntelligencePanel caseId={c.id} />}

        {tab === "activity" && (
          <div className="flex-1 min-h-0">
            <ActivityLog caseId={c.id} />
          </div>
        )}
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
    <section className="rounded-lg border border-border bg-bg-panel/60 p-4">
      {title && (
        <div className="text-xs uppercase tracking-widest text-ink-dim mb-2">
          {title}
        </div>
      )}
      {children}
    </section>
  );
}

function Mini({ label, value }: { label: string; value: string | undefined }) {
  return (
    <div className="rounded-md bg-bg-subtle/60 border border-border px-2 py-1.5">
      <div className="text-[10px] uppercase tracking-widest text-ink-dim">
        {label}
      </div>
      <div className="text-sm font-mono text-ink truncate">{value ?? "—"}</div>
    </div>
  );
}
