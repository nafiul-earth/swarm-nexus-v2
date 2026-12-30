import clsx from "clsx";

export default function PageHeader({
  eyebrow,
  title,
  subtitle,
  right,
  className,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={clsx(
        "flex flex-wrap items-end justify-between gap-4 px-6 py-5 border-b border-border bg-bg-panel/40",
        className
      )}
    >
      <div className="min-w-[16rem] flex-1">
        {eyebrow && (
          <div className="text-[11px] uppercase tracking-[0.18em] text-ink-dim mb-1">
            {eyebrow}
          </div>
        )}
        <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
        {subtitle && (
          <p className="text-sm text-ink-muted mt-1 max-w-3xl">{subtitle}</p>
        )}
      </div>
      {right && <div className="max-w-full">{right}</div>}
    </div>
  );
}
