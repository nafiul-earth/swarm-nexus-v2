"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Network,
  Briefcase,
  LineChart,
  Activity,
  Building2,
  Sun,
  Boxes,
  Plug,
  ShieldCheck,
  KeyRound,
  Factory,
  Lightbulb,
  History,
  Sparkles,
  Workflow,
} from "lucide-react";
import clsx from "clsx";
import { SAMPLE_ORGANIZATION } from "@/lib/mockData";

const NAV = [
  { href: "/today", label: "Today", icon: Sun },
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/architecture", label: "Architecture", icon: Boxes },
  { href: "/partners", label: "Partner onboarding", icon: Plug },
  { href: "/policy-packs", label: "Policy packs", icon: ShieldCheck },
  { href: "/physical", label: "Physical layer", icon: Factory },
  { href: "/processes", label: "Processes", icon: Network },
  { href: "/cases", label: "Cases", icon: Briefcase },
  { href: "/tasks", label: "Task view", icon: Workflow },
  { href: "/plan", label: "Plan mode", icon: Sparkles },
  { href: "/knowledge", label: "Knowledge", icon: Lightbulb },
  { href: "/replay", label: "Replay & audit", icon: History },
  { href: "/trust-spine", label: "Trust spine", icon: KeyRound },
  { href: "/executive", label: "Executive view", icon: LineChart },
];

export default function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="hidden md:flex w-60 shrink-0 flex-col border-r border-border bg-bg-panel/70">
      <div className="px-4 py-5 border-b border-border">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="relative w-7 h-7 rounded-md bg-gradient-to-br from-accent to-signal-violet flex items-center justify-center">
            <Activity className="w-4 h-4 text-white" />
          </div>
          <div className="leading-tight">
            <div className="text-sm font-semibold tracking-tight">SwarmNexus</div>
            <div className="text-[10px] uppercase tracking-widest text-ink-dim">
              Decision mesh · v2
            </div>
          </div>
        </Link>
      </div>

      <div className="px-4 py-3 border-b border-border">
        <div className="flex items-center gap-2">
          <Building2 className="w-3.5 h-3.5 text-ink-dim" />
          <div className="leading-tight min-w-0">
            <div className="text-[10px] uppercase tracking-widest text-ink-dim">
              Organization
            </div>
            <div className="text-sm font-medium truncate">
              {SAMPLE_ORGANIZATION.name}
            </div>
            <div className="text-[10px] text-ink-dim truncate">
              {SAMPLE_ORGANIZATION.industry}
            </div>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-2 space-y-0.5">
        {NAV.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                "flex items-center gap-2.5 px-3 py-2 rounded-md text-sm transition-colors",
                active
                  ? "bg-bg-hover text-ink"
                  : "text-ink-muted hover:text-ink hover:bg-bg-subtle"
              )}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="p-3 border-t border-border text-[11px] text-ink-dim leading-relaxed">
        <div>Goal-driven. Contract-based.</div>
        <div>Adaptive. Human-in-the-loop.</div>
      </div>
    </aside>
  );
}
