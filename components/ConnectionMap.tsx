"use client";

import { useMemo } from "react";
import type { Process } from "@/lib/types";

// Renders a 3-column flow: Goals · Workers · (Policies + Knowledge)
// Lines are drawn from each worker to the entities it's connected to.
// Selecting an entity dims everything not on its connection set.

type Sel = { kind: "goal" | "policy" | "knowledge" | "worker"; id: string } | null;

export default function ConnectionMap({
  process,
  selected,
  onSelect,
}: {
  process: Process;
  selected: Sel;
  onSelect: (s: Sel) => void;
}) {
  const W = 760;
  const COL_W = 220;
  const ROW_H = 30;
  const PAD_TOP = 32;
  const PAD_X = 12;

  // column x positions (centers)
  const colX = [PAD_X + COL_W / 2, W / 2, W - PAD_X - COL_W / 2];

  // right column: policies + knowledge, separated by a small gap
  const right = [
    ...process.policies.map((p) => ({ id: p.id, label: p.rule, kind: "policy" as const })),
    ...process.knowledge.map((k) => ({
      id: k.id,
      label: k.trigger,
      kind: "knowledge" as const,
    })),
  ];
  const left = process.goals.map((g) => ({ id: g.id, label: g.name, kind: "goal" as const }));
  const mid = process.workers.map((w) => ({
    id: w.id,
    label: w.name,
    kind: "worker" as const,
    type: w.type,
  }));

  const maxRows = Math.max(left.length, mid.length, right.length, 1);
  const H = PAD_TOP + maxRows * ROW_H + 16;

  const yFor = (col: "L" | "M" | "R", i: number) => PAD_TOP + i * ROW_H + ROW_H / 2;

  // Build positional index for nodes
  const pos = useMemo(() => {
    const m = new Map<string, { x: number; y: number; col: "L" | "M" | "R" }>();
    left.forEach((n, i) => m.set(n.id, { x: colX[0], y: yFor("L", i), col: "L" }));
    mid.forEach((n, i) => m.set(n.id, { x: colX[1], y: yFor("M", i), col: "M" }));
    right.forEach((n, i) => m.set(n.id, { x: colX[2], y: yFor("R", i), col: "R" }));
    return m;
  }, [process]);

  // Build edges: workers → goals, workers → policies, workers → knowledge
  const edges = useMemo(() => {
    const list: { from: string; to: string; kind: "goal" | "policy" | "knowledge" }[] = [];
    for (const w of process.workers) {
      for (const id of w.connectedGoalIds) list.push({ from: w.id, to: id, kind: "goal" });
      for (const id of w.connectedPolicyIds) list.push({ from: w.id, to: id, kind: "policy" });
      for (const id of w.connectedKnowledgeIds)
        list.push({ from: w.id, to: id, kind: "knowledge" });
    }
    return list;
  }, [process]);

  // Active edges: when something is selected, only those that touch the selection
  function isEdgeActive(e: { from: string; to: string }) {
    if (!selected) return true;
    if (selected.kind === "worker") return e.from === selected.id;
    return e.to === selected.id;
  }
  function isNodeActive(id: string) {
    if (!selected) return true;
    if (selected.id === id) return true;
    if (selected.kind === "worker") {
      const w = process.workers.find((x) => x.id === selected.id);
      if (!w) return false;
      return (
        w.connectedGoalIds.includes(id) ||
        w.connectedPolicyIds.includes(id) ||
        w.connectedKnowledgeIds.includes(id)
      );
    }
    // entity selected — active if any worker connects it
    return process.workers.some((w) => {
      if (selected.kind === "goal") return w.id === id ? true : false;
      return false;
    }) || process.workers.some((w) => {
      const set =
        selected.kind === "goal"
          ? w.connectedGoalIds
          : selected.kind === "policy"
          ? w.connectedPolicyIds
          : w.connectedKnowledgeIds;
      return set.includes(selected.id) && (w.id === id || id === selected.id);
    });
  }

  function nodeOpacity(id: string) {
    return isNodeActive(id) ? 1 : 0.25;
  }

  function edgeStroke(kind: "goal" | "policy" | "knowledge") {
    if (kind === "goal") return "#5b8dff";
    if (kind === "policy") return "#d29922";
    return "#a371f7";
  }

  return (
    <div className="rounded-lg border border-border bg-bg-panel/60 p-3 overflow-auto">
      <div className="flex items-center justify-between mb-2">
        <div className="text-xs uppercase tracking-widest text-ink-dim">
          Connection map
        </div>
        <div className="flex items-center gap-3 text-[10px] text-ink-dim">
          <Legend color="#5b8dff" label="serves goal" />
          <Legend color="#d29922" label="bound by policy" />
          <Legend color="#a371f7" label="uses knowledge" />
        </div>
      </div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        height={H}
        className="block"
      >
        {/* Column headers */}
        <text x={colX[0]} y={16} textAnchor="middle" fill="#6e7681" fontSize="10" letterSpacing="2">
          GOALS
        </text>
        <text x={colX[1]} y={16} textAnchor="middle" fill="#6e7681" fontSize="10" letterSpacing="2">
          WORKERS
        </text>
        <text x={colX[2]} y={16} textAnchor="middle" fill="#6e7681" fontSize="10" letterSpacing="2">
          POLICIES + KNOWLEDGE
        </text>

        {/* Edges */}
        {edges.map((e, i) => {
          const a = pos.get(e.from);
          const b = pos.get(e.to);
          if (!a || !b) return null;
          const active = isEdgeActive(e);
          // bezier curve with horizontal control points
          const cx1 = (a.x + b.x) / 2;
          const cx2 = (a.x + b.x) / 2;
          const path = `M${a.x},${a.y} C${cx1},${a.y} ${cx2},${b.y} ${b.x},${b.y}`;
          return (
            <path
              key={i}
              d={path}
              fill="none"
              stroke={edgeStroke(e.kind)}
              strokeOpacity={active ? 0.7 : 0.1}
              strokeWidth={active ? 1.5 : 1}
            />
          );
        })}

        {/* Nodes — left (goals) */}
        {left.map((n, i) => (
          <Node
            key={n.id}
            x={colX[0]}
            y={yFor("L", i)}
            label={n.label}
            tone="#5b8dff"
            opacity={nodeOpacity(n.id)}
            selected={selected?.id === n.id}
            onClick={() =>
              onSelect(
                selected?.id === n.id ? null : { kind: "goal", id: n.id }
              )
            }
            anchor="end"
          />
        ))}
        {/* Nodes — middle (workers) */}
        {mid.map((n, i) => (
          <Node
            key={n.id}
            x={colX[1]}
            y={yFor("M", i)}
            label={n.label}
            tone="#3fb950"
            opacity={nodeOpacity(n.id)}
            selected={selected?.id === n.id}
            onClick={() =>
              onSelect(
                selected?.id === n.id ? null : { kind: "worker", id: n.id }
              )
            }
            anchor="middle"
          />
        ))}
        {/* Nodes — right (policies + knowledge) */}
        {right.map((n, i) => (
          <Node
            key={n.id}
            x={colX[2]}
            y={yFor("R", i)}
            label={truncate(n.label, 36)}
            tone={n.kind === "policy" ? "#d29922" : "#a371f7"}
            opacity={nodeOpacity(n.id)}
            selected={selected?.id === n.id}
            onClick={() =>
              onSelect(
                selected?.id === n.id ? null : { kind: n.kind, id: n.id }
              )
            }
            anchor="start"
          />
        ))}
      </svg>
    </div>
  );
}

function Node({
  x,
  y,
  label,
  tone,
  opacity,
  selected,
  onClick,
  anchor,
}: {
  x: number;
  y: number;
  label: string;
  tone: string;
  opacity: number;
  selected: boolean;
  onClick: () => void;
  anchor: "start" | "middle" | "end";
}) {
  return (
    <g
      onClick={onClick}
      style={{ cursor: "pointer", opacity }}
      transform={`translate(${x},${y})`}
    >
      <circle
        r={selected ? 5.5 : 4}
        fill={tone}
        stroke={selected ? "white" : "transparent"}
        strokeWidth="1"
      />
      <text
        x={anchor === "start" ? 10 : anchor === "end" ? -10 : 0}
        y={anchor === "middle" ? 16 : 4}
        textAnchor={anchor}
        fill="#e6edf3"
        fontSize="11"
      >
        {label}
      </text>
    </g>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1">
      <span
        className="inline-block w-3 h-0.5 rounded-full"
        style={{ background: color }}
      />
      {label}
    </span>
  );
}

function truncate(s: string, n: number) {
  return s.length > n ? s.slice(0, n - 1) + "…" : s;
}
