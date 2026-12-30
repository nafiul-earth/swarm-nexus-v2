"use client";

import Link from "next/link";
import { ChevronRight, Workflow } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import Pill from "@/components/Pill";
import { useStore } from "@/lib/store";
import { formatEUR, formatTimeAgo } from "@/lib/format";
import { SAMPLE_ORGANIZATION } from "@/lib/mockData";

export default function TaskIndexPage() {
  const cases = useStore((s) => s.cases);
  const processes = useStore((s) => s.processes);

  return (
    <>
      <PageHeader
        eyebrow={`${SAMPLE_ORGANIZATION.name} · Task view`}
        title="Pick a case to inspect tasks"
        subtitle="Each task opens as a pipeline: Plan, Gather, Decide, Act, Verify."
      />
      <div className="p-6 max-w-[1300px]">
        <ul className="rounded-lg border border-border bg-bg-panel/60 divide-y divide-border">
          {cases.map((c) => {
            const proc = processes.find((p) => p.id === c.processId);
            const withPipeline = c.tasks.filter((t) => t.pipeline).length;
            return (
              <li key={c.id}>
                <Link
                  href={`/tasks/${c.id}`}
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
                  <div className="col-span-4 md:col-span-2">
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
                  <div className="col-span-4 md:col-span-2 text-sm font-mono">
                    {formatEUR(c.financialImpactEUR)}
                  </div>
                  <div className="col-span-4 md:col-span-2 text-[11px] font-mono text-ink-dim inline-flex items-center gap-1">
                    <Workflow className="w-3 h-3" />
                    {c.tasks.length} tasks · {withPipeline} pipelines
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
