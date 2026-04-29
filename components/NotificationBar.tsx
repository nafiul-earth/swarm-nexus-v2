"use client";

import Link from "next/link";
import { X, Bell, AlertTriangle, AlertOctagon, Info } from "lucide-react";
import clsx from "clsx";
import { useStore } from "@/lib/store";
import type { Notification } from "@/lib/types";
import { formatTimeAgo } from "@/lib/format";
import { useState } from "react";

export default function NotificationBar() {
  const notifications = useStore((s) => s.notifications);
  const dismiss = useStore((s) => s.dismissNotification);
  const [open, setOpen] = useState(false);

  const live = notifications.filter((n) => !n.dismissed);
  if (live.length === 0) return null;

  // Top banner shows the most severe undismissed.
  const top =
    live.find((n) => n.tone === "danger") ??
    live.find((n) => n.tone === "warn") ??
    live[0];

  return (
    <div className="border-b border-border">
      <div
        className={clsx(
          "flex items-center gap-3 px-6 py-2",
          top.tone === "danger" && "bg-signal-danger/10",
          top.tone === "warn" && "bg-signal-warn/10",
          top.tone === "info" && "bg-signal-info/10"
        )}
      >
        <ToneIcon tone={top.tone} />
        <div className="flex-1 min-w-0 flex items-center gap-2 text-sm">
          <span className="text-ink truncate">{top.title}</span>
          {top.detail && (
            <span className="text-ink-muted truncate">— {top.detail}</span>
          )}
          {top.caseId && (
            <Link
              href={`/cases/${top.caseId}`}
              className="text-accent-glow hover:underline shrink-0 text-xs"
            >
              Open case →
            </Link>
          )}
        </div>
        <span className="text-[11px] font-mono text-ink-dim shrink-0">
          {formatTimeAgo(top.createdAt)}
        </span>
        <button
          onClick={() => setOpen((o) => !o)}
          className="text-xs text-ink-muted hover:text-ink inline-flex items-center gap-1"
        >
          <Bell className="w-3.5 h-3.5" />
          {live.length}
        </button>
        <button
          onClick={() => dismiss(top.id)}
          className="text-ink-dim hover:text-ink"
          aria-label="Dismiss"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
      {open && (
        <div className="border-t border-border bg-bg-panel/80 backdrop-blur">
          <ul className="max-h-60 overflow-auto divide-y divide-border">
            {live.map((n) => (
              <NotificationRow
                key={n.id}
                n={n}
                onDismiss={() => dismiss(n.id)}
              />
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function NotificationRow({
  n,
  onDismiss,
}: {
  n: Notification;
  onDismiss: () => void;
}) {
  return (
    <li className="px-6 py-2 flex items-start gap-3">
      <ToneIcon tone={n.tone} />
      <div className="flex-1 min-w-0">
        <div className="text-sm text-ink leading-snug">{n.title}</div>
        {n.detail && (
          <div className="text-xs text-ink-muted mt-0.5 leading-snug">
            {n.detail}
          </div>
        )}
        <div className="text-[10px] text-ink-dim mt-1 font-mono">
          {formatTimeAgo(n.createdAt)}
          {n.caseId && (
            <>
              {" · "}
              <Link
                href={`/cases/${n.caseId}`}
                className="text-accent-glow hover:underline"
              >
                Open case
              </Link>
            </>
          )}
        </div>
      </div>
      <button
        onClick={onDismiss}
        className="text-ink-dim hover:text-ink"
        aria-label="Dismiss"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </li>
  );
}

function ToneIcon({ tone }: { tone: Notification["tone"] }) {
  if (tone === "danger")
    return <AlertOctagon className="w-4 h-4 text-signal-danger shrink-0" />;
  if (tone === "warn")
    return <AlertTriangle className="w-4 h-4 text-signal-warn shrink-0" />;
  return <Info className="w-4 h-4 text-signal-info shrink-0" />;
}
