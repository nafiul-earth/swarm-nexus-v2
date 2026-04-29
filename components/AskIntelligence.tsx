"use client";

import { useMemo, useState } from "react";
import {
  Brain,
  Sparkles,
  CheckCircle2,
  ListChecks,
  X,
} from "lucide-react";
import clsx from "clsx";
import { useStore } from "@/lib/store";
import {
  CASE_PROMPTS,
  GLOBAL_PROMPTS,
  PROCESS_PROMPTS,
  answerForCase,
  answerForGlobal,
  answerForProcess,
  type InquiryAnswer,
  type InquiryScope,
} from "@/lib/intelligenceQA";
import { formatTimeAgo } from "@/lib/format";

export default function AskIntelligence({
  scope,
  variant = "drawer",
  onClose,
}: {
  scope: InquiryScope;
  variant?: "drawer" | "inline";
  onClose?: () => void;
}) {
  const cases = useStore((s) => s.cases);
  const processes = useStore((s) => s.processes);

  const c =
    scope.kind === "case"
      ? cases.find((x) => x.id === scope.caseId)
      : undefined;
  const p =
    scope.kind === "case"
      ? processes.find((x) => x.id === c?.processId)
      : scope.kind === "process"
      ? processes.find((x) => x.id === scope.processId)
      : undefined;

  const prompts = useMemo(() => {
    if (scope.kind === "case") return CASE_PROMPTS;
    if (scope.kind === "process") return PROCESS_PROMPTS;
    return GLOBAL_PROMPTS;
  }, [scope.kind]);

  const title = useMemo(() => {
    if (scope.kind === "case") return c?.title ?? "Case";
    if (scope.kind === "process") return p?.name ?? "Process";
    return "Across all cases";
  }, [scope, c, p]);

  const [history, setHistory] = useState<InquiryAnswer[]>([]);

  function ask(q: string) {
    if (!q.trim()) return;
    let answer: InquiryAnswer;
    if (scope.kind === "case" && c) {
      answer = answerForCase(c, p, q);
    } else if (scope.kind === "process" && p) {
      answer = answerForProcess(p, q);
    } else {
      answer = answerForGlobal(cases, processes, q);
    }
    setHistory((h) => [answer, ...h]);
  }

  const Container =
    variant === "drawer"
      ? ({ children }: { children: React.ReactNode }) => (
          <div className="fixed inset-0 z-40 flex justify-end bg-black/60">
            <aside className="w-full max-w-md h-full bg-bg-panel border-l border-border flex flex-col">
              {children}
            </aside>
          </div>
        )
      : ({ children }: { children: React.ReactNode }) => (
          <div className="rounded-lg border border-border bg-bg-panel/60 flex flex-col">
            {children}
          </div>
        );

  return (
    <Container>
      <header className="flex items-center justify-between px-4 py-3 border-b border-border shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Brain className="w-4 h-4 text-accent-glow shrink-0" />
          <div className="min-w-0">
            <div className="text-sm font-semibold tracking-tight truncate">
              Inspect intelligence
            </div>
            <div className="text-[10px] uppercase tracking-widest text-ink-dim truncate">
              scoped to {scope.kind} · {title}
            </div>
          </div>
        </div>
        {onClose && (
          <button onClick={onClose} className="text-ink-dim hover:text-ink">
            <X className="w-4 h-4" />
          </button>
        )}
      </header>

      <div className="px-4 py-3 border-b border-border">
        <div className="flex items-center gap-1.5 mb-2">
          <Sparkles className="w-3 h-3 text-accent-glow" />
          <span className="text-[10px] uppercase tracking-widest text-ink-dim">
            Quick prompts
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {prompts.map((p) => (
            <button
              key={p}
              onClick={() => ask(p)}
              className="text-[11px] px-2 py-0.5 rounded-full border border-accent/30 bg-accent/10 text-accent-glow hover:bg-accent/20"
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-auto px-4 py-3 space-y-3 min-h-0">
        {history.length === 0 && (
          <div className="text-xs text-ink-dim italic">
            Pick a structured prompt above. The intelligence layer answers
            with evidence and suggested actions — never as chat.
          </div>
        )}
        {history.map((a) => (
          <AnswerBlock key={a.id} a={a} />
        ))}
      </div>
    </Container>
  );
}

function AnswerBlock({ a }: { a: InquiryAnswer }) {
  return (
    <article className="rounded-lg border border-border bg-bg-subtle/40 p-3">
      <div className="text-[10px] uppercase tracking-widest text-ink-dim mb-0.5">
        Q · {formatTimeAgo(a.ts)}
      </div>
      <div className="text-sm text-ink leading-snug mb-2">{a.question}</div>
      <div className="text-sm text-ink-muted leading-snug border-t border-border pt-2">
        {a.paragraph}
      </div>
      {a.evidence.length > 0 && (
        <div className="mt-2 rounded-md bg-bg-panel/50 border border-border p-2">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-ink-dim mb-1">
            <ListChecks className="w-3 h-3" />
            Evidence
          </div>
          <ul className="space-y-0.5">
            {a.evidence.map((e, i) => (
              <li
                key={i}
                className="text-[11px] text-ink-muted flex items-start gap-1.5 leading-snug"
              >
                <span className="mt-1.5 w-1 h-1 rounded-full bg-accent shrink-0" />
                <span>{e}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {a.suggestedActions.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {a.suggestedActions.map((s, i) =>
            s.href ? (
              <a
                key={i}
                href={s.href}
                className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full border border-accent/30 bg-accent/10 text-accent-glow hover:bg-accent/20"
              >
                {s.label}
              </a>
            ) : (
              <span
                key={i}
                className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full border border-border bg-bg-subtle text-ink-muted"
              >
                {s.label}
              </span>
            )
          )}
        </div>
      )}
      <div className="mt-2 flex items-center gap-1 text-[10px] text-ink-dim">
        <CheckCircle2 className="w-3 h-3" />
        confidence {Math.round(a.confidence * 100)}%
      </div>
    </article>
  );
}
