"use client";

import Link from "next/link";
import {
  Bot,
  Cpu,
  Radio,
  Boxes,
  Truck,
  Battery,
  Activity as ActivityIcon,
  AlertTriangle,
  Factory,
} from "lucide-react";
import clsx from "clsx";
import PageHeader from "@/components/PageHeader";
import Pill from "@/components/Pill";
import { PHYSICAL_ASSETS } from "@/lib/continuum";
import type { AssetKind, PhysicalAsset } from "@/lib/types";
import { formatTimestamp } from "@/lib/format";
import { SAMPLE_ORGANIZATION } from "@/lib/mockData";
import { useStore } from "@/lib/store";

// =============================================================
// /physical — Physical execution layer
// AMRs · AS/RS · IoT · dock doors. Standalone page.
// =============================================================

export default function PhysicalExecutionPage() {
  const cases = useStore((s) => s.cases);

  const sites = Array.from(new Set(PHYSICAL_ASSETS.map((a) => a.site)));
  const counts = {
    online: PHYSICAL_ASSETS.filter((a) => a.status === "online").length,
    busy: PHYSICAL_ASSETS.filter((a) => a.status === "busy").length,
    blocked: PHYSICAL_ASSETS.filter((a) => a.status === "blocked").length,
    offline: PHYSICAL_ASSETS.filter((a) => a.status === "offline").length,
  };

  return (
    <>
      <PageHeader
        eyebrow={`${SAMPLE_ORGANIZATION.name} · Physical execution layer`}
        title="Floor, fleet, and field"
        subtitle="AMRs, AS/RS, IoT, dock doors — speaking VDA 5050, ROS 2, OPC UA, MQTT — governed by the same brain that runs the business."
      />

      <div className="p-6 max-w-[1300px] space-y-5">
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <Stat label="Assets total" value={String(PHYSICAL_ASSETS.length)} />
          <Stat label="Online" value={String(counts.online)} tone="ok" />
          <Stat label="Busy" value={String(counts.busy)} tone="info" />
          <Stat label="Blocked" value={String(counts.blocked)} tone="warn" />
        </section>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[10px] uppercase tracking-widest text-ink-dim">
            Protocols on the floor:
          </span>
          <Pill tone="violet">VDA 5050</Pill>
          <Pill tone="violet">OPC UA</Pill>
          <Pill tone="violet">MQTT</Pill>
          <Pill tone="violet">ROS 2</Pill>
        </div>

        {sites.map((site) => {
          const inSite = PHYSICAL_ASSETS.filter((a) => a.site === site);
          return (
            <section
              key={site}
              className="rounded-lg border border-border bg-bg-panel/60"
            >
              <header className="flex items-center justify-between px-4 py-3 border-b border-border">
                <div className="flex items-center gap-2">
                  <Factory className="w-4 h-4 text-signal-violet" />
                  <div>
                    <div className="text-sm font-semibold tracking-tight">
                      {site}
                    </div>
                    <div className="text-[11px] text-ink-dim">
                      {inSite.length} asset{inSite.length === 1 ? "" : "s"}
                    </div>
                  </div>
                </div>
              </header>
              <ul className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2 p-3">
                {inSite.map((a) => {
                  const linkedCase = a.caseId
                    ? cases.find((c) => c.id === a.caseId)
                    : null;
                  return (
                    <li key={a.id}>
                      <AssetCard asset={a} caseTitle={linkedCase?.title} />
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}

        <div className="rounded-lg border border-border bg-bg-panel/40 p-4 text-xs text-ink-muted leading-relaxed max-w-3xl">
          The physical layer is governed end-to-end by the same Continuum
          runtime that drives the business systems above. Robots, dock doors,
          and IoT sensors speak their native protocols (VDA 5050, ROS 2, OPC
          UA, MQTT) — translated and reasoned over by the substrate, not by
          handwritten adapters.
        </div>
      </div>
    </>
  );
}

function Stat({
  label,
  value,
  tone = "neutral",
}: {
  label: string;
  value: string;
  tone?: "neutral" | "ok" | "info" | "warn";
}) {
  const t =
    tone === "ok"
      ? "text-signal-ok"
      : tone === "info"
      ? "text-signal-info"
      : tone === "warn"
      ? "text-signal-warn"
      : "text-ink";
  return (
    <div className="rounded-lg border border-border bg-bg-panel/60 p-4">
      <div className="text-[10px] uppercase tracking-widest text-ink-dim">
        {label}
      </div>
      <div className={`mt-1 text-2xl font-semibold tracking-tight ${t}`}>
        {value}
      </div>
    </div>
  );
}

function AssetCard({
  asset,
  caseTitle,
}: {
  asset: PhysicalAsset;
  caseTitle?: string;
}) {
  return (
    <article className="rounded-md border border-border bg-bg-subtle/40 p-2.5 h-full">
      <header className="flex items-start justify-between gap-2 mb-1.5">
        <div className="flex items-center gap-1.5 min-w-0">
          <KindIcon kind={asset.kind} />
          <div className="min-w-0">
            <div className="text-sm text-ink font-medium truncate">
              {asset.name}
            </div>
            <div className="text-[10px] text-ink-dim font-mono truncate">
              {asset.protocol} · {asset.kind}
            </div>
          </div>
        </div>
        <StatusPill status={asset.status} />
      </header>
      {asset.battery !== undefined && (
        <div className="flex items-center gap-1.5 mb-1.5">
          <Battery className="w-3 h-3 text-ink-dim" />
          <div className="flex-1 h-1 bg-bg-hover rounded-full overflow-hidden">
            <div
              className={clsx(
                "h-full",
                asset.battery > 0.5
                  ? "bg-signal-ok"
                  : asset.battery > 0.2
                  ? "bg-signal-warn"
                  : "bg-signal-danger"
              )}
              style={{ width: `${asset.battery * 100}%` }}
            />
          </div>
          <span className="text-[10px] font-mono text-ink-dim">
            {Math.round(asset.battery * 100)}%
          </span>
        </div>
      )}
      {asset.lastCommand && (
        <div className="rounded bg-black/30 border border-border px-1.5 py-1 mb-1.5">
          <div className="text-[9px] uppercase tracking-widest text-ink-dim">
            Last command
          </div>
          <div className="text-[11px] font-mono text-ink leading-snug truncate">
            {asset.lastCommand}
          </div>
        </div>
      )}
      <ul className="space-y-0.5">
        {asset.lastTelemetry.slice(0, 4).map((t, i) => (
          <li
            key={i}
            className="flex items-center justify-between gap-1.5 text-[10px]"
          >
            <span className="text-ink-dim font-mono truncate min-w-[80px]">
              {t.metric}
            </span>
            <span className="text-ink font-mono truncate">{t.value}</span>
          </li>
        ))}
      </ul>
      {caseTitle && asset.caseId && (
        <div className="mt-2 pt-2 border-t border-border text-[10px] text-ink-dim">
          on case:{" "}
          <Link
            href={`/cases/${asset.caseId}`}
            className="text-accent-glow hover:underline"
          >
            {caseTitle}
          </Link>
        </div>
      )}
    </article>
  );
}

function KindIcon({ kind }: { kind: AssetKind }) {
  const m: Record<AssetKind, React.ReactNode> = {
    amr: <Bot className="w-3.5 h-3.5 text-signal-info" />,
    asrs: <Boxes className="w-3.5 h-3.5 text-signal-ok" />,
    "robotic-arm": <Cpu className="w-3.5 h-3.5 text-signal-violet" />,
    "iot-sensor": <Radio className="w-3.5 h-3.5 text-signal-warn" />,
    yard: <Truck className="w-3.5 h-3.5 text-ink-muted" />,
    dock: <Truck className="w-3.5 h-3.5 text-ink-muted" />,
  };
  return <>{m[kind]}</>;
}

function StatusPill({ status }: { status: PhysicalAsset["status"] }) {
  if (status === "online")
    return (
      <Pill tone="ok">
        <ActivityIcon className="w-3 h-3" />
        online
      </Pill>
    );
  if (status === "busy")
    return (
      <Pill tone="info">
        <ActivityIcon className="w-3 h-3" />
        busy
      </Pill>
    );
  if (status === "blocked")
    return (
      <Pill tone="warn">
        <AlertTriangle className="w-3 h-3" />
        blocked
      </Pill>
    );
  return <Pill tone="neutral">offline</Pill>;
}
