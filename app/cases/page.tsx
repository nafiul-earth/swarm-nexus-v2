"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { useStore } from "@/lib/store";
import PageHeader from "@/components/PageHeader";
import Pill from "@/components/Pill";
import ConfidenceMeter from "@/components/ConfidenceMeter";
import { formatEUR, formatTimeAgo } from "@/lib/format";

export default function CasesPage() {
  const cases = useStore((s) => s.cases);
  const processes = useStore((s) => s.processes);
  return (
    <>
      <PageHeader
        eyebrow="Runtime"
        title="Cases"
        subtitle="Each case starts minimal and builds an execution contract progressively."
        right={
          <Link
            href="/cases/new"
            className="inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-md bg-accent/15 border border-accent/30 text-accent-glow"
          >
            <Plus className="w-3 h-3" />
            New case
          </Link>
        }
      />
      <div className="p-6 max-w-[1400px]">
        <div className="rounded-lg border border-border bg-bg-panel/60 divide-y divide-border">
          {cases.map((c) => {
            const proc = processes.find((p) => p.id === c.processId);
            const open = c.pendingActions.filter((a) => !a.resolved).length;
            return (
              <Link
                key={c.id}
                href={`/cases/${c.id}`}
                className="grid grid-cols-12 items-center gap-3 px-4 py-3 hover:bg-bg-subtle/40"
              >
                <div className="col-span-12 md:col-span-5 min-w-0">
                  <div className="text-sm text-ink font-medium truncate">
                    {c.title}
                  </div>
                  <div className="text-[11px] text-ink-dim mt-0.5">
                    {proc?.name} · {formatTimeAgo(c.createdAt)}
                  </div>
                </div>
                <div className="col-span-3 md:col-span-2">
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
                <div className="col-span-3 md:col-span-2 text-sm font-mono">
                  {formatEUR(c.financialImpactEUR)}
                </div>
                <div className="col-span-3 md:col-span-2">
                  {open > 0 ? (
                    <Pill tone="warn">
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
          {cases.length === 0 && (
            <div className="px-4 py-6 text-sm text-ink-dim italic">
              No cases yet.
            </div>
          )}
        </div>
      </div>
    </>
  );
}
