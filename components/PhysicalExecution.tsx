"use client";

import { useMemo } from "react";
import {
  Bot,
  Cpu,
  Radio,
  Boxes,
  Truck,
  Battery,
  Activity as ActivityIcon,
  AlertTriangle,
} from "lucide-react";
import clsx from "clsx";
import Pill from "./Pill";
import { PHYSICAL_ASSETS } from "@/lib/continuum";
import type { AssetKind, PhysicalAsset } from "@/lib/types";
import { formatTimestamp } from "@/lib/format";

// Bottom-of-page panel on case detail showing the physical execution
// layer engaged on this case — AMRs, AS/RS, IoT sensors, dock doors.

export default function PhysicalExecution({ caseId }: { caseId: string }) {
  const assets = useMemo(
    () => PHYSICAL_ASSETS.filter((a) => a.caseId === caseId),
    [caseId]
  );

  if (assets.length === 0) return null;

  return (
    <section className="rounded-lg border border-signal-violet/30 bg-signal-violet/5 p-3">
      <header className="flex items-center justify-between mb-2 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <Boxes className="w-4 h-4 text-signal-violet" />
          <div>
            <div className="text-xs uppercase tracking-widest text-signal-violet">
              Physical execution layer
            </div>
            <div className="text-[11px] text-ink-dim">
              AMRs · AS/RS · IoT · dock doors engaged on this case
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-[10px] text-ink-dim">
          <Pill tone="violet">VDA 5050</Pill>
          <Pill tone="violet">OPC UA</Pill>
          <Pill tone="violet">MQTT</Pill>
          <Pill tone="violet">ROS 2</Pill>
        </div>
      </header>
      <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
        {assets.map((a) => (
          <li key={a.id}>
            <AssetCard asset={a} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function AssetCard({ asset }: { asset: PhysicalAsset }) {
  return (
    <article className="rounded-md border border-border bg-bg-panel/60 p-2.5">
      <header className="flex items-start justify-between gap-2 mb-1.5">
        <div className="flex items-center gap-1.5 min-w-0">
          <KindIcon kind={asset.kind} />
          <div className="min-w-0">
            <div className="text-sm text-ink font-medium truncate">
              {asset.name}
            </div>
            <div className="text-[10px] text-ink-dim font-mono truncate">
              {asset.protocol} · {asset.site}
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
      <div className="mt-1.5 text-[9px] text-ink-dim font-mono">
        {asset.lastTelemetry.length > 0
          ? formatTimestamp(asset.lastTelemetry[0].ts)
          : ""}
      </div>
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
