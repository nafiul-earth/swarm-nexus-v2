"use client";

import { notFound, useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Plus, LayoutGrid } from "lucide-react";
import { useStore } from "@/lib/store";
import PageHeader from "@/components/PageHeader";
import ProcessBuilder from "@/components/ProcessBuilder";
import VersionHistory from "@/components/VersionHistory";

export default function ProcessDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id as string;
  const process = useStore((s) => s.processes.find((p) => p.id === id));
  const cases = useStore((s) =>
    s.cases.filter((c) => c.processId === id)
  );

  if (!process) {
    if (typeof window !== "undefined") notFound();
    return null;
  }

  return (
    <>
      <PageHeader
        eyebrow={process.domain}
        title={process.name}
        subtitle={process.description}
        right={
          <div className="flex items-center gap-2 flex-wrap justify-end">
            <VersionHistory process={process} />
            <Link
              href={`/processes/${process.id}/studio`}
              className="inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-md bg-signal-violet/15 border border-signal-violet/30 text-signal-violet"
            >
              <LayoutGrid className="w-3 h-3" />
              Open Studio
            </Link>
            <Link
              href="/processes"
              className="inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-md border border-border text-ink-muted hover:text-ink hover:border-accent/40"
            >
              <ArrowLeft className="w-3 h-3" />
              All processes
            </Link>
            <Link
              href={`/cases/new?processId=${process.id}`}
              className="inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-md bg-accent/15 border border-accent/30 text-accent-glow"
            >
              <Plus className="w-3 h-3" />
              Open case
            </Link>
          </div>
        }
      />
      <div className="p-6 space-y-6 max-w-[1400px]">
        <ProcessBuilder process={process} />

        <section className="rounded-lg border border-border bg-bg-panel/60">
          <header className="flex items-center justify-between px-4 py-3 border-b border-border">
            <div>
              <div className="text-sm font-semibold tracking-tight">
                Cases on this process
              </div>
              <div className="text-[11px] text-ink-dim">
                runtime instances drawing on these goals, policies & knowledge
              </div>
            </div>
            <span className="text-[11px] font-mono text-ink-dim">
              {cases.length} total
            </span>
          </header>
          <ul className="divide-y divide-border">
            {cases.length === 0 && (
              <li className="px-4 py-5 text-sm text-ink-dim italic">
                No cases yet on this process.
              </li>
            )}
            {cases.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/cases/${c.id}`}
                  className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-bg-subtle/40"
                >
                  <span className="text-sm text-ink">{c.title}</span>
                  <span className="text-[11px] text-ink-dim font-mono">
                    {c.id}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>

    </>
  );
}
