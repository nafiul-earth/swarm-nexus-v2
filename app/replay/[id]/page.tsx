"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import {
  ArrowLeft,
  Play,
  Pause,
  RotateCcw,
  Languages,
  Download,
} from "lucide-react";
import clsx from "clsx";
import PageHeader from "@/components/PageHeader";
import Pill from "@/components/Pill";
import { useStore } from "@/lib/store";
import {
  TAG_TONE,
  TRANSLATION_LABELS,
  type AuditTag,
  type TranslationMode,
  tagFor,
  translate,
} from "@/lib/translation";
import { formatTimestamp, formatPct } from "@/lib/format";

// =============================================================
// /replay/[id] — Replay & audit
// Step through a closed case in time order. Useful for after-action
// review, training the agents, or showing auditors how a decision
// was reached. Includes a Translate dropdown for EU regulator format.
// =============================================================

export default function ReplayPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id as string;
  const c = useStore((s) => s.cases.find((x) => x.id === id));
  const [mode, setMode] = useState<TranslationMode>("en");
  const [playing, setPlaying] = useState(false);
  const [step, setStep] = useState(0);

  const sortedAsc = useMemo(() => {
    if (!c) return [];
    return [...c.activity].sort(
      (a, b) => new Date(a.ts).getTime() - new Date(b.ts).getTime()
    );
  }, [c]);

  if (!c) {
    if (typeof window !== "undefined") notFound();
    return null;
  }

  const visible = sortedAsc.slice(0, step || sortedAsc.length);

  const decisions = sortedAsc.filter((e) => e.kind === "decision").length;
  const policyEvents = sortedAsc.filter(
    (e) => e.kind === "policy_violation_prevented"
  ).length;
  const overrides = sortedAsc.filter((e) => e.kind === "override").length;

  function handleReset() {
    setStep(0);
    setPlaying(false);
  }
  function handlePlay() {
    if (step === 0 || step === sortedAsc.length) setStep(1);
    setPlaying(!playing);
  }
  // Auto-advance one step per 800ms while playing.
  useEffect(() => {
    if (!playing) return;
    if (step >= sortedAsc.length) {
      setPlaying(false);
      return;
    }
    const id = window.setTimeout(() => setStep((n) => n + 1), 800);
    return () => window.clearTimeout(id);
  }, [playing, step, sortedAsc.length]);

  return (
    <>
      <PageHeader
        eyebrow="Replay & audit"
        title={c.title}
        subtitle="Step through the case in time order. After-action review, agent training, or showing auditors how a decision was reached."
        right={
          <div className="flex items-center gap-2 flex-wrap justify-end">
            <Link
              href={`/cases/${c.id}`}
              className="inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-md border border-border text-ink-muted hover:text-ink"
            >
              <ArrowLeft className="w-3 h-3" />
              Back to case
            </Link>
          </div>
        }
      />

      <div className="p-6 max-w-[1400px] space-y-4">
        {/* Outcome summary */}
        <section className="rounded-lg border border-border bg-bg-panel/60 p-4">
          <div className="text-[10px] uppercase tracking-widest text-ink-dim mb-2">
            Outcome summary
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <Stat
              label="Confidence at close"
              value={formatPct(c.confidence)}
              tone="ok"
            />
            <Stat
              label="Decisions taken"
              value={String(decisions)}
              tone="info"
            />
            <Stat
              label="Policy enforcements"
              value={String(policyEvents)}
              tone="violet"
            />
            <Stat
              label="Human overrides"
              value={String(overrides)}
              tone={overrides === 0 ? "ok" : "warn"}
            />
          </div>
        </section>

        {/* Replay control bar */}
        <section className="rounded-lg border border-border bg-bg-panel/60 p-3 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={handlePlay}
              className="inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-md bg-accent/20 hover:bg-accent/30 border border-accent/30 text-accent-glow"
            >
              {playing ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              {playing
                ? "Pause"
                : step === sortedAsc.length
                ? "Replay at 1×"
                : step === 0
                ? "Replay at 1×"
                : "Resume"}
            </button>
            <button
              onClick={handleReset}
              className="inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-md border border-border text-ink-muted hover:text-ink"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
            <span className="text-[11px] font-mono text-ink-dim">
              step {step || sortedAsc.length}/{sortedAsc.length}
            </span>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Pill tone={mode === "en" ? "neutral" : "violet"}>
              <Languages className="w-3 h-3" />
              {TRANSLATION_LABELS[mode]}
            </Pill>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value as TranslationMode)}
              className="bg-bg-subtle border border-border rounded-md px-2 py-1.5 text-xs"
            >
              {(Object.keys(TRANSLATION_LABELS) as TranslationMode[]).map(
                (m) => (
                  <option key={m} value={m}>
                    Translate · {TRANSLATION_LABELS[m]}
                  </option>
                )
              )}
            </select>
            <button
              disabled
              title="Demo only"
              className="inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-md border border-accent/30 bg-accent/10 text-accent-glow opacity-80"
            >
              <Download className="w-3 h-3" />
              Export evidence pack
            </button>
          </div>
        </section>

        {/* Audit trail */}
        <section className="rounded-lg border border-border bg-bg-panel/60">
          <header className="px-4 py-2.5 border-b border-border flex items-center justify-between">
            <div className="text-sm font-semibold tracking-tight">
              Full audit trail
            </div>
            <div className="text-[10px] text-ink-dim font-mono">
              {visible.length} of {sortedAsc.length}
            </div>
          </header>
          <ul>
            {visible.map((e, i) => {
              const tag = tagFor(e.actor, e.kind);
              return (
                <li
                  key={e.id}
                  className={clsx(
                    "grid grid-cols-12 gap-2 px-4 py-1.5 font-mono text-[12px] hover:bg-bg-subtle/40 transition-colors",
                    e.kind === "policy_violation_prevented" &&
                      "bg-signal-violet/5 border-l-2 border-signal-violet"
                  )}
                >
                  <span className="col-span-2 text-ink-dim text-[11px] truncate">
                    {timeOnly(e.ts)}
                  </span>
                  <span
                    className={clsx(
                      "col-span-1 text-[11px] font-bold tracking-wider",
                      TAG_TONE[tag]
                    )}
                  >
                    {tag}
                  </span>
                  <span className="col-span-9 text-ink leading-snug">
                    {translate(e.message, mode)}
                  </span>
                </li>
              );
            })}
            {visible.length === 0 && (
              <li className="px-4 py-4 text-sm text-ink-dim italic">
                No entries.
              </li>
            )}
          </ul>
        </section>

        <div className="rounded-lg border border-border bg-bg-panel/40 p-4 text-xs text-ink-muted leading-relaxed max-w-3xl">
          <div className="text-[10px] uppercase tracking-widest text-ink-dim mb-1">
            About translation
          </div>
          The Translate dropdown converts every entry on the fly. <em>EU
          regulation format</em> rewrites technical events into the post-market
          evidence terminology of the EU AI Act (Articles 9 / 12 / 14 / 17 / 61).
          Useful when the audit trail leaves the company for a regulator,
          DPIA, or partner DPA.
        </div>
      </div>
    </>
  );
}

function timeOnly(iso: string) {
  try {
    return new Date(iso).toLocaleTimeString(undefined, {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  } catch {
    return iso;
  }
}

function Stat({
  label,
  value,
  tone = "neutral",
}: {
  label: string;
  value: string;
  tone?: "neutral" | "ok" | "info" | "warn" | "violet";
}) {
  const t =
    tone === "ok"
      ? "text-signal-ok"
      : tone === "info"
      ? "text-signal-info"
      : tone === "warn"
      ? "text-signal-warn"
      : tone === "violet"
      ? "text-signal-violet"
      : "text-ink";
  return (
    <div className="rounded-md border border-border bg-bg-subtle/40 p-3">
      <div className="text-[10px] uppercase tracking-widest text-ink-dim">
        {label}
      </div>
      <div className={`mt-0.5 text-xl font-semibold tracking-tight ${t}`}>
        {value}
      </div>
    </div>
  );
}
