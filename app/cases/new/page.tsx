"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Sparkles, ArrowRight } from "lucide-react";
import { useStore } from "@/lib/store";
import PageHeader from "@/components/PageHeader";

export default function NewCasePage() {
  return (
    <>
      <PageHeader
        eyebrow="Step 1 — minimal input"
        title="Open a new case"
        subtitle="Provide the situation. The process context loads automatically — you do not re-enter goals, KPIs, or policies."
      />
      <div className="p-6 max-w-3xl">
        <Suspense
          fallback={
            <div className="rounded-lg border border-border bg-bg-panel/60 p-6 text-sm text-ink-dim">
              Loading…
            </div>
          }
        >
          <NewCaseForm />
        </Suspense>
      </div>
    </>
  );
}

function NewCaseForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const processes = useStore((s) => s.processes);
  const createCase = useStore((s) => s.createCase);
  const preselected = searchParams?.get("processId") ?? processes[0]?.id ?? "";

  const [processId, setProcessId] = useState(preselected);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const proc = processes.find((p) => p.id === processId);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!processId || !title.trim()) return;
    const id = createCase({
      processId,
      title: title.trim(),
      description: description.trim(),
    });
    router.push(`/cases/${id}`);
  }

  return (
    <form
      onSubmit={submit}
      className="rounded-lg border border-border bg-bg-panel/60 p-4 space-y-4"
    >
      <div>
        <label className="text-[10px] uppercase tracking-widest text-ink-dim">
          Process
        </label>
        <select
          value={processId}
          onChange={(e) => setProcessId(e.target.value)}
          className="mt-1 w-full bg-bg-subtle border border-border focus:border-accent outline-none rounded-md px-3 py-2 text-sm"
        >
          {processes.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="text-[10px] uppercase tracking-widest text-ink-dim">
          Title
        </label>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Missing shipment"
          className="mt-1 w-full bg-bg-subtle border border-border focus:border-accent outline-none rounded-md px-3 py-2 text-sm"
        />
      </div>
      <div>
        <label className="text-[10px] uppercase tracking-widest text-ink-dim">
          Description
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          placeholder="e.g. €140M shipment missing in Germany"
          className="mt-1 w-full bg-bg-subtle border border-border focus:border-accent outline-none rounded-md px-3 py-2 text-sm"
        />
      </div>

      {proc && (
        <div className="rounded-md border border-accent/30 bg-accent/5 px-3 py-2.5">
          <div className="flex items-center gap-1.5 mb-1">
            <Sparkles className="w-3.5 h-3.5 text-accent-glow" />
            <span className="text-[11px] uppercase tracking-widest text-accent-glow">
              Process context will be loaded
            </span>
          </div>
          <div className="text-xs text-ink-muted">
            {proc.goals.length} goals · {proc.kpis.length} KPIs ·{" "}
            {proc.policies.length} policies · {proc.knowledge.length} knowledge
            rules. Adaptive form will expand based on the situation.
          </div>
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 text-xs px-3 py-2 rounded-md bg-accent/20 hover:bg-accent/30 border border-accent/30 text-accent-glow"
        >
          Open case
          <ArrowRight className="w-3 h-3" />
        </button>
      </div>
    </form>
  );
}
