"use client";

import Link from "next/link";
import {
  Network,
  Cpu,
  Brain,
  ShieldCheck,
  Boxes,
  Database,
  ArrowDown,
  ArrowUp,
  ExternalLink,
  Cog,
  Factory,
} from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { SAMPLE_ORGANIZATION } from "@/lib/mockData";

// =============================================================
// /architecture — three-layer Continuum overview.
// Mirrors the reference architecture slide in the pitch deck.
// =============================================================

export default function ArchitecturePage() {
  return (
    <>
      <PageHeader
        eyebrow={`${SAMPLE_ORGANIZATION.name} · Architecture`}
        title="One substrate. Three layers. Closed loop."
        subtitle="Continuum sits between the business systems that plan and the physical execution that delivers — sensing, deciding, actuating, and proving in one runtime."
        right={
          <div className="flex items-center gap-2">
            <Link
              href="/partners"
              className="inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-md border border-accent/30 bg-accent/10 text-accent-glow"
            >
              Translation Cortex
            </Link>
            <Link
              href="/processes"
              className="inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-md border border-border text-ink-muted hover:text-ink"
            >
              Goal-Policy Compiler
            </Link>
          </div>
        }
      />
      <div className="p-6 space-y-4 max-w-[1300px]">
        <Layer
          tone="info"
          title="Business systems layer"
          subtitle="ERP · WMS · TMS · OMS · EDI partner network · carrier APIs · watsonx Orchestrate agents"
          items={[
            "SAP S/4HANA",
            "Manhattan WMS",
            "Oracle TMS",
            "OMS",
            "Sterling B2B partners",
            "Carrier APIs",
            "watsonx Orchestrate",
          ]}
        />

        <FlowDownArrow
          left="events · documents · signals"
          right="decisions · actions · evidence"
        />

        <Continuum />

        <FlowDownArrow
          left="commands · routes · policies"
          right="telemetry · state · exceptions"
        />

        <Layer
          tone="violet"
          title="Physical execution layer"
          subtitle="AMRs · AS/RS · robotic arms · IoT · vision-language-action models · yard / dock"
          items={[
            "AMRs (VDA 5050)",
            "AS/RS (OPC UA)",
            "Robotic arms (ROS 2)",
            "IoT sensors (MQTT)",
            "Cold-chain trailers",
            "Dock doors",
            "Yard systems",
          ]}
          rightCta={
            <Link
              href="/cases/case-missing-shipment-140m"
              className="text-[11px] px-2 py-0.5 rounded border border-accent/30 bg-accent/10 text-accent-glow"
            >
              See live assets →
            </Link>
          }
        />

        {/* Footer copy */}
        <div className="rounded-lg border border-border bg-bg-panel/40 p-4 text-xs text-ink-muted leading-relaxed max-w-3xl">
          All four substrate components ship as managed services on OpenShift
          and integrate natively with DecisionMesh, watsonx.governance, and
          Guardium AI Security. Each component is exposed as an MCP server so
          non-IBM agents (Claude, OpenAI, customer-built) can call them —
          Continuum monetizes the substrate, not the agents on top.
        </div>
      </div>
    </>
  );
}

// ---------- layer card ----------

function Layer({
  tone,
  title,
  subtitle,
  items,
  rightCta,
}: {
  tone: "info" | "violet";
  title: string;
  subtitle: string;
  items: string[];
  rightCta?: React.ReactNode;
}) {
  const toneClass =
    tone === "info"
      ? "border-signal-info/30 bg-signal-info/5"
      : "border-signal-violet/30 bg-signal-violet/5";
  return (
    <section className={`rounded-lg border ${toneClass} p-4`}>
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <div className="text-[11px] uppercase tracking-widest text-ink-dim">
            {tone === "info" ? "Top layer" : "Bottom layer"}
          </div>
          <div className="text-base font-semibold tracking-tight">{title}</div>
          <div className="text-xs text-ink-muted mt-0.5">{subtitle}</div>
        </div>
        {rightCta}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {items.map((it) => (
          <span
            key={it}
            className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded border border-border bg-bg-subtle text-ink"
          >
            {tone === "info" ? (
              <Database className="w-3 h-3 text-signal-info" />
            ) : (
              <Factory className="w-3 h-3 text-signal-violet" />
            )}
            {it}
          </span>
        ))}
      </div>
    </section>
  );
}

// ---------- the four-component band ----------

function Continuum() {
  const cards = [
    {
      key: "tc",
      title: "Universal Translation Cortex",
      icon: <Network className="w-3.5 h-3.5" />,
      tone: "border-accent/40 bg-accent/10 text-accent-glow",
      copy: "Foundation model · any format, any protocol, any partner. Onboards in days, not weeks.",
      href: "/partners",
      hrefLabel: "Open partner board",
    },
    {
      key: "oi",
      title: "Operational Intelligence",
      icon: <Brain className="w-3.5 h-3.5" />,
      tone: "border-signal-violet/40 bg-signal-violet/10 text-signal-violet",
      copy: "LLM + tools + agents + agentic AI + world model AI. The cognitive substrate.",
      href: "/today",
      hrefLabel: "See it acting",
    },
    {
      key: "gpc",
      title: "Goal-Policy Compiler",
      icon: <ShieldCheck className="w-3.5 h-3.5" />,
      tone: "border-signal-warn/40 bg-signal-warn/10 text-signal-warn",
      copy: "KPIs → deterministic policies. Industry packs ship pre-built (FDA, AS9100, IATF, GS1).",
      href: "/processes",
      hrefLabel: "Browse processes",
    },
    {
      key: "tes",
      title: "Trust & Evidence Spine",
      icon: <Cpu className="w-3.5 h-3.5" />,
      tone: "border-signal-ok/40 bg-signal-ok/10 text-signal-ok",
      copy: "Signed decision log. Lineage end-to-end. Replayable for regulators, partners, auditors.",
      href: "/cases/case-missing-shipment-140m",
      hrefLabel: "See the audit trail",
    },
  ];
  return (
    <section className="rounded-lg border-2 border-accent/40 bg-bg-panel/80 p-4 shadow-[0_0_40px_-10px_rgba(91,141,255,0.4)]">
      <div className="flex items-baseline justify-between mb-3">
        <div>
          <div className="text-[11px] uppercase tracking-widest text-accent-glow">
            watsonx Continuum · cognitive runtime
          </div>
          <div className="text-base font-semibold tracking-tight">
            Senses · Reasons · Decides · Actuates · Proves
          </div>
        </div>
        <div className="text-[10px] text-ink-dim font-mono">
          peer to Orchestrate · GoalNexus · governance · DecisionMesh
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-2.5">
        {cards.map((card) => (
          <Link
            key={card.key}
            href={card.href}
            className={`group rounded-md border p-3 hover:bg-bg-hover/40 transition-colors ${card.tone.replace(
              "text-",
              "hover:border-"
            )} ${card.tone}`}
          >
            <div className="flex items-center gap-1.5 mb-1">
              {card.icon}
              <span className="text-[10px] uppercase tracking-widest">
                {card.title}
              </span>
            </div>
            <p className="text-xs text-ink leading-snug">{card.copy}</p>
            <div className="text-[10px] mt-2 inline-flex items-center gap-1 opacity-80 group-hover:opacity-100">
              {card.hrefLabel}
              <ExternalLink className="w-3 h-3" />
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

// ---------- flow arrow between layers ----------

function FlowDownArrow({ left, right }: { left: string; right: string }) {
  return (
    <div className="flex items-center justify-between gap-3 px-2">
      <div className="flex items-center gap-2 text-[11px] text-ink-muted">
        <ArrowDown className="w-3.5 h-3.5 text-signal-info" />
        <span>{left}</span>
      </div>
      <div className="flex items-center gap-2 text-[11px] text-ink-muted">
        <span>{right}</span>
        <ArrowUp className="w-3.5 h-3.5 text-signal-ok" />
      </div>
    </div>
  );
}
