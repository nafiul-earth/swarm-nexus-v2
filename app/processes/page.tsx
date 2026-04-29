"use client";

import Link from "next/link";
import { ArrowUpRight, Network, Plus } from "lucide-react";
import { useStore } from "@/lib/store";
import { SAMPLE_ORGANIZATION } from "@/lib/mockData";
import PageHeader from "@/components/PageHeader";

export default function ProcessesPage() {
  const processes = useStore((s) => s.processes);
  return (
    <>
      <PageHeader
        eyebrow={SAMPLE_ORGANIZATION.name}
        title="Processes"
        subtitle="A process defines goals, KPIs, policies, knowledge — and the workers that act on them. Not a workflow."
        right={
          <Link
            href="/processes/new"
            className="inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-md bg-signal-violet/15 border border-signal-violet/30 text-signal-violet"
          >
            <Plus className="w-3 h-3" />
            New process
          </Link>
        }
      />
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-5xl">
          {processes.map((p) => (
            <Link
              key={p.id}
              href={`/processes/${p.id}`}
              className="group rounded-lg border border-border bg-bg-panel/60 hover:border-accent/40 p-4 transition-colors"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-ink-dim">
                    <Network className="w-3 h-3" />
                    {p.domain}
                  </div>
                  <div className="text-base font-semibold tracking-tight mt-0.5">
                    {p.name}
                  </div>
                  <p className="text-xs text-ink-muted mt-1 leading-snug">
                    {p.description}
                  </p>
                </div>
                <ArrowUpRight className="w-4 h-4 text-ink-dim group-hover:text-accent-glow shrink-0" />
              </div>
              <div className="grid grid-cols-5 gap-2 mt-4">
                <Mini label="Goals" value={p.goals.length} />
                <Mini label="KPIs" value={p.kpis.length} />
                <Mini label="Policies" value={p.policies.length} />
                <Mini label="Knowledge" value={p.knowledge.length} />
                <Mini label="Workers" value={p.workers.length} />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}

function Mini({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-md bg-bg-subtle/60 border border-border px-2 py-1.5">
      <div className="text-[10px] uppercase tracking-widest text-ink-dim">
        {label}
      </div>
      <div className="text-sm font-mono text-ink">{value}</div>
    </div>
  );
}
