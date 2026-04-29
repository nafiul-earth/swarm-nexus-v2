// =============================================================
// Intelligence Layer — SINGLE.
// Not an agent. Not a workflow engine. Not a chatbot.
// Responsibilities:
//   - generate tasks from contract
//   - suggest actions
//   - update confidence
//   - detect missing info
//   - request human input when uncertain or policy-gated
// =============================================================

import type {
  AdaptiveField,
  Case,
  ExecutionContract,
  PendingAction,
  Process,
  Suggestion,
  Task,
} from "./types";

// ---- Confidence ------------------------------------------------

export function caseConfidence(c: Case): number {
  if (c.tasks.length === 0) return 0;
  // Weight by priority; pending tasks reduce confidence proportional to uncertainty.
  let totalW = 0;
  let acc = 0;
  for (const t of c.tasks) {
    const w = t.priority;
    totalW += w;
    const status =
      t.status === "completed" ? 1 :
      t.status === "running" ? 0.6 :
      t.status === "blocked" ? 0.3 : 0.5;
    acc += w * (status * t.confidence);
  }
  return totalW === 0 ? 0 : Math.max(0, Math.min(1, acc / totalW));
}

// ---- Contract derivation --------------------------------------

export function deriveContract(
  process: Process,
  c: Case,
): ExecutionContract {
  const partial = fieldValue(c.adaptiveFields, "fld-partial");
  const driver = fieldValue(c.adaptiveFields, "fld-driver-status");

  const stateBits: string[] = [];
  if (driver === "Unreachable") stateBits.push("Driver unreachable.");
  if (driver === "Reachable") stateBits.push("Driver reachable.");
  if (partial === "Yes") stateBits.push("Partial delivery permitted.");
  if (partial === "No") stateBits.push("Whole-load reroute required.");
  const last = fieldValue(c.adaptiveFields, "fld-last-gps");
  if (last) stateBits.push(`Last GPS: ${last}.`);

  return {
    goal: c.contract.goal,
    constraints: process.policies.map((p) => p.rule),
    scope: c.contract.scope,
    state: stateBits.length ? stateBits.join(" ") : c.contract.state,
    authority: c.contract.authority,
    successCriteria: process.kpis.map((k) =>
      k.target ? `${k.name} ${k.target}` : k.name
    ),
  };
}

// ---- Adaptive form: visibility --------------------------------

export function visibleFields(fields: AdaptiveField[]): AdaptiveField[] {
  return fields.filter((f) => {
    if (!f.showWhen) return true;
    const parent = fields.find((p) => p.id === f.showWhen!.fieldId);
    return parent?.value === f.showWhen.equals;
  });
}

function fieldValue(fields: AdaptiveField[], id: string) {
  return fields.find((f) => f.id === id)?.value ?? null;
}

// ---- Missing info detection -----------------------------------

export function detectMissingInfo(c: Case): Suggestion[] {
  const out: Suggestion[] = [];
  const visible = visibleFields(c.adaptiveFields);
  for (const f of visible) {
    if (f.required && (f.value === null || f.value === "" || f.value === undefined)) {
      out.push({
        id: `sug-miss-${f.id}`,
        kind: "missing_info",
        title: `Need: ${f.label.toLowerCase()}`,
        detail: f.hint ?? `Required to advance the contract.`,
        confidence: 0.9,
        createdAt: new Date().toISOString(),
      });
    }
  }
  return out;
}

// ---- Policy-gated approvals → pending actions -----------------

export function deriveActions(c: Case, process: Process): PendingAction[] {
  const out: PendingAction[] = [];
  const ts = new Date().toISOString();

  // High-value reroute approvals (policy: > €10M)
  const reroute = c.tasks.find((t) => t.id === "t-approve-reroute");
  if (reroute && reroute.status === "pending" && (c.financialImpactEUR ?? 0) > 10_000_000) {
    out.push({
      id: "act-approve-reroute",
      kind: "approve_decision",
      title: "Approve reroute via Duisburg",
      detail: `Value €${(c.financialImpactEUR! / 1_000_000).toFixed(0)}M exceeds €10M policy threshold.`,
      taskId: reroute.id,
      createdAt: ts,
    });
  }

  // Missing required field → request info
  for (const m of detectMissingInfo(c)) {
    out.push({
      id: `act-${m.id}`,
      kind: "provide_info",
      title: m.title,
      detail: m.detail,
      createdAt: ts,
    });
  }

  // Customer comms policy
  const commsTask = c.tasks.find((t) => t.id === "t-approve-customer-comms");
  if (commsTask && commsTask.status === "pending") {
    out.push({
      id: "act-confirm-comms",
      kind: "confirm_constraint",
      title: "Customer comms script — approve",
      detail: "Policy requires customer ops notification within 30 minutes.",
      taskId: commsTask.id,
      createdAt: ts,
    });
  }

  // Suppress duplicates by id (preserve order; keep first occurrence)
  const seen = new Set<string>();
  return out.filter((a) => (seen.has(a.id) ? false : (seen.add(a.id), true)));
}

// ---- Task simulation step --------------------------------------

export function stepTasks(tasks: Task[]): Task[] {
  return tasks.map((t) => {
    // Don't auto-progress human/approval — they wait for the human.
    if (t.requiresHuman || t.type === "approval" || t.type === "human") return t;

    // Respect dependencies
    if (t.dependsOn && t.dependsOn.length > 0) {
      const blockedByOpen = tasks.some(
        (u) => t.dependsOn!.includes(u.id) && u.status !== "completed"
      );
      if (blockedByOpen && t.status === "pending") {
        return t;
      }
    }

    if (t.status === "pending") {
      return { ...t, status: "running", confidence: clamp(t.confidence + 0.05) };
    }
    if (t.status === "running") {
      // Small chance of completion based on confidence
      const advance = Math.random() < 0.4 + t.confidence * 0.4;
      if (advance) {
        return {
          ...t,
          status: "completed",
          confidence: clamp(t.confidence + 0.1),
          uncertainty: "low",
        };
      }
      return { ...t, confidence: clamp(t.confidence + 0.03) };
    }
    return t;
  });
}

function clamp(n: number) {
  return Math.max(0, Math.min(1, n));
}
