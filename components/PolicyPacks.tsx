"use client";

import { ShieldCheck, BadgeCheck, Globe2, Pill as PillIcon } from "lucide-react";
import clsx from "clsx";
import Pill from "./Pill";
import { POLICY_PACKS } from "@/lib/continuum";
import type { Process } from "@/lib/types";

// Surfaces the deck's "industry packs ship pre-built" message inside
// the Studio. Cards for FDA cold chain, AS9100, IATF 16949, GS1,
// FSMA, EU AI Act — plus an "attached" indicator when a pack is
// already wired into the current process.

export default function PolicyPacks({ process }: { process: Process }) {
  return (
    <section className="rounded-lg border border-signal-warn/30 bg-signal-warn/5 p-3">
      <header className="mb-2 flex items-baseline justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-signal-warn" />
          <div>
            <div className="text-xs uppercase tracking-widest text-signal-warn">
              Goal-Policy Compiler · industry packs
            </div>
            <div className="text-[11px] text-ink-dim">
              Pre-built, regulator-grade policy + KPI bundles. Stack on top of
              this process at any time.
            </div>
          </div>
        </div>
        <span className="text-[10px] text-ink-dim">
          attached: {POLICY_PACKS.filter((p) => p.attachedToProcessIds.includes(process.id)).length}
        </span>
      </header>

      <ul className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2">
        {POLICY_PACKS.map((pack) => {
          const attached = pack.attachedToProcessIds.includes(process.id);
          return (
            <li key={pack.id}>
              <article
                className={clsx(
                  "rounded-md border p-2.5 h-full flex flex-col gap-1.5",
                  attached
                    ? "border-signal-ok/40 bg-signal-ok/5"
                    : "border-border bg-bg-panel/60"
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold tracking-tight truncate">
                      {pack.name}
                    </div>
                    <div className="text-[11px] text-ink-dim font-mono truncate">
                      {pack.regulator}
                    </div>
                  </div>
                  <div className="shrink-0">
                    {attached ? (
                      <Pill tone="ok">
                        <BadgeCheck className="w-3 h-3" /> attached
                      </Pill>
                    ) : (
                      <StatusPill status={pack.status} />
                    )}
                  </div>
                </div>
                <p className="text-[11px] text-ink-muted leading-snug">
                  {pack.description}
                </p>
                <div className="mt-auto grid grid-cols-3 gap-1.5 pt-1">
                  <Mini label="policies" value={pack.policyCount} />
                  <Mini label="kpis" value={pack.kpiCount} />
                  <Mini label="knowl." value={pack.knowledgeCount} />
                </div>
                <div className="text-[10px] text-ink-dim flex items-center gap-1 pt-1">
                  <Globe2 className="w-3 h-3" />
                  {pack.domain}
                </div>
              </article>
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-[10px] text-ink-dim italic leading-snug">
        Packs are demo-only here — wiring lifecycle is part of the GA roadmap
        (CPG/Retail at launch · Pharma · Automotive QS · Aerospace AS9100 ·
        Federal).
      </p>
    </section>
  );
}

function Mini({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded bg-bg-subtle/60 border border-border px-1.5 py-1 text-center">
      <div className="text-[9px] uppercase tracking-widest text-ink-dim">
        {label}
      </div>
      <div className="text-xs font-mono text-ink">{value}</div>
    </div>
  );
}

function StatusPill({ status }: { status: "ga" | "beta" | "preview" }) {
  if (status === "ga") return <Pill tone="ok">GA</Pill>;
  if (status === "beta") return <Pill tone="info">beta</Pill>;
  return <Pill tone="violet">preview</Pill>;
}
