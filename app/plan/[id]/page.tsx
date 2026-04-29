"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronRight,
  Cpu,
  ListChecks,
  Sparkles,
  Target,
} from "lucide-react";
import clsx from "clsx";
import PageHeader from "@/components/PageHeader";
import Pill from "@/components/Pill";
import { useStore } from "@/lib/store";
import { CASE_PLANS } from "@/lib/planData";
import type { CasePlan, PlanKpiImpact } from "@/lib/types";
import { formatPct } from "@/lib/format";

// =============================================================
// /plan/[id] — Plan mode page
// 3 plan alternatives per case, with score, KPI impacts, agent
// reasoning, and Approve / Switch / Influence controls.
// =============================================================

export default function PlanPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id as string;
  const c = useStore((s) => s.cases.find((x) => x.id === id));
  const proc = useStore((s) =>
    s.processes.find((p) => p.id === c?.processId)
  );

  const plans = useMemo(
    () => CASE_PLANS.filter((p) => p.caseId === id),
    [id]
  );

  const [approvedId, setApprovedId] = useState<string | null>(null);
  const [reasoningFor, setReasoningFor] = useState<string | null>(null);

  if (!c) {
    if (typeof window !== "undefined") notFound();
    return null;
  }

  if (plans.length === 0) {
    return (
      <>
        <PageHeader
          eyebrow="Plan mode"
          title={c.title}
          subtitle="No plan alternatives generated for this case yet."
          right={
            <Link
              href={`/cases/${c.id}`}
              className="inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-md border border-border text-ink-muted hover:text-ink"
            >
              <ArrowLeft className="w-3 h-3" />
              Back to case
            </Link>
          }
        />
      </>
    );
  }

  const recommended = plans.find((p) => p.status === "recommended");
  const weights = (recommended ?? plans[0]).impacts.map((i) => i.kpi);

  return (
    <>
      <PageHeader
        eyebrow={`Plan mode · ${proc?.name ?? "Case"}`}
        title={c.title}
        subtitle="Three plans against current KPI weights. Approve the recommended plan, switch alternatives, or open agent reasoning."
        right={
          <div className="flex items-center gap-2">
            <Link
              href={`/cases/${c.id}`}
              className="inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-md border border-border text-ink-muted hover:text-ink"
            >
              <ArrowLeft className="w-3 h-3" />
              Back to case
            </Link>
            <Link
              href={`/replay/${c.id}`}
              className="inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-md border border-border text-ink-muted hover:text-ink"
            >
              Open replay →
            </Link>
          </div>
        }
      />

      <div className="p-6 max-w-[1500px] space-y-4">
        {/* Goal header band */}
        <section className="rounded-lg border border-border bg-bg-panel/60 p-4">
          <div className="flex items-baseline justify-between gap-3 flex-wrap">
            <div>
              <div className="text-[10px] uppercase tracking-widest text-ink-dim">
                Goal
              </div>
              <div className="text-base font-semibold tracking-tight">
                {c.contract.goal}
              </div>
              <div className="text-[11px] text-ink-dim mt-1 flex items-center gap-1.5 flex-wrap">
                <span>KPI weights:</span>
                {(recommended ?? plans[0]).impacts.map((i, idx) => (
                  <span key={i.kpi}>
                    <span className="text-ink">{i.kpi}</span>{" "}
                    <span className="font-mono">{i.weight.toFixed(2)}</span>
                    {idx < (recommended ?? plans[0]).impacts.length - 1 && " · "}
                  </span>
                ))}
              </div>
            </div>
            <Link
              href={`/cases/${c.id}`}
              className="inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-md bg-accent/15 border border-accent/30 text-accent-glow"
            >
              Open live view
              <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
        </section>

        {/* Three plans */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-3">
          {plans.map((plan) => (
            <PlanCard
              key={plan.id}
              plan={plan}
              approved={approvedId === plan.id}
              onApprove={() => setApprovedId(plan.id)}
              onSeeReasoning={() => setReasoningFor(plan.id)}
            />
          ))}
        </section>

        {approvedId && (
          <div className="rounded-md border border-signal-ok/40 bg-signal-ok/10 px-3 py-2 text-sm text-signal-ok inline-flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            Approved (demo): {plans.find((p) => p.id === approvedId)?.title}
          </div>
        )}

        {reasoningFor && (
          <ReasoningOverlay
            plan={plans.find((p) => p.id === reasoningFor)!}
            onClose={() => setReasoningFor(null)}
          />
        )}
      </div>
    </>
  );
}

// ---------- plan card ----------

function PlanCard({
  plan,
  approved,
  onApprove,
  onSeeReasoning,
}: {
  plan: CasePlan;
  approved: boolean;
  onApprove: () => void;
  onSeeReasoning: () => void;
}) {
  const isRec = plan.status === "recommended";
  return (
    <article
      className={clsx(
        "rounded-lg border p-4 flex flex-col gap-3 transition-colors",
        isRec
          ? "border-signal-ok/40 bg-signal-ok/5"
          : "border-border bg-bg-panel/60"
      )}
    >
      <header
        className={clsx(
          "flex items-center justify-between gap-3 -mt-1 -mx-1 mb-1 px-1 py-1 border-b",
          isRec ? "border-signal-ok/30" : "border-border"
        )}
      >
        <Pill tone={isRec ? "ok" : "info"}>
          {isRec ? "RECOMMENDED" : "ALTERNATIVE"}
        </Pill>
        <span className="text-2xl font-semibold tracking-tight text-accent-glow font-mono">
          {plan.score.toFixed(2)}
        </span>
      </header>

      <div>
        <div className="text-base font-semibold tracking-tight">
          {plan.label} · {plan.title}
        </div>
        <p className="text-xs text-ink-muted leading-snug mt-1">
          {plan.description}
        </p>
      </div>

      {/* Impact band */}
      <div className="space-y-1.5">
        <div className="text-[10px] uppercase tracking-widest text-ink-dim">
          Impact on your KPIs
        </div>
        <ul className="divide-y divide-border rounded-md border border-border bg-bg-subtle/40">
          {plan.impacts.map((im) => (
            <li key={im.kpi}>
              <ImpactRow impact={im} />
            </li>
          ))}
        </ul>
      </div>

      {/* Footer actions */}
      <footer className="flex items-center justify-between gap-2 mt-auto pt-2 flex-wrap">
        {isRec ? (
          <button
            onClick={onApprove}
            disabled={approved}
            className={clsx(
              "inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-md border",
              approved
                ? "border-signal-ok/40 bg-signal-ok/15 text-signal-ok cursor-default"
                : "bg-accent/20 hover:bg-accent/30 border-accent/40 text-accent-glow"
            )}
          >
            {approved ? <Check className="w-3 h-3" /> : null}
            {approved ? "Approved" : "Approve plan"}
          </button>
        ) : (
          <button
            onClick={onApprove}
            className="text-xs px-3 py-1.5 rounded-md border border-border bg-bg-subtle text-ink-muted hover:text-ink"
          >
            Switch to this plan
          </button>
        )}
        <div className="flex items-center gap-1.5">
          <button
            disabled
            title="Demo only"
            className="text-xs text-accent-glow opacity-80"
          >
            Influence
          </button>
          <span className="text-ink-dim text-[11px]">·</span>
          <button
            onClick={onSeeReasoning}
            className="inline-flex items-center gap-1 text-xs text-accent-glow hover:underline"
          >
            <Sparkles className="w-3 h-3" />
            See agent reasoning
          </button>
        </div>
      </footer>
    </article>
  );
}

function ImpactRow({ impact }: { impact: PlanKpiImpact }) {
  const toneClass =
    impact.variantTone === "ok"
      ? "text-signal-ok"
      : impact.variantTone === "warn"
      ? "text-signal-warn"
      : impact.variantTone === "danger"
      ? "text-signal-danger"
      : impact.variantTone === "info"
      ? "text-signal-info"
      : "text-ink-muted";
  return (
    <div className="grid grid-cols-12 items-center gap-2 px-2 py-2">
      <div className="col-span-5 min-w-0">
        <div className="text-xs text-ink truncate">{impact.kpi}</div>
        {impact.caption && (
          <div className="text-[10px] text-ink-dim truncate">{impact.caption}</div>
        )}
      </div>
      <div className="col-span-2">
        <span className="inline-block text-[10px] px-1.5 py-0.5 rounded bg-bg-panel border border-border text-ink-muted font-mono">
          {impact.weight.toFixed(2)}
        </span>
      </div>
      <div className="col-span-5 text-right">
        <div className={clsx("text-xs font-mono", toneClass)}>
          {impact.value}
        </div>
        <div className={clsx("text-[10px] font-mono", toneClass)}>
          {impact.variantText}
        </div>
      </div>
    </div>
  );
}

// ---------- reasoning overlay ----------

function ReasoningOverlay({
  plan,
  onClose,
}: {
  plan: CasePlan;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-xl bg-bg-panel border border-border rounded-lg p-5">
        <header className="flex items-start justify-between gap-3 mb-3">
          <div>
            <div className="text-[10px] uppercase tracking-widest text-ink-dim flex items-center gap-1">
              <Cpu className="w-3 h-3 text-accent-glow" />
              Agent reasoning
            </div>
            <div className="text-sm font-semibold tracking-tight">
              {plan.label} · {plan.title}
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-ink-dim hover:text-ink text-xs"
          >
            close
          </button>
        </header>
        <div className="rounded-md border border-border bg-bg-subtle/60 p-3">
          <div className="text-[10px] uppercase tracking-widest text-ink-dim mb-1.5 flex items-center gap-1">
            <ListChecks className="w-3 h-3" />
            Why this plan
          </div>
          <ul className="space-y-1.5">
            {plan.reasoning.map((r, i) => (
              <li key={i} className="text-sm text-ink-muted flex items-start gap-2">
                <span className="mt-1.5 w-1 h-1 rounded-full bg-accent shrink-0" />
                <span>{r}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-3 text-[11px] text-ink-dim">
          Score{" "}
          <span className="text-accent-glow font-mono">{plan.score.toFixed(2)}</span>{" "}
          · target KPI weights inherited from the case contract.
        </div>
      </div>
    </div>
  );
}
