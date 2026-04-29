"use client";

import { useState } from "react";
import { History, RotateCcw, X, GitBranch } from "lucide-react";
import { useStore } from "@/lib/store";
import type { Process } from "@/lib/types";
import { formatTimestamp } from "@/lib/format";

export default function VersionHistory({ process }: { process: Process }) {
  const [open, setOpen] = useState(false);
  const [publishOpen, setPublishOpen] = useState(false);
  const publish = useStore((s) => s.publishProcessVersion);
  const rollback = useStore((s) => s.rollbackProcess);

  return (
    <>
      <div className="inline-flex items-center gap-2">
        <span className="inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded-full border border-accent/30 bg-accent/10 text-accent-glow">
          <GitBranch className="w-3 h-3" />v{process.version}
        </span>
        <button
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-md border border-border text-ink-muted hover:text-ink hover:border-accent/40"
        >
          <History className="w-3 h-3" />
          History
        </button>
        <button
          onClick={() => setPublishOpen(true)}
          className="text-xs px-2.5 py-1 rounded-md bg-accent/15 border border-accent/30 text-accent-glow"
        >
          Publish version
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-40 flex justify-end bg-black/60">
          <aside className="w-full max-w-md h-full bg-bg-panel border-l border-border overflow-auto">
            <header className="flex items-center justify-between px-5 py-3 border-b border-border">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-accent-glow" />
                <div>
                  <div className="text-sm font-semibold">Version history</div>
                  <div className="text-[11px] text-ink-dim">{process.name}</div>
                </div>
              </div>
              <button onClick={() => setOpen(false)} className="text-ink-dim hover:text-ink">
                <X className="w-4 h-4" />
              </button>
            </header>
            <ul className="divide-y divide-border">
              {[...process.versions].reverse().map((v) => {
                const current = v.version === process.version;
                return (
                  <li key={v.version} className="px-5 py-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-ink">
                          v{v.version}
                        </span>
                        {current && (
                          <span className="text-[10px] uppercase tracking-widest text-accent-glow">
                            current
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] font-mono text-ink-dim">
                        {formatTimestamp(v.ts)}
                      </span>
                    </div>
                    <div className="text-sm text-ink mt-1 leading-snug">
                      {v.summary}
                    </div>
                    <div className="text-[11px] text-ink-dim mt-1">
                      by {v.author}
                    </div>
                    <div className="grid grid-cols-4 gap-1.5 mt-2">
                      <Mini label="goals" value={v.counts.goals} />
                      <Mini label="kpis" value={v.counts.kpis} />
                      <Mini label="policies" value={v.counts.policies} />
                      <Mini label="knowledge" value={v.counts.knowledge} />
                    </div>
                    {!current && (
                      <button
                        onClick={() => {
                          rollback(process.id, v.version);
                          setOpen(false);
                        }}
                        className="mt-2 inline-flex items-center gap-1 text-xs px-2 py-1 rounded-md border border-border text-ink-muted hover:text-ink hover:border-signal-warn/40"
                      >
                        <RotateCcw className="w-3 h-3" />
                        Rollback to v{v.version}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </aside>
        </div>
      )}

      {publishOpen && (
        <PublishDialog
          onClose={() => setPublishOpen(false)}
          onPublish={(summary, author) => {
            publish(process.id, summary, author);
            setPublishOpen(false);
          }}
        />
      )}
    </>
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

function PublishDialog({
  onClose,
  onPublish,
}: {
  onClose: () => void;
  onPublish: (summary: string, author: string) => void;
}) {
  const [summary, setSummary] = useState("");
  const [author, setAuthor] = useState("Caoimhe Ní Mhaoileoin");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
      <div className="w-full max-w-md bg-bg-panel border border-border rounded-lg p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="text-sm font-semibold">Publish new version</div>
          <button onClick={onClose} className="text-ink-dim hover:text-ink">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="space-y-3">
          <div>
            <label className="text-[10px] uppercase tracking-widest text-ink-dim">
              Summary
            </label>
            <input
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="What changed?"
              className="mt-1 w-full bg-bg-subtle border border-border focus:border-accent outline-none rounded-md px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-[10px] uppercase tracking-widest text-ink-dim">
              Author
            </label>
            <input
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              className="mt-1 w-full bg-bg-subtle border border-border focus:border-accent outline-none rounded-md px-3 py-2 text-sm"
            />
          </div>
        </div>
        <div className="flex justify-end gap-2 mt-4">
          <button
            onClick={onClose}
            className="text-xs px-3 py-1.5 rounded-md border border-border text-ink-muted hover:text-ink"
          >
            Cancel
          </button>
          <button
            onClick={() => summary.trim() && onPublish(summary.trim(), author.trim())}
            className="text-xs px-3 py-1.5 rounded-md bg-accent/20 hover:bg-accent/30 border border-accent/30 text-accent-glow"
          >
            Publish
          </button>
        </div>
      </div>
    </div>
  );
}
