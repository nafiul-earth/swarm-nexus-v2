import type { PlaybookPhase, PlaybookTask } from "./types";

// =============================================================
// Standard Task Playbook
// Used across every process to give cases a recognizable rhythm.
// A task in any case is always tagged with one of these phases.
// =============================================================

export const PLAYBOOK_PHASES: { phase: PlaybookPhase; label: string; tone: string; description: string }[] = [
  {
    phase: "triage",
    label: "Triage",
    tone: "info",
    description: "Open the case, classify it, allocate scope.",
  },
  {
    phase: "investigate",
    label: "Investigate",
    tone: "violet",
    description: "Gather evidence and reduce uncertainty.",
  },
  {
    phase: "decide",
    label: "Decide",
    tone: "warn",
    description: "Apply policy gates, choose a path forward.",
  },
  {
    phase: "execute",
    label: "Execute",
    tone: "ok",
    description: "Carry out the chosen action across systems and humans.",
  },
  {
    phase: "verify",
    label: "Verify",
    tone: "info",
    description: "Confirm the action worked and check KPIs.",
  },
  {
    phase: "close",
    label: "Close",
    tone: "neutral",
    description: "Document, notify stakeholders, archive.",
  },
];

export const STANDARD_PLAYBOOK: PlaybookTask[] = [
  { id: "pb-open", phase: "triage", name: "Open & classify case", description: "Auto-open and assign initial risk level." },
  { id: "pb-context", phase: "triage", name: "Load process context", description: "Pull goals, KPIs, policies, knowledge from the process." },
  { id: "pb-evidence", phase: "investigate", name: "Ingest evidence", description: "Collect telemetry, logs, documents, signals." },
  { id: "pb-scope", phase: "investigate", name: "Identify scope", description: "Bound the situation. What is in scope, what is not." },
  { id: "pb-options", phase: "decide", name: "Generate options", description: "Surface decision options for human review." },
  { id: "pb-policy", phase: "decide", name: "Apply policy gates", description: "Block actions that fail hard policies." },
  { id: "pb-act", phase: "execute", name: "Carry out chosen action", description: "Dispatch, recommend, or execute the chosen path." },
  { id: "pb-comms", phase: "execute", name: "Notify stakeholders", description: "Customers, regulators, internal teams." },
  { id: "pb-verify", phase: "verify", name: "Verify outcome", description: "Confirm the action achieved its intent." },
  { id: "pb-kpis", phase: "verify", name: "Check KPI impact", description: "Measure against the success criteria." },
  { id: "pb-doc", phase: "close", name: "Document and archive", description: "Final case write-up, audit trail closure." },
];
