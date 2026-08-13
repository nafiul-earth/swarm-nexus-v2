"use client";

import Link from "next/link";
import { ShieldCheck, BadgeCheck, Globe2 } from "lucide-react";
import clsx from "clsx";
import PageHeader from "@/components/PageHeader";
import Pill from "@/components/Pill";
import { SAMPLE_ORGANIZATION } from "@/lib/mockData";
import { useStore } from "@/lib/store";

// =============================================================
// /policy-packs — Industry policy pack catalog
// Goal-Policy Compiler "sector packs" from the architecture deck.
// Standalone page; does not modify the Studio.
// =============================================================

export default function PolicyPacksPage() {
  const processes = useStore((s) => s.processes);
  const POLICY_PACKS = useStore((s) => s.policyPacks);

  return (
    <>
      <PageHeader
        eyebrow={`${SAMPLE_ORGANIZATION.name} · Goal-Policy Compiler`}
        title="Industry policy packs"
        subtitle="Pre-built, regulator-grade bundles of policies, KPIs, and knowledge. Snap onto any process."
      />
      <div className="p-6 max-w-[1300px] space-y-5">
        <ul className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {POLICY_PACKS.map((pack) => {
            const attached = processes.filter((pr) =>
              pack.attachedToProcessIds.includes(pr.id)
            );
            return (
              <li key={pack.id}>
                <Link
                  href={`/policy-packs/${pack.id}`}
                  className="block rounded-lg border border-border bg-bg-panel/60 p-4 h-full hover:border-accent/40 transition-colors"
                >
                  <article className="flex flex-col gap-2 h-full">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-signal-warn" />
                        <span className="text-[10px] uppercase tracking-widest text-ink-dim">
                          {pack.domain}
                        </span>
                      </div>
                      <div className="text-base font-semibold tracking-tight">
                        {pack.name}
                      </div>
                      <div className="text-[11px] text-ink-dim font-mono mt-0.5 truncate">
                        {pack.regulator}
                      </div>
                    </div>
                    <StatusPill status={pack.status} />
                  </div>
                  <p className="text-xs text-ink-muted leading-snug">
                    {pack.description}
                  </p>
                  <div className="grid grid-cols-3 gap-1.5 mt-1">
                    <Mini label="policies" value={pack.policyCount} />
                    <Mini label="kpis" value={pack.kpiCount} />
                    <Mini label="knowledge" value={pack.knowledgeCount} />
                  </div>
                  <div className="mt-auto pt-2 border-t border-border">
                    {attached.length > 0 ? (
                      <div className="text-[11px] text-ink-muted">
                        Attached to:{" "}
                        {attached.map((pr, i) => (
                          <span key={pr.id} className="text-accent-glow">
                            {pr.name}
                            {i < attached.length - 1 ? ", " : ""}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <div className="text-[11px] text-ink-dim italic">
                        Not attached to any process yet.
                      </div>
                    )}
                    <div className="text-[10px] text-accent-glow mt-1">
                      Edit policies + assign →
                    </div>
                  </div>
                  </article>
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="rounded-lg border border-border bg-bg-panel/40 p-4 text-xs text-ink-muted leading-relaxed max-w-3xl">
          Each pack is roughly 12–18 months of accumulated regulatory expertise
          encoded as deterministic policies, KPIs, and knowledge rules. CPG/Retail
          is GA at launch; Pharma cold chain, Automotive QS, Aerospace AS9100,
          Food FSMA, and EU AI Act follow on the GA roadmap.
        </div>
      </div>
    </>
  );
}

function Mini({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded bg-bg-subtle/60 border border-border px-2 py-1 text-center">
      <div className="text-[9px] uppercase tracking-widest text-ink-dim">
        {label}
      </div>
      <div className="text-sm font-mono text-ink">{value}</div>
    </div>
  );
}

function StatusPill({ status }: { status: "ga" | "beta" | "preview" }) {
  if (status === "ga") return <Pill tone="ok">GA</Pill>;
  if (status === "beta") return <Pill tone="info">beta</Pill>;
  return <Pill tone="violet">preview</Pill>;
}
