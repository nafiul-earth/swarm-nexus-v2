"use client";

import { useMemo } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Gauge,
  Users,
  BookOpen,
  FileText,
} from "lucide-react";
import clsx from "clsx";
import PageHeader from "@/components/PageHeader";
import Pill from "@/components/Pill";
import { useStore } from "@/lib/store";
import { SUBJECT_MATTER_EXPERTS } from "@/lib/planData";
import type { KnowledgeStatus } from "@/lib/types";
import { SAMPLE_ORGANIZATION } from "@/lib/mockData";

// =============================================================
// /knowledge — flat enterprise view of policies, KPIs, knowledge
// rules, and SMEs. Aggregates across every process.
// =============================================================

type Tab = "policies" | "kpis" | "knowledge" | "smes";

export default function KnowledgePage() {
  const processes = useStore((s) => s.processes);
  const policyPacks = useStore((s) => s.policyPacks);

  const policies = useMemo(() => {
    const rows: Array<{
      id: string;
      rule: string;
      severity: "info" | "warn" | "hard";
      processName: string;
      processId: string;
      status: KnowledgeStatus;
      ageDays: number;
      team: string;
    }> = [];
    for (const p of processes) {
      for (const po of p.policies) {
        rows.push({
          id: `${p.id}-${po.id}`,
          rule: po.rule,
          severity: po.severity,
          processName: p.name,
          processId: p.id,
          status: "parsed",
          ageDays: 14,
          team: p.domain,
        });
      }
    }
    // Pack-level policies
    for (const pack of policyPacks) {
      for (const po of pack.policies ?? []) {
        rows.push({
          id: `${pack.id}-${po.id}`,
          rule: po.rule,
          severity: po.severity,
          processName: `${pack.name} (pack)`,
          processId: "",
          status: pack.status === "preview" ? "draft" : "parsed",
          ageDays: 8,
          team: pack.domain,
        });
      }
    }
    return rows;
  }, [processes, policyPacks]);

  const kpis = useMemo(() => {
    return processes.flatMap((p) =>
      p.kpis.map((k) => ({
        id: `${p.id}-${k.id}`,
        name: k.name,
        target: k.target,
        processName: p.name,
        processId: p.id,
        status: "parsed" as KnowledgeStatus,
        ageDays: 14,
        team: p.domain,
      }))
    );
  }, [processes]);

  const knowledge = useMemo(() => {
    return processes.flatMap((p) =>
      p.knowledge.map((k) => ({
        id: `${p.id}-${k.id}`,
        trigger: k.trigger,
        processName: p.name,
        processId: p.id,
        status: "parsed" as KnowledgeStatus,
        ageDays: 30,
        team: p.domain,
      }))
    );
  }, [processes]);

  return (
    <>
      <PageHeader
        eyebrow={`${SAMPLE_ORGANIZATION.name} · Knowledge the agents use`}
        title="Knowledge"
        subtitle="Policies, KPIs, knowledge rules, and SME inputs the intelligence layer has captured. Gaps mean it will switch to elicitation next time."
        right={
          <div className="flex items-center gap-1.5 flex-wrap justify-end">
            <Pill tone="info">{policies.length} policies</Pill>
            <Pill tone="ok">{kpis.length} KPIs</Pill>
            <Pill tone="violet">{knowledge.length} rules</Pill>
            <Pill tone="warn">{SUBJECT_MATTER_EXPERTS.length} SMEs</Pill>
          </div>
        }
      />

      <div className="p-6 max-w-[1500px] space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Section
            title="Policies"
            icon={<ShieldCheck className="w-3.5 h-3.5 text-signal-warn" />}
            count={policies.length}
            cta={{ href: "/policy-packs", label: "Add policy pack +" }}
          >
            <ul className="divide-y divide-border">
              {policies.map((p) => (
                <li key={p.id}>
                  <RowKnowledge
                    primary={p.rule}
                    metaLeft={`${p.processName} · referenced in ${p.team}`}
                    age={p.ageDays}
                    team={p.severity}
                    status={p.status}
                  />
                </li>
              ))}
              {policies.length === 0 && <Empty />}
            </ul>
          </Section>

          <Section
            title="KPIs & weights"
            icon={<Gauge className="w-3.5 h-3.5 text-signal-ok" />}
            count={kpis.length}
            cta={{ href: "/processes", label: "Add KPI +" }}
          >
            <ul className="divide-y divide-border">
              {kpis.map((k) => (
                <li key={k.id}>
                  <RowKnowledge
                    primary={k.name}
                    metaLeft={`${k.processName}${k.target ? ` · target ${k.target}` : ""}`}
                    age={k.ageDays}
                    team={k.team}
                    status={k.status}
                  />
                </li>
              ))}
              {kpis.length === 0 && <Empty />}
            </ul>
          </Section>
        </div>

        <Section
          title="Knowledge rules"
          icon={<BookOpen className="w-3.5 h-3.5 text-signal-violet" />}
          count={knowledge.length}
        >
          <ul className="divide-y divide-border">
            {knowledge.map((k) => (
              <li key={k.id}>
                <RowKnowledge
                  primary={k.trigger}
                  metaLeft={k.processName}
                  age={k.ageDays}
                  team={k.team}
                  status={k.status}
                />
              </li>
            ))}
            {knowledge.length === 0 && <Empty />}
          </ul>
        </Section>

        <Section
          title="Subject-matter experts"
          icon={<Users className="w-3.5 h-3.5 text-signal-info" />}
          count={SUBJECT_MATTER_EXPERTS.length}
          cta={{ href: "#", label: "Invite SME +" }}
        >
          <ul className="divide-y divide-border">
            {SUBJECT_MATTER_EXPERTS.map((s) => (
              <li key={s.id}>
                <RowKnowledge
                  primary={`${s.name} — ${s.role}`}
                  metaLeft={s.context}
                  age={s.ageDays}
                  team={s.team}
                  status={s.status}
                />
              </li>
            ))}
          </ul>
        </Section>

        <div className="rounded-lg border border-border bg-bg-panel/40 p-4 text-xs text-ink-muted leading-relaxed max-w-3xl">
          <div className="text-[10px] uppercase tracking-widest text-ink-dim mb-1">
            How elicitation flows back here
          </div>
          When the intelligence layer elicits a new constraint, KPI weight, or
          SME input on any case, it lands in this knowledge base. Future cases
          re-use it — every elicitation gets faster and the system spends less
          time interviewing the same teams.
        </div>
      </div>
    </>
  );
}

// ---------- subcomponents ----------

function Section({
  title,
  icon,
  count,
  cta,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  count: number;
  cta?: { href: string; label: string };
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-lg border border-border bg-bg-panel/60">
      <header className="flex items-center justify-between px-4 py-2.5 border-b border-border">
        <div className="flex items-center gap-2">
          {icon}
          <span className="text-sm font-semibold tracking-tight">{title}</span>
          <span className="text-[11px] font-mono text-ink-dim">{count}</span>
        </div>
        {cta && (
          <Link
            href={cta.href}
            className="text-xs text-accent-glow hover:underline"
          >
            {cta.label}
          </Link>
        )}
      </header>
      {children}
    </section>
  );
}

function RowKnowledge({
  primary,
  metaLeft,
  age,
  team,
  status,
}: {
  primary: string;
  metaLeft?: string;
  age: number;
  team: string;
  status: KnowledgeStatus;
}) {
  return (
    <div className="grid grid-cols-12 items-center gap-3 px-4 py-2.5 hover:bg-bg-subtle/40">
      <div className="col-span-12 md:col-span-7 min-w-0">
        <div className="text-sm text-ink leading-snug">{primary}</div>
        {metaLeft && (
          <div className="text-[11px] text-ink-dim mt-0.5 truncate">
            {metaLeft}
          </div>
        )}
      </div>
      <div className="col-span-6 md:col-span-3 text-[11px] text-ink-dim font-mono">
        {age}d · {team}
      </div>
      <div className="col-span-6 md:col-span-2 flex justify-end">
        <StatusPill status={status} />
      </div>
    </div>
  );
}

function StatusPill({ status }: { status: KnowledgeStatus }) {
  if (status === "parsed") return <Pill tone="ok">PARSED</Pill>;
  if (status === "gap") return <Pill tone="warn">GAP</Pill>;
  return <Pill tone="info">DRAFT</Pill>;
}

function Empty() {
  return (
    <li className="px-4 py-4 text-xs text-ink-dim italic">No entries.</li>
  );
}
