// =============================================================
// Intelligence Q&A — structured, NOT a chatbot.
// Heuristic answers derived from current case/process state.
// Each answer is: a paragraph + bullets of evidence + actions.
// =============================================================

import type { Case, Process, Task } from "./types";

export type InquiryScope =
  | { kind: "case"; caseId: string }
  | { kind: "process"; processId: string }
  | { kind: "global" };

export interface InquiryAnswer {
  id: string;
  question: string;
  paragraph: string;
  evidence: string[];
  suggestedActions: { label: string; href?: string; intent?: string }[];
  confidence: number; // 0..1
  ts: string;
}

const QID = () =>
  `qa-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

// Quick-prompt templates by scope
export const CASE_PROMPTS = [
  "Why is confidence low?",
  "What's blocking progress?",
  "Recommend the next action",
  "What would happen if I approve the top action?",
  "Which goals are at risk?",
];

export const PROCESS_PROMPTS = [
  "How healthy is this process?",
  "Which goals are uncovered?",
  "Which policies are not enforced?",
  "What would a typical case look like?",
];

export const GLOBAL_PROMPTS = [
  "What needs my attention right now?",
  "What's the highest-risk case?",
  "Which processes are underutilized?",
];

// ---- Case Q&A ------------------------------------------------

export function answerForCase(c: Case, p: Process | undefined, q: string): InquiryAnswer {
  const ql = q.toLowerCase();
  const ts = new Date().toISOString();

  if (ql.includes("confidence")) {
    const lowest = [...c.tasks]
      .filter((t) => t.status !== "completed")
      .sort((a, b) => a.confidence - b.confidence)[0];
    if (lowest) {
      return {
        id: QID(),
        question: q,
        paragraph: `Overall case confidence is ${pct(c.confidence)}. The single biggest drag is "${lowest.name}" — ${pct(
          lowest.confidence
        )} confidence with ${lowest.uncertainty} uncertainty. ${
          lowest.requiresHuman
            ? "Resolving the human ask on that task is the fastest way to lift confidence."
            : "Letting the system step run further should improve it without intervention."
        }`,
        evidence: [
          `${countByStatus(c.tasks, "running")} tasks running, ${countByStatus(
            c.tasks,
            "blocked"
          )} blocked, ${countByStatus(c.tasks, "pending")} pending.`,
          ...(lowest.evidence ?? []).map((e) => `[${lowest.name}] ${e}`),
        ],
        suggestedActions: lowest.requiresHuman
          ? [{ label: `Open ${lowest.name}`, intent: "task" }]
          : [{ label: "Run simulation tick", intent: "tick" }],
        confidence: 0.86,
        ts,
      };
    }
  }

  if (ql.includes("blocking") || ql.includes("blocked")) {
    const blocked = c.tasks.filter((t) => t.status === "blocked");
    const pending = c.tasks.filter((t) => t.status === "pending" && t.requiresHuman);
    const reasons = [
      ...blocked.map((t) => `Blocked: ${t.name}${t.assignedTo ? ` (assigned ${t.assignedTo})` : ""}.`),
      ...pending.map(
        (t) =>
          `Pending human: ${t.name}${
            t.assignedTo ? ` — awaits ${t.assignedTo}` : ""
          }.`
      ),
    ];
    return {
      id: QID(),
      question: q,
      paragraph:
        reasons.length === 0
          ? "Nothing is blocking right now — the mesh is progressing autonomously."
          : `${blocked.length} task${
              blocked.length === 1 ? "" : "s"
            } blocked, ${pending.length} waiting on humans. The fastest unblocks are at the top of the action panel.`,
      evidence: reasons,
      suggestedActions: [{ label: "Open Action panel", intent: "actions" }],
      confidence: 0.92,
      ts,
    };
  }

  if (
    ql.includes("next action") ||
    ql.includes("recommend") ||
    ql.includes("what should i")
  ) {
    const open = c.pendingActions.filter((a) => !a.resolved);
    const top = open[0];
    if (top) {
      return {
        id: QID(),
        question: q,
        paragraph: `Highest-leverage action right now is "${top.title}". ${top.detail}`,
        evidence: open.slice(1, 4).map((a) => `Also pending: ${a.title}`),
        suggestedActions: [
          { label: "Open Action panel", intent: "actions" },
          ...(c.decisionOptions && c.decisionOptions.length > 0
            ? [{ label: "Run dry-run simulation", intent: "simulate" }]
            : []),
        ],
        confidence: 0.88,
        ts,
      };
    }
    return {
      id: QID(),
      question: q,
      paragraph: "No pending human actions. Watching for system-task confidence to rise.",
      evidence: [],
      suggestedActions: [],
      confidence: 0.7,
      ts,
    };
  }

  if (ql.includes("if i approve") || ql.includes("what would happen")) {
    const top = c.pendingActions.filter((a) => !a.resolved)[0];
    const opt = c.decisionOptions?.[0];
    if (top && opt) {
      return {
        id: QID(),
        question: q,
        paragraph: `Approving "${top.title}" maps to "${opt.label}". Expected SLA delta ${
          opt.expectedSlaDeltaH > 0 ? "+" : ""
        }${opt.expectedSlaDeltaH}h, expected cost ${euro(opt.expectedCostEUR)}. Policy compliant: ${
          opt.policyCompliant ? "yes" : "no"
        }.`,
        evidence: opt.kpiImpact.map((k) => `${k.kpi}: ${k.delta}`),
        suggestedActions: [
          { label: "Open dry-run dialog", intent: "simulate" },
          { label: "Approve", intent: "approve" },
        ],
        confidence: opt.confidence,
        ts,
      };
    }
  }

  if (ql.includes("goals") && ql.includes("risk")) {
    const rb = c.riskBreakdown;
    if (rb && p) {
      const ordered = [
        { label: "SLA", value: rb.sla },
        { label: "Financial", value: rb.financial },
        { label: "Compliance", value: rb.compliance },
      ].sort((a, b) => b.value - a.value);
      return {
        id: QID(),
        question: q,
        paragraph: `${ordered[0].label} risk is highest at ${pct(
          ordered[0].value
        )}. The goals most at risk are those depending on it.`,
        evidence: [
          ...ordered.map((o) => `${o.label} risk: ${pct(o.value)}`),
          ...p.goals
            .filter((g) => g.priority === "primary")
            .map((g) => `Primary goal: ${g.name}`),
        ],
        suggestedActions: [{ label: "Open Studio", intent: "studio" }],
        confidence: 0.82,
        ts,
      };
    }
  }

  // fallback summary
  return summaryForCase(c, p, q);
}

function summaryForCase(c: Case, p: Process | undefined, q: string): InquiryAnswer {
  return {
    id: QID(),
    question: q,
    paragraph: `${c.title} — risk ${c.riskLevel}, status ${c.status.replace("_", " ")}, confidence ${pct(
      c.confidence
    )}. ${c.tasks.filter((t) => t.status === "running").length} tasks running, ${c.pendingActions.filter((a) => !a.resolved).length} actions waiting on a human.${
      p ? ` Driven by process "${p.name}".` : ""
    }`,
    evidence: [
      `Tasks: ${countByStatus(c.tasks, "completed")} completed, ${countByStatus(
        c.tasks,
        "running"
      )} running, ${countByStatus(c.tasks, "blocked")} blocked, ${countByStatus(
        c.tasks,
        "pending"
      )} pending.`,
      ...(c.suggestions.slice(0, 2).map((s) => s.title)),
    ],
    suggestedActions: [],
    confidence: 0.7,
    ts: new Date().toISOString(),
  };
}

// ---- Process Q&A ---------------------------------------------

export function answerForProcess(p: Process, q: string): InquiryAnswer {
  const ql = q.toLowerCase();
  const ts = new Date().toISOString();

  // Coverage analysis
  const orphanGoals = p.goals.filter(
    (g) => !p.workers.some((w) => w.connectedGoalIds.includes(g.id))
  );
  const orphanPolicies = p.policies.filter(
    (po) => !p.workers.some((w) => w.connectedPolicyIds.includes(po.id))
  );
  const totalConnections = p.workers.reduce(
    (acc, w) =>
      acc +
      w.connectedGoalIds.length +
      w.connectedPolicyIds.length +
      w.connectedKnowledgeIds.length +
      w.connectedKpiIds.length,
    0
  );

  if (ql.includes("healthy") || ql.includes("health") || ql.includes("score")) {
    const max =
      p.workers.length *
      (p.goals.length + p.policies.length + p.knowledge.length + p.kpis.length);
    const density = max === 0 ? 0 : totalConnections / max;
    return {
      id: QID(),
      question: q,
      paragraph: `${p.name} has ${p.workers.length} workers carrying ${totalConnections} connections at ${pct(
        density
      )} density. ${orphanGoals.length} goals and ${orphanPolicies.length} policies are not bound to a worker.`,
      evidence: [
        `Goals: ${p.goals.length}, KPIs: ${p.kpis.length}, Policies: ${p.policies.length}, Knowledge: ${p.knowledge.length}.`,
        `Connection density: ${pct(density)}.`,
      ],
      suggestedActions: [{ label: "Open Studio", intent: "studio" }],
      confidence: 0.85,
      ts,
    };
  }

  if (ql.includes("uncovered") || ql.includes("orphan goal")) {
    return {
      id: QID(),
      question: q,
      paragraph:
        orphanGoals.length === 0
          ? "Every goal has at least one worker. No coverage gaps."
          : `${orphanGoals.length} goal${orphanGoals.length === 1 ? "" : "s"} have no worker assigned. The intelligence layer would surface this as a coverage gap when a case opens.`,
      evidence: orphanGoals.map((g) => `Uncovered: ${g.name}`),
      suggestedActions: orphanGoals.length
        ? [{ label: "Open Studio", intent: "studio" }]
        : [],
      confidence: 0.95,
      ts,
    };
  }

  if (ql.includes("policies") && (ql.includes("enforced") || ql.includes("not"))) {
    return {
      id: QID(),
      question: q,
      paragraph:
        orphanPolicies.length === 0
          ? "All policies are bound to at least one worker — enforcement is distributed."
          : `${orphanPolicies.length} polic${
              orphanPolicies.length === 1 ? "y is" : "ies are"
            } not bound to any worker. Enforcement falls on the intelligence layer alone.`,
      evidence: orphanPolicies.map((po) => `Unenforced: ${po.rule}`),
      suggestedActions: orphanPolicies.length
        ? [{ label: "Open Studio", intent: "studio" }]
        : [],
      confidence: 0.92,
      ts,
    };
  }

  if (ql.includes("typical case")) {
    return {
      id: QID(),
      question: q,
      paragraph: `A typical case on ${p.name} would generate roughly ${
        p.workers.length * 2
      } candidate tasks across ${p.workers.length} workers. ${
        p.policies.filter((po) => po.severity === "hard").length
      } hard polic${
        p.policies.filter((po) => po.severity === "hard").length === 1 ? "y" : "ies"
      } would surface as approval gates.`,
      evidence: p.workers
        .slice(0, 4)
        .map(
          (w) =>
            `${w.name} (${w.type}) — would touch ${
              w.connectedGoalIds.length
            } goal${w.connectedGoalIds.length === 1 ? "" : "s"}.`
        ),
      suggestedActions: [{ label: "Open existing cases", intent: "cases" }],
      confidence: 0.78,
      ts,
    };
  }

  return {
    id: QID(),
    question: q,
    paragraph: `${p.name} (v${p.version}) — ${p.goals.length} goals, ${p.policies.length} policies, ${p.knowledge.length} knowledge rules, ${p.workers.length} workers.`,
    evidence: [],
    suggestedActions: [{ label: "Open Studio", intent: "studio" }],
    confidence: 0.7,
    ts,
  };
}

// ---- Global Q&A ---------------------------------------------

export function answerForGlobal(
  cases: Case[],
  processes: Process[],
  q: string
): InquiryAnswer {
  const ql = q.toLowerCase();
  const ts = new Date().toISOString();

  if (ql.includes("attention") || ql.includes("right now")) {
    const totalActions = cases.reduce(
      (acc, c) => acc + c.pendingActions.filter((a) => !a.resolved).length,
      0
    );
    const critical = cases.filter((c) => c.riskLevel === "critical");
    return {
      id: QID(),
      question: q,
      paragraph: `${totalActions} actions waiting on a human across ${cases.length} cases. ${critical.length} case${critical.length === 1 ? " is" : "s are"} marked critical.`,
      evidence: critical.map((c) => `Critical: ${c.title}`),
      suggestedActions: [{ label: "Open Today screen", intent: "today" }],
      confidence: 0.9,
      ts,
    };
  }

  if (ql.includes("highest-risk") || ql.includes("riskiest")) {
    const top = [...cases].sort((a, b) => {
      const r = riskScore(b) - riskScore(a);
      return r;
    })[0];
    if (top) {
      return {
        id: QID(),
        question: q,
        paragraph: `${top.title} is highest-risk: ${top.riskLevel}, ${euro(
          top.financialImpactEUR
        )} at stake, confidence ${pct(top.confidence)}.`,
        evidence: top.riskBreakdown
          ? [
              `SLA risk: ${pct(top.riskBreakdown.sla)}`,
              `Financial risk: ${pct(top.riskBreakdown.financial)}`,
              `Compliance risk: ${pct(top.riskBreakdown.compliance)}`,
            ]
          : [],
        suggestedActions: [{ label: "Open case", intent: "case", href: `/cases/${top.id}` }],
        confidence: 0.88,
        ts,
      };
    }
  }

  if (ql.includes("underutilized") || ql.includes("unused")) {
    const counts = processes.map((p) => ({
      p,
      cases: cases.filter((c) => c.processId === p.id).length,
    }));
    const cold = counts.filter((c) => c.cases === 0);
    return {
      id: QID(),
      question: q,
      paragraph:
        cold.length === 0
          ? "Every process has at least one live case."
          : `${cold.length} process${cold.length === 1 ? " has" : "es have"} no live cases.`,
      evidence: cold.map(
        (c) => `${c.p.name} — ${c.p.workers.length} workers, no cases`
      ),
      suggestedActions: cold.length
        ? [{ label: "Open processes", intent: "processes" }]
        : [],
      confidence: 0.82,
      ts,
    };
  }

  return {
    id: QID(),
    question: q,
    paragraph: `${cases.length} cases across ${processes.length} processes. ${cases.filter((c) => c.status !== "resolved").length} open.`,
    evidence: [],
    suggestedActions: [],
    confidence: 0.7,
    ts,
  };
}

// ---- helpers ----

function pct(n: number) {
  return `${Math.round(n * 100)}%`;
}
function euro(n?: number) {
  if (n === undefined) return "—";
  if (n >= 1_000_000) return `€${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `€${(n / 1_000).toFixed(0)}K`;
  return `€${n}`;
}
function countByStatus(tasks: Task[], status: Task["status"]) {
  return tasks.filter((t) => t.status === status).length;
}
function riskScore(c: Case) {
  const map = { low: 1, medium: 2, high: 3, critical: 4 } as const;
  return map[c.riskLevel] * 10 + (1 - c.confidence) * 5;
}
