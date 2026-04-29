"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Network,
  CheckCircle2,
  Clock,
  Pause,
  Lock,
  ArrowRight,
  Cpu,
  FileText,
  Hash,
  Plus,
  Sparkles,
} from "lucide-react";
import clsx from "clsx";
import PageHeader from "@/components/PageHeader";
import Pill from "@/components/Pill";
import { PARTNERS } from "@/lib/continuum";
import type { Partner, PartnerOnboardingPhaseRun } from "@/lib/types";
import { formatTimeAgo } from "@/lib/format";
import { SAMPLE_ORGANIZATION } from "@/lib/mockData";

// =============================================================
// /partners — Universal Translation Cortex
// Each partner is an onboarding "run" with 6 phases. Mirrors the
// Use Case 1 wedge: 6 weeks (legacy) → 3 days (Continuum).
// =============================================================

export default function PartnersPage() {
  const [selectedId, setSelectedId] = useState<string>(PARTNERS[0].id);
  const partner = PARTNERS.find((p) => p.id === selectedId)!;

  const aggregates = useMemo(() => {
    const live = PARTNERS.filter((p) =>
      p.phases.some((ph) => ph.status === "running" || ph.status === "manual-hold")
    );
    const liveDone = PARTNERS.filter((p) =>
      p.phases.every((ph) => ph.status === "success")
    );
    const totalSavings = PARTNERS.reduce(
      (acc, p) => acc + (p.legacyDays - p.continuumDays),
      0
    );
    const avgLegacy =
      PARTNERS.reduce((acc, p) => acc + p.legacyDays, 0) / PARTNERS.length;
    const avgContinuum =
      PARTNERS.reduce((acc, p) => acc + p.continuumDays, 0) / PARTNERS.length;
    return {
      live: live.length,
      liveDone: liveDone.length,
      totalSavings,
      avgLegacy,
      avgContinuum,
      multiple: avgContinuum > 0 ? avgLegacy / avgContinuum : 0,
    };
  }, []);

  return (
    <>
      <PageHeader
        eyebrow={`${SAMPLE_ORGANIZATION.name} · Universal Translation Cortex`}
        title="Partner onboarding board"
        subtitle="Foundation model that ingests every partner format and machine protocol — no hand-coded maps, no MDM project upfront."
        right={
          <button
            disabled
            className="inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-md border border-accent/30 bg-accent/10 text-accent-glow opacity-80"
            title="Demo only"
          >
            <Plus className="w-3 h-3" />
            Onboard new partner
          </button>
        }
      />

      <div className="p-6 space-y-5 max-w-[1400px]">
        {/* Wedge stats */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <Stat
            label="Partners in onboarding"
            value={String(PARTNERS.length)}
            sub={`${aggregates.live} active · ${aggregates.liveDone} live`}
          />
          <Stat
            label="Avg legacy onboarding"
            value={`${aggregates.avgLegacy.toFixed(0)} days`}
            sub="hand-coded EDI maps + ping-pong"
            tone="warn"
          />
          <Stat
            label="Avg Continuum onboarding"
            value={`${aggregates.avgContinuum.toFixed(0)} days`}
            sub="schema inferred + signed map"
            tone="ok"
          />
          <Stat
            label="Speed multiplier"
            value={`${aggregates.multiple.toFixed(0)}×`}
            sub={`${aggregates.totalSavings} engineer-days saved across this batch`}
            tone="accent"
          />
        </section>

        <div className="grid grid-cols-12 gap-3">
          {/* Partner list */}
          <aside className="col-span-12 md:col-span-4">
            <section className="rounded-lg border border-border bg-bg-panel/60">
              <header className="px-3 py-2 border-b border-border">
                <div className="text-[10px] uppercase tracking-widest text-ink-dim">
                  Partners
                </div>
                <div className="text-sm font-semibold tracking-tight">
                  {PARTNERS.length} in flight
                </div>
              </header>
              <ul className="divide-y divide-border">
                {PARTNERS.map((p) => (
                  <li key={p.id}>
                    <PartnerRow
                      partner={p}
                      selected={selectedId === p.id}
                      onClick={() => setSelectedId(p.id)}
                    />
                  </li>
                ))}
              </ul>
            </section>
          </aside>

          {/* Detail */}
          <section className="col-span-12 md:col-span-8">
            <PartnerDetail partner={partner} />
          </section>
        </div>
      </div>
    </>
  );
}

function Stat({
  label,
  value,
  sub,
  tone = "neutral",
}: {
  label: string;
  value: string;
  sub?: string;
  tone?: "neutral" | "warn" | "ok" | "accent";
}) {
  const toneClass =
    tone === "warn"
      ? "text-signal-warn"
      : tone === "ok"
      ? "text-signal-ok"
      : tone === "accent"
      ? "text-accent-glow"
      : "text-ink";
  return (
    <div className="rounded-lg border border-border bg-bg-panel/60 p-4">
      <div className="text-[10px] uppercase tracking-widest text-ink-dim">
        {label}
      </div>
      <div className={`mt-1 text-2xl font-semibold tracking-tight ${toneClass}`}>
        {value}
      </div>
      {sub && (
        <div className="text-[11px] text-ink-dim mt-1 leading-snug">{sub}</div>
      )}
    </div>
  );
}

function PartnerRow({
  partner,
  selected,
  onClick,
}: {
  partner: Partner;
  selected: boolean;
  onClick: () => void;
}) {
  const live = partner.phases.every((p) => p.status === "success");
  const blocked = partner.phases.some((p) => p.status === "manual-hold");
  const inflight = !live;
  return (
    <button
      onClick={onClick}
      className={clsx(
        "w-full text-left px-3 py-2.5 transition-colors",
        selected
          ? "bg-accent/10"
          : "hover:bg-bg-subtle/40"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="text-sm text-ink font-medium truncate">{partner.name}</div>
          <div className="text-[11px] text-ink-dim mt-0.5 truncate">
            {partner.region} · {partner.protocol} · {partner.domain}
          </div>
        </div>
        <div className="shrink-0">
          {live ? (
            <Pill tone="ok">live</Pill>
          ) : blocked ? (
            <Pill tone="warn">human gate</Pill>
          ) : (
            <Pill tone="info">in flight</Pill>
          )}
        </div>
      </div>
      <div className="flex items-center gap-1.5 mt-2">
        {partner.phases.map((ph) => (
          <span
            key={ph.phase}
            className={clsx(
              "inline-block w-2 h-2 rounded-full",
              ph.status === "success"
                ? "bg-signal-ok"
                : ph.status === "running"
                ? "bg-signal-info pulse-dot"
                : ph.status === "manual-hold"
                ? "bg-signal-warn"
                : "bg-bg-hover"
            )}
          />
        ))}
        <span className="text-[10px] text-ink-dim font-mono ml-1">
          legacy {partner.legacyDays}d → cortex {partner.continuumDays}d
        </span>
      </div>
    </button>
  );
}

function PartnerDetail({ partner }: { partner: Partner }) {
  const live = partner.phases.every((p) => p.status === "success");
  return (
    <div className="rounded-lg border border-border bg-bg-panel/60">
      <header className="px-4 py-3 border-b border-border flex items-center justify-between gap-3 flex-wrap">
        <div className="min-w-0 flex items-center gap-2">
          <Network className="w-4 h-4 text-accent-glow" />
          <div className="min-w-0">
            <div className="text-[10px] uppercase tracking-widest text-ink-dim">
              {partner.region} · {partner.protocol}
            </div>
            <div className="text-base font-semibold tracking-tight truncate">
              {partner.name}
            </div>
            <div className="text-[11px] text-ink-dim truncate">
              {partner.domain}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Pill tone="info">
            <FileText className="w-3 h-3" /> {partner.documentSamplesCount}{" "}
            samples
          </Pill>
          {partner.signedMapHash && (
            <Pill tone="violet">
              <Hash className="w-3 h-3" /> signed map {partner.signedMapHash}
            </Pill>
          )}
          {live ? (
            <Pill tone="ok">live</Pill>
          ) : (
            <Pill tone="warn">in flight</Pill>
          )}
        </div>
      </header>

      {/* Wedge band */}
      <div className="px-4 py-3 border-b border-border bg-bg-subtle/40">
        <div className="grid grid-cols-3 gap-3 items-center">
          <div>
            <div className="text-[10px] uppercase tracking-widest text-ink-dim">
              Legacy gateway
            </div>
            <div className="mt-0.5 text-xl font-semibold text-signal-warn">
              {partner.legacyDays} days
            </div>
            <div className="text-[10px] text-ink-dim">
              hand-coded map + ping-pong
            </div>
          </div>
          <div className="flex items-center justify-center">
            <ArrowRight className="w-5 h-5 text-accent-glow" />
          </div>
          <div className="text-right">
            <div className="text-[10px] uppercase tracking-widest text-ink-dim">
              Continuum
            </div>
            <div className="mt-0.5 text-xl font-semibold text-signal-ok">
              {partner.continuumDays} days
            </div>
            <div className="text-[10px] text-ink-dim">
              schema inferred + signed map
            </div>
          </div>
        </div>
      </div>

      {/* Phase strip */}
      <div className="px-4 py-3">
        <div className="text-[10px] uppercase tracking-widest text-ink-dim mb-2 flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-accent-glow" />
          Onboarding pipeline · started {formatTimeAgo(partner.startedAt)}
        </div>
        <ol className="space-y-2">
          {partner.phases.map((ph, i) => (
            <li key={ph.phase}>
              <PhaseRow phase={ph} index={i} />
            </li>
          ))}
        </ol>
      </div>

      <div className="px-4 py-3 border-t border-border text-[11px] text-ink-muted leading-snug">
        Continuous drift detection runs after go-live. The Cortex auto-proposes
        map updates when the partner changes their format — no re-onboarding
        cycle.
      </div>
    </div>
  );
}

function PhaseRow({
  phase,
  index,
}: {
  phase: PartnerOnboardingPhaseRun;
  index: number;
}) {
  return (
    <div
      className={clsx(
        "rounded-md border px-3 py-2 transition-colors",
        phase.status === "success"
          ? "border-signal-ok/30 bg-signal-ok/5"
          : phase.status === "running"
          ? "border-accent/40 bg-accent/5"
          : phase.status === "manual-hold"
          ? "border-signal-warn/40 bg-signal-warn/10"
          : "border-border bg-bg-subtle/40"
      )}
    >
      <div className="flex items-center gap-2">
        <PhaseIcon status={phase.status} />
        <span className="text-[10px] font-mono text-ink-dim">
          {String(index + 1).padStart(2, "0")}
        </span>
        <span className="text-sm text-ink font-medium">{phase.label}</span>
        {phase.status === "running" && (
          <Pill tone="info" className="text-[10px]">running</Pill>
        )}
        {phase.status === "manual-hold" && (
          <Pill tone="warn" className="text-[10px]">human gate</Pill>
        )}
        {phase.status === "success" && (
          <Pill tone="ok" className="text-[10px]">complete</Pill>
        )}
      </div>
      {phase.evidence.length > 0 && (
        <ul className="mt-1.5 ml-7 space-y-0.5">
          {phase.evidence.map((e, i) => (
            <li
              key={i}
              className="flex items-start gap-2 text-[11px] text-ink-muted leading-snug"
            >
              <span className="mt-1.5 w-1 h-1 rounded-full bg-accent shrink-0" />
              <span>{e}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function PhaseIcon({ status }: { status: PartnerOnboardingPhaseRun["status"] }) {
  if (status === "success")
    return <CheckCircle2 className="w-3.5 h-3.5 text-signal-ok" />;
  if (status === "running")
    return (
      <span className="inline-flex w-3.5 h-3.5 items-center justify-center">
        <span className="w-2 h-2 rounded-full bg-signal-info pulse-dot" />
      </span>
    );
  if (status === "manual-hold")
    return <Lock className="w-3.5 h-3.5 text-signal-warn" />;
  return <Clock className="w-3.5 h-3.5 text-ink-dim" />;
}
