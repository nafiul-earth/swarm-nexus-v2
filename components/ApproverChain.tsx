"use client";

import { Check, Clock, X, ChevronRight } from "lucide-react";
import clsx from "clsx";
import type { Approver } from "@/lib/types";
import { useStore } from "@/lib/store";

export default function ApproverChain({
  caseId,
  taskId,
  approvers,
}: {
  caseId: string;
  taskId: string;
  approvers: Approver[];
}) {
  const approveAtLevel = useStore((s) => s.approveAtLevel);

  return (
    <div className="rounded-md border border-border bg-bg-subtle/60 p-2">
      <div className="text-[10px] uppercase tracking-widest text-ink-dim mb-2">
        Approval chain · {approvers.length} level{approvers.length > 1 ? "s" : ""}
      </div>
      <div className="flex items-center gap-1 flex-wrap">
        {approvers.map((a, i) => (
          <div key={a.id} className="flex items-center gap-1">
            <ApproverNode
              a={a}
              onApprove={() => approveAtLevel(caseId, taskId, a.id)}
            />
            {i < approvers.length - 1 && (
              <ChevronRight className="w-3 h-3 text-ink-dim" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function ApproverNode({
  a,
  onApprove,
}: {
  a: Approver;
  onApprove: () => void;
}) {
  const icon =
    a.status === "approved" ? (
      <Check className="w-3 h-3" />
    ) : a.status === "rejected" ? (
      <X className="w-3 h-3" />
    ) : (
      <Clock className="w-3 h-3" />
    );
  const tone =
    a.status === "approved"
      ? "bg-signal-ok/15 border-signal-ok/30 text-signal-ok"
      : a.status === "rejected"
      ? "bg-signal-danger/15 border-signal-danger/30 text-signal-danger"
      : "bg-bg-subtle border-border text-ink-muted";

  return (
    <div className="flex items-center gap-1.5">
      <div
        className={clsx(
          "inline-flex items-center gap-1.5 px-2 py-1 rounded-md border text-[11px]",
          tone
        )}
      >
        {icon}
        <span className="font-medium">{a.role}</span>
        <span className="text-ink-dim">· {a.name}</span>
      </div>
      {a.status === "pending" && (
        <button
          onClick={onApprove}
          className="text-[10px] px-1.5 py-0.5 rounded border border-signal-ok/30 text-signal-ok hover:bg-signal-ok/10"
        >
          Approve
        </button>
      )}
    </div>
  );
}
