"use client";

import Link from "next/link";
import {
  AlertTriangle,
  TrendingDown,
  ShieldCheck,
  GaugeCircle,
} from "lucide-react";
import { useStore } from "@/lib/store";
import PageHeader from "@/components/PageHeader";
import Pill from "@/components/Pill";
import ConfidenceMeter from "@/components/ConfidenceMeter";
import ConfidenceTrend from "@/components/ConfidenceTrend";
import RiskBreakdown from "@/components/RiskBreakdown";
import { formatEUR, formatPct, formatTimeAgo } from "@/lib/format";

export default function ExecutivePage() {
  const cases = useStore((s) => s.cases);
  const processes = useStore((s) => s.processes);

  const open = cases.filter((c) => c.status !== "resolved");
  const totalImpact = open.reduce(
    (acc, c) => acc + (c.financialImpactEUR ?? 0),
    0
  );
  const avgConfidence =
    open.length === 0
      ? 0
      : open.reduce((acc, c) => acc + c.confidence, 0) / open.length;
  const totalActions = cases.reduce(
    (acc, c) => acc + c.pendingActions.filter((a) => !a.resolved).length,
    0
  );
  const slaAtRisk = open.filter(
    (c) => c.riskLevel === "critical" || c.riskLevel === "high"
  ).length;

  return (
    <>
      <PageHeader
        eyebrow="Executive view"
        title="Decision posture"
        subtitle="SLA risk · financial exposure · open decisions · system confidence"
      />
      <div className="p-6 space-y-6 max-w-[1400px]">
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <Stat
            icon={<AlertTriangle className="w-3.5 h-3.5" />}
            label="SLA at risk"
            value={String(slaAtRisk)}
            tone="warn"
          />
          <Stat
            icon={<TrendingDown className="w-3.5 h-3.5" />}
            label="Financial exposure"
            value={formatEUR(totalImpact)}
            tone="danger"
          />
          <Stat
            icon={<ShieldCheck className="w-3.5 h-3.5" />}
            label="Open decisions"
            value={String(totalActions)}
            tone="warn"
          />
          <Stat
            icon={<GaugeCircle className="w-3.5 h-3.5" />}
            label="Avg confidence"
            value={formatPct(avgConfidence)}
          />
        </section>

        {/* Risk decomposition + confidence trend per case */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {open
            .filter((c) => c.riskBreakdown || (c.confidenceTrend && c.confidenceTrend.length > 1))
            .map((c) => (
              <div
                key={c.id}
                className="rounded-lg border border-border bg-bg-panel/60 p-4"
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <div className="text-sm font-semibold tracking-tight">
                      {c.title}
                    </div>
                    <div className="text-[11px] text-ink-dim">
                      {processes.find((p) => p.id === c.processId)?.name}
                    </div>
                  </div>
                  <Pill
                    tone={
                      c.riskLevel === "critical"
                        ? "danger"
                        : c.riskLevel === "high"
                        ? "warn"
                        : "info"
                    }
                  >
                    {c.riskLevel}
                  </Pill>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {c.riskBreakdown && (
                    <RiskBreakdown breakdown={c.riskBreakdown} />
                  )}
                  {c.confidenceTrend && c.confidenceTrend.length > 1 && (
                    <div>
                      <div className="text-xs uppercase tracking-widest text-ink-dim mb-1">
                        Confidence trend
                      </div>
                      <ConfidenceTrend points={c.confidenceTrend} />
                    </div>
                  )}
                </div>
              </div>
            ))}
        </section>

        {/* Per-case executive table */}
        <section className="rounded-lg border border-border bg-bg-panel/60">
          <header className="px-4 py-3 border-b border-border flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold tracking-tight">
                Cases — executive lens
              </div>
              <div className="text-[11px] text-ink-dim">
                Goal alignment, financial impact, open decisions
              </div>
            </div>
            <span className="text-[11px] font-mono text-ink-dim">
              {open.length} open
            </span>
          </header>

          <div className="grid grid-cols-12 px-4 py-2 text-[10px] uppercase tracking-widest text-ink-dim border-b border-border">
            <div className="col-span-4">Case</div>
            <div className="col-span-2">Risk</div>
            <div className="col-span-2">Exposure</div>
            <div className="col-span-2">Open actions</div>
            <div className="col-span-2 text-right">Confidence</div>
          </div>

          <ul className="divide-y divide-border">
            {open.map((c) => {
              const proc = processes.find((p) => p.id === c.processId);
              const openActions = c.pendingActions.filter(
                (a) => !a.resolved
              ).length;
              return (
                <li key={c.id}>
                  <Link
                    href={`/cases/${c.id}`}
                    className="grid grid-cols-12 items-center px-4 py-3 hover:bg-bg-subtle/40"
                  >
                    <div className="col-span-4 min-w-0">
                      <div className="text-sm text-ink truncate font-medium">
                        {c.title}
                      </div>
                      <div className="text-[11px] text-ink-dim mt-0.5">
                        {proc?.name} · opened {formatTimeAgo(c.createdAt)}
                      </div>
                    </div>
                    <div className="col-span-2">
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
                        {c.riskLevel}
                      </Pill>
                    </div>
                    <div className="col-span-2 text-sm font-mono">
                      {formatEUR(c.financialImpactEUR)}
                    </div>
                    <div className="col-span-2">
                      {openActions > 0 ? (
                        <Pill tone="warn">{openActions} pending</Pill>
                      ) : (
                        <span className="text-[11px] text-ink-dim">—</span>
                      )}
                    </div>
                    <div className="col-span-2 flex justify-end">
                      <ConfidenceMeter value={c.confidence} size="sm" />
                    </div>
                  </Link>
                </li>
              );
            })}
            {open.length === 0 && (
              <li className="px-4 py-6 text-sm text-ink-dim italic">
                No open cases.
              </li>
            )}
          </ul>
        </section>
      </div>
    </>
  );
}

function Stat({
  icon,
  label,
  value,
  tone = "neutral",
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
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
