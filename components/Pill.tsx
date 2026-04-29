import clsx from "clsx";

export default function Pill({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: "neutral" | "ok" | "warn" | "danger" | "info" | "violet";
  className?: string;
}) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium border",
        tone === "neutral" && "bg-bg-subtle border-border text-ink-muted",
        tone === "ok" && "bg-signal-ok/10 border-signal-ok/30 text-signal-ok",
        tone === "warn" && "bg-signal-warn/10 border-signal-warn/30 text-signal-warn",
        tone === "danger" && "bg-signal-danger/10 border-signal-danger/30 text-signal-danger",
        tone === "info" && "bg-signal-info/10 border-signal-info/30 text-signal-info",
        tone === "violet" && "bg-signal-violet/10 border-signal-violet/30 text-signal-violet",
        className
      )}
    >
      {children}
    </span>
  );
}
