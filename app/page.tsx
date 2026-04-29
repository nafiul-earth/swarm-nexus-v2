"use client";

import Link from "next/link";
import {
  Network,
  Briefcase,
  ArrowUpRight,
  AlertTriangle,
  ShieldCheck,
  Activity,
  Plus,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { SAMPLE_ORGANIZATION } from "@/lib/mockData";
import { formatEUR, formatPct, formatTimeAgo } from "@/lib/format";
import PageHeader from "@/components/PageHeader";
import Pill from "@/components/Pill";
import ConfidenceMeter from "@/components/ConfidenceMeter";

export default function DashboardPage() {
  const processes = useStore((s) => s.processes);
  const cases = useStore((s) => s.cases);

  const openCases = cases.filter((c) => c.status !== "resolved");
  const totalImpact = openCases.reduce(
    (acc, c) => acc + (c.financialImpactEUR ?? 0),
    0
  );
  const totalActions = cases.reduce(
    (acc, c) => acc + c.pendingActions.filter((a) => !a.resolved).length,
    0
  );

  return (
    <>
      <PageHeader
        eyebrow={SAMPLE_ORGANIZATION.name}
        title="Decision Mesh dashboard"
        subtitle={`${SAMPLE_ORGANIZATION.description ?? ""} Processes define decision logic. Cases evolve dynamically. The mesh coordinates execution across systems and humans.`}
        right={
          <div className="flex items-center gap-2">
            <Link
              href="/processes/new"
              className="inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-md bg-signal-violet/15 border border-signal-violet/30 text-signal-violet"
            >
              <Plus className="w-3 h-3" />
              New process
            </Link>
            <Link
              href="/cases"
              className="text-xs px-3 py-1.5 rounded-md bg-accent/15 border border-accent/30 text-accent-glow hover:bg-accent/25"
            >
              Open cases
            </Link>
          </div>
        }
      />

      <div className="p-6 space-y-8 max-w-[1400px]">
        {/* KPIs */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <Stat
            label="Open cases"
            value={String(openCases.length)}
            icon={<Briefcase className="w-3.5 h-3.5" />}
          />
          <Stat
            label="Pending human actions"
            value={String(totalActions)}
            tone="warn"
            icon={<AlertTriangle className="w-3.5 h-3.5" />}
          />
          <Stat
            label="At-risk impact"
            value={formatEUR(totalImpact)}
            tone="danger"
            icon={<Activity className="w-3.5 h-3.5" />}
          />
          <Stat
            label="Processes deployed"
            value={String(processes.length)}
            icon={<Network className="w-3.5 h-3.5" />}
          />
        </section>

        {/* Processes */}
        <section>
          <SectionHeader
            title="Processes"
            subtitle="design-time — goals, KPIs, policies, knowledge"
            href="/processes"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
            {processes.map((p) => (
              <Link
                key={p.id}
                href={`/processes/${p.id}`}
                className="group rounded-lg border border-border bg-bg-panel/60 hover:border-accent/40 p-4 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[10px] uppercase tracking-widest text-ink-dim">
                      {p.domain}
                    </div>
                    <div className="text-base font-semibold tracking-tight">
                      {p.name}
                    </div>
                    <p className="text-xs text-ink-muted mt-1 leading-snug">
                      {p.description}
                    </p>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-ink-dim group-hover:text-accent-glow shrink-0" />
                </div>
                <div className="grid grid-cols-5 gap-2 mt-4">
                  <MiniStat label="Goals" value={p.goals.length} />
                  <MiniStat label="KPIs" value={p.kpis.length} />
                  <MiniStat label="Policies" value={p.policies.length} />
                  <MiniStat label="Knowledge" value={p.knowledge.length} />
                  <MiniStat label="Workers" value={p.workers.length} />
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Cases */}
        <section>
          <SectionHeader
            title="Active cases"
            subtitle="runtime — adaptive, contract-based, human-in-the-loop"
            href="/cases"
          />
          <div className="rounded-lg border border-border bg-bg-panel/60 mt-3 divide-y divide-border">
            {cases.length === 0 && (
              <div className="px-4 py-6 text-sm text-ink-dim italic">
                No cases yet.
              </div>
            )}
            {cases.map((c) => {
              const proc = processes.find((p) => p.id === c.processId);
              const open = c.pendingActions.filter((a) => !a.resolved).length;
              return (
                <Link
                  key={c.id}
                  href={`/cases/${c.id}`}
                  className="grid grid-cols-12 items-center gap-3 px-4 py-3 hover:bg-bg-subtle/40 transition-colors"
                >
                  <div className="col-span-12 md:col-span-5 min-w-0">
                    <div className="flex items-center gap-2">
                      <RiskDot level={c.riskLevel} />
                      <span className="text-sm text-ink truncate font-medium">
                        {c.title}
                      </span>
                    </div>
                    <div className="text-[11px] text-ink-dim mt-0.5">
                      {proc?.name} · opened {formatTimeAgo(c.createdAt)}
                    </div>
                  </div>
                  <div className="col-span-6 md:col-span-2">
                    <Pill
                      tone={
                        c.status === "open"
                          ? "warn"
                          : c.status === "in_progress"
                          ? "info"
                          : "ok"
                      }
                    >
                      {c.status.replace("_", " ")}
                    </Pill>
                  </div>
                  <div className="col-span-3 md:col-span-2">
                    <span className="text-sm text-ink font-mono">
                      {formatEUR(c.financialImpactEUR)}
                    </span>
                  </div>
                  <div className="col-span-3 md:col-span-2">
                    {open > 0 ? (
                      <Pill tone="warn">
                        <ShieldCheck className="w-3 h-3" />
                        {open} action{open > 1 ? "s" : ""}
                      </Pill>
                    ) : (
                      <span className="text-[11px] text-ink-dim">—</span>
                    )}
                  </div>
                  <div className="hidden md:flex md:col-span-1 justify-end">
                    <ConfidenceMeter value={c.confidence} size="sm" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </>
  );
}

function Stat({
  label,
  value,
  tone = "neutral",
  icon,
}: {
  label: string;
  value: string;
  tone?: "neutral" | "warn" | "danger";
  icon?: React.ReactNode;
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

function MiniStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-md bg-bg-subtle/60 border border-border px-2 py-1.5">
      <div className="text-[10px] uppercase tracking-widest text-ink-dim">
        {label}
      </div>
      <div className="text-sm font-mono text-ink">{value}</div>
    </div>
  );
}

function SectionHeader({
  title,
  subtitle,
  href,
}: {
  title: string;
  subtitle?: string;
  href?: string;
}) {
  return (
    <div className="flex items-end justify-between">
      <div>
        <h2 className="text-base font-semibold tracking-tight">{title}</h2>
        {subtitle && (
          <p className="text-[11px] text-ink-dim mt-0.5">{subtitle}</p>
        )}
      </div>
      {href && (
        <Link
          href={href}
          className="text-xs text-ink-muted hover:text-accent-glow inline-flex items-center gap-1"
        >
          View all <ArrowUpRight className="w-3 h-3" />
        </Link>
      )}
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
  return (
    <span
      className={`inline-block w-2 h-2 rounded-full ${tone} shrink-0`}
      title={level}
    />
  );
}
