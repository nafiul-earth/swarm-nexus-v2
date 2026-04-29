"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  KeyRound,
  Hash,
  Cpu,
  Brain,
  User,
  ShieldCheck,
  Download,
} from "lucide-react";
import clsx from "clsx";
import PageHeader from "@/components/PageHeader";
import Pill from "@/components/Pill";
import { useStore } from "@/lib/store";
import type { ActivityEntry } from "@/lib/types";
import { formatTimestamp } from "@/lib/format";
import { SAMPLE_ORGANIZATION } from "@/lib/mockData";

// =============================================================
// /trust-spine — cryptographic-style audit log viewer
// Shows hash-chained activity entries across all cases.
// Standalone page; does not modify the case detail or activity log.
// =============================================================

export default function TrustSpinePage() {
  const cases = useStore((s) => s.cases);
  const [caseId, setCaseId] = useState<string>(cases[0]?.id ?? "");

  const c = cases.find((x) => x.id === caseId);

  const entries: ActivityEntry[] = useMemo(() => {
    if (!c) return [];
    return [...c.activity].sort(
      (a, b) => new Date(b.ts).getTime() - new Date(a.ts).getTime()
    );
  }, [c]);

  const signed = entries.filter((e) => e.hash).length;
  const policyEvents = entries.filter((e) => e.kind === "policy_violation_prevented").length;
  const decisions = entries.filter((e) => e.kind === "decision").length;

  return (
    <>
      <PageHeader
        eyebrow={`${SAMPLE_ORGANIZATION.name} · Trust & evidence spine`}
        title="Cryptographically signed decision log"
        subtitle="Every input, decision, policy check, and actuation — hash-chained, signed at the runtime, replayable for regulators, partners, and auditors."
        right={
          <button
            disabled
            title="Demo only"
            className="inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-md border border-accent/30 bg-accent/10 text-accent-glow opacity-80"
          >
            <Download className="w-3 h-3" />
            Export evidence pack
          </button>
        }
      />
      <div className="p-6 max-w-[1300px] space-y-5">
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <Stat label="Signed entries" value={`${signed}/${entries.length}`} tone="ok" />
          <Stat
            label="Policy enforcement events"
            value={String(policyEvents)}
            tone="violet"
          />
          <Stat label="Human decisions" value={String(decisions)} tone="info" />
          <Stat
            label="Signing key"
            value="continuum-runtime-key-04"
            mono
            small
          />
        </section>

        <section className="rounded-lg border border-border bg-bg-panel/60">
          <header className="px-4 py-3 border-b border-border flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-signal-ok" />
              <div>
                <div className="text-xs uppercase tracking-widest text-ink-dim">
                  Case evidence ledger
                </div>
                <div className="text-sm font-semibold tracking-tight">
                  {c?.title ?? "—"}
                </div>
              </div>
            </div>
            <select
              value={caseId}
              onChange={(e) => setCaseId(e.target.value)}
              className="bg-bg-subtle border border-border focus:border-accent outline-none rounded-md px-2 py-1 text-xs"
            >
              {cases.map((cs) => (
                <option key={cs.id} value={cs.id}>
                  {cs.title}
                </option>
              ))}
            </select>
          </header>

          <ul className="divide-y divide-border">
            {entries.length === 0 && (
              <li className="px-4 py-5 text-sm text-ink-dim italic">
                No entries.
              </li>
            )}
            {entries.map((e) => (
              <li
                key={e.id}
                className={clsx(
                  "px-4 py-3 flex items-start gap-3",
                  e.kind === "policy_violation_prevented" &&
                    "bg-signal-violet/5 border-l-2 border-signal-violet"
                )}
              >
                <ActorIcon entry={e} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-0.5">
                    {e.kind === "policy_violation_prevented" && (
                      <span className="text-[9px] uppercase tracking-widest text-signal-violet font-medium">
                        policy enforced
                      </span>
                    )}
                    {e.kind === "decision" && (
                      <span className="text-[9px] uppercase tracking-widest text-signal-ok font-medium">
                        decision
                      </span>
                    )}
                    {e.kind === "override" && (
                      <span className="text-[9px] uppercase tracking-widest text-signal-warn font-medium">
                        override
                      </span>
                    )}
                  </div>
                  <div className="text-sm text-ink leading-snug">{e.message}</div>
                  <div className="mt-1 grid grid-cols-1 sm:grid-cols-3 gap-x-3 gap-y-0.5 text-[10px] font-mono text-ink-dim">
                    <span>{formatTimestamp(e.ts)}</span>
                    <span>actor · {e.actor}</span>
                    <span>signed · {e.signedBy ?? "—"}</span>
                    {e.prevHash && (
                      <span className="sm:col-span-1">
                        prev ·{" "}
                        <span className="text-ink-muted">{e.prevHash}</span>
                      </span>
                    )}
                    {e.hash && (
                      <span className="sm:col-span-2 inline-flex items-center gap-1 text-signal-ok">
                        <Hash className="w-2.5 h-2.5" />
                        hash · {e.hash}
                      </span>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <div className="rounded-lg border border-border bg-bg-panel/40 p-4 text-xs text-ink-muted leading-relaxed max-w-3xl">
          Each entry's hash is derived from its content plus the previous
          entry's hash — tamper-evident by construction. Real Continuum signs
          at the runtime with a hardware-rooted key. Hashes shown here are the
          deterministic FNV-1a 64-bit stand-in used in the prototype.
          Compatible with FDA 21 CFR Part 11, AS9100 audit, and EU AI Act
          post-market evidence formats.
        </div>
      </div>
    </>
  );
}

function Stat({
  label,
  value,
  tone = "neutral",
  mono,
  small,
}: {
  label: string;
  value: string;
  tone?: "neutral" | "ok" | "info" | "violet";
  mono?: boolean;
  small?: boolean;
}) {
  const t =
    tone === "ok"
      ? "text-signal-ok"
      : tone === "info"
      ? "text-signal-info"
      : tone === "violet"
      ? "text-signal-violet"
      : "text-ink";
  return (
    <div className="rounded-lg border border-border bg-bg-panel/60 p-4">
      <div className="text-[10px] uppercase tracking-widest text-ink-dim">
        {label}
      </div>
      <div
        className={clsx(
          "mt-1 font-semibold tracking-tight",
          small ? "text-sm" : "text-2xl",
          mono && "font-mono",
          t
        )}
      >
        {value}
      </div>
    </div>
  );
}

function ActorIcon({ entry }: { entry: ActivityEntry }) {
  if (entry.kind === "policy_violation_prevented") {
    return (
      <ShieldCheck className="w-3.5 h-3.5 text-signal-violet mt-1 shrink-0" />
    );
  }
  const map = {
    system: <Cpu className="w-3.5 h-3.5 text-signal-info mt-1 shrink-0" />,
    intelligence: (
      <Brain className="w-3.5 h-3.5 text-signal-violet mt-1 shrink-0" />
    ),
    human: <User className="w-3.5 h-3.5 text-signal-warn mt-1 shrink-0" />,
  };
  return <>{map[entry.actor]}</>;
}
