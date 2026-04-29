"use client";

import Link from "next/link";
import { ChevronRight, Languages } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import Pill from "@/components/Pill";
import { useStore } from "@/lib/store";
import { formatTimeAgo, formatEUR } from "@/lib/format";
import { SAMPLE_ORGANIZATION } from "@/lib/mockData";

// =============================================================
// /replay — pick a case to replay & translate.
// =============================================================

export default function ReplayIndexPage() {
  const cases = useStore((s) => s.cases);
  const processes = useStore((s) => s.processes);

  return (
    <>
      <PageHeader
        eyebrow={`${SAMPLE_ORGANIZATION.name} · Replay & audit`}
        title="Replay any case"
        subtitle="Step through the timeline, train the agents, or translate the trail for an EU regulator."
      />
      <div className="p-6 max-w-[1300px]">
        <ul className="rounded-lg border border-border bg-bg-panel/60 divide-y divide-border">
          {cases.map((c) => {
            const proc = processes.find((p) => p.id === c.processId);
            return (
              <li key={c.id}>
                <Link
                  href={`/replay/${c.id}`}
                  className="grid grid-cols-12 items-center gap-3 px-4 py-3 hover:bg-bg-subtle/40 transition-colors"
                >
                  <div className="col-span-12 md:col-span-5 min-w-0">
                    <div className="text-sm text-ink font-medium truncate">
                      {c.title}
                    </div>
                    <div className="text-[11px] text-ink-dim mt-0.5">
                      {proc?.name} · opened {formatTimeAgo(c.createdAt)}
                    </div>
                  </div>
                  <div className="col-span-3 md:col-span-2">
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
                  <div className="col-span-3 md:col-span-2 text-sm font-mono">
                    {formatEUR(c.financialImpactEUR)}
                  </div>
                  <div className="col-span-4 md:col-span-2 text-[11px] font-mono text-ink-dim">
                    {c.activity.length} events
                  </div>
                  <div className="col-span-2 md:col-span-1 flex justify-end">
                    <span className="inline-flex items-center gap-1 text-xs text-accent-glow">
                      Open
                      <ChevronRight className="w-3 h-3" />
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}
