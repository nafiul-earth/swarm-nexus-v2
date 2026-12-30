"use client";

import { Suspense, useMemo } from "react";
import Link from "next/link";
import { notFound, useParams, useSearchParams } from "next/navigation";
import { ArrowLeft, Workflow } from "lucide-react";
import clsx from "clsx";
import PageHeader from "@/components/PageHeader";
import TaskDetail from "@/components/TaskDetail";
import { useStore } from "@/lib/store";
import type { TaskStatus } from "@/lib/types";
import { formatPct } from "@/lib/format";

export default function TaskViewPage() {
  return (
    <Suspense fallback={null}>
      <TaskViewInner />
    </Suspense>
  );
}

function TaskViewInner() {
  const params = useParams<{ id: string }>();
  const search = useSearchParams();
  const id = params?.id as string;
  const requested = search.get("task");
  const c = useStore((s) => s.cases.find((x) => x.id === id));
  const proc = useStore((s) =>
    s.processes.find((p) => p.id === c?.processId)
  );

  const selected = useMemo(() => {
    if (!c) return null;
    return (
      c.tasks.find((t) => t.id === requested) ??
      c.tasks.find((t) => t.pipeline) ??
      c.tasks[0] ??
      null
    );
  }, [c, requested]);

  if (!c) {
    if (typeof window !== "undefined") notFound();
    return null;
  }

  return (
    <div className="flex flex-col h-screen">
      <PageHeader
        eyebrow={`Task view · ${proc?.name ?? "Case"}`}
        title={c.title}
        subtitle="Open a task to run its pipeline. Human gates, inputs, and refinements stay on this page."
        right={
          <div className="flex items-center gap-2">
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

      <div className="flex-1 min-h-0 grid grid-cols-12 gap-3 p-3 overflow-hidden">
        <aside className="col-span-12 lg:col-span-4 xl:col-span-3 rounded-lg border border-border bg-bg-panel/60 overflow-hidden flex flex-col min-h-0">
          <header className="px-4 py-3 border-b border-border flex items-center justify-between">
            <span className="text-xs uppercase tracking-widest text-ink-dim">
              Tasks
            </span>
            <span className="text-[11px] font-mono text-ink-dim">
              {c.tasks.length}
            </span>
          </header>
          <ul className="flex-1 overflow-auto divide-y divide-border">
            {c.tasks.map((t) => (
              <li key={t.id}>
                <Link
                  href={`/tasks/${c.id}?task=${encodeURIComponent(t.id)}`}
                  className={clsx(
                    "block px-4 py-3 hover:bg-bg-subtle/40 transition-colors",
                    selected?.id === t.id && "bg-accent/10"
                  )}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <StatusDot status={t.status} />
                    <span className="text-sm text-ink truncate">{t.name}</span>
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-[11px] text-ink-dim">
                    <span className="font-mono">P{t.priority}</span>
                    <span>·</span>
                    <span>conf {formatPct(t.confidence)}</span>
                    {t.pipeline && (
                      <>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1 text-accent-glow">
                          <Workflow className="w-3 h-3" />
                          v{t.pipeline.pipelineVersion}
                        </span>
                      </>
                    )}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </aside>

        <section className="col-span-12 lg:col-span-8 xl:col-span-9 rounded-lg border border-border bg-bg-panel/60 overflow-auto min-h-0 p-4">
          {selected ? (
            <TaskDetail key={selected.id} caseId={c.id} task={selected} />
          ) : (
            <div className="text-sm text-ink-dim italic">
              No tasks on this case yet.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function StatusDot({ status }: { status: TaskStatus }) {
  const tone =
    status === "completed"
      ? "bg-signal-ok"
      : status === "running"
      ? "bg-signal-info"
      : status === "blocked"
      ? "bg-signal-warn"
      : "bg-ink-dim";
  return <span className={clsx("w-1.5 h-1.5 rounded-full shrink-0", tone)} />;
}
