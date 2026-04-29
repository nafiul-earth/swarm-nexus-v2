// =============================================================
// Decision Mesh — Domain Types
// Design-time: Process (goals, KPIs, policies, knowledge)
// Runtime:     Case  (situation, contract, mesh of tasks)
// =============================================================

export type ID = string;

// ----- Process (design-time) -----

export interface Goal {
  id: ID;
  name: string;
  description?: string;
  priority?: "primary" | "secondary";
}

export interface KPI {
  id: ID;
  name: string;
  target?: string;
  unit?: string;
}

export interface Policy {
  id: ID;
  rule: string;
  severity: "info" | "warn" | "hard";
}

export interface KnowledgeRule {
  id: ID;
  trigger: string;        // e.g. "If shipment missing"
  guidance: string[];     // e.g. ["check GPS", "contact driver", "notify local ops"]
}

export interface ProcessVersion {
  version: number;
  ts: string;
  author: string;
  summary: string;
  // tiny diff: counts only — illustrative for prototype
  counts: {
    goals: number;
    kpis: number;
    policies: number;
    knowledge: number;
    workers?: number;
  };
}

// ----- Workers (autonomous units that act on goals/policies/knowledge) -----
// Workers are bound by policies, serve goals, and use knowledge.
// They are NOT chatbot agents — they are addressable execution units
// (a system integration, an external partner, a human team, or a hybrid).

export type WorkerType = "system" | "external" | "human-team" | "hybrid";
export type WorkerStatus = "active" | "paused" | "draft";

export interface Worker {
  id: ID;
  name: string;
  type: WorkerType;
  status: WorkerStatus;
  description: string;
  capabilities: string[];          // short verbs/nouns the worker can do
  connectedGoalIds: ID[];          // goals this worker serves
  connectedPolicyIds: ID[];        // policies this worker is bound by
  connectedKnowledgeIds: ID[];     // knowledge this worker draws on
  connectedKpiIds: ID[];           // KPIs this worker is measured against
}

export interface Process {
  id: ID;
  organizationId?: ID;
  name: string;
  domain: string;
  description?: string;
  goals: Goal[];
  kpis: KPI[];
  policies: Policy[];
  knowledge: KnowledgeRule[];
  workers: Worker[];
  createdAt: string;
  version: number;
  versions: ProcessVersion[];
}

export type StudioEntityKind = "goal" | "policy" | "knowledge" | "kpi" | "worker";
export type ConnectionKind = "goal" | "policy" | "knowledge" | "kpi";

// ----- Organization (lightweight) -----

export interface Organization {
  id: ID;
  name: string;
  industry: string;
  description?: string;
}

// ----- Industry policy packs -----
// Pre-built, regulator-grade policy + KPI bundles attachable to a
// process. Maps to the Continuum "Goal-Policy Compiler" sector packs.

export interface PolicyPack {
  id: ID;
  name: string;
  domain: string;            // e.g. "Pharma cold chain"
  regulator: string;         // e.g. "FDA 21 CFR Part 11"
  description: string;
  policyCount: number;
  kpiCount: number;
  knowledgeCount: number;
  status: "ga" | "beta" | "preview";
  attachedToProcessIds: ID[];
  // Actual policies in the pack — editable + assignable.
  policies?: Policy[];
  kpis?: KPI[];
  knowledge?: KnowledgeRule[];
}

// Assignment of a single pack policy to specific processes / goals /
// workers. Stored in the runtime store; not embedded in the pack
// definition so the same pack can be re-used across deployments.
export interface PackPolicyAssignment {
  processIds: ID[];
  goalIds: ID[];
  workerIds: ID[];
}

export type PackPolicyAssignmentMap = Record<ID, PackPolicyAssignment>;

// ----- Universal Translation Cortex / Partner onboarding -----
// Simulates the EDI/API/protocol partner-onboarding wedge from
// Use Case 1. Each partner has an onboarding "run" with phases
// the Translation Cortex moves through.

export type PartnerProtocol =
  | "EDI X12"
  | "EDIFACT"
  | "JSON API"
  | "XML"
  | "PDF + email"
  | "OPC UA"
  | "VDA 5050"
  | "ROS 2";

export type OnboardingPhase =
  | "samples_received"
  | "schema_inferred"
  | "map_drafted"
  | "shadow_replay"
  | "human_review"
  | "go_live";

export interface PartnerOnboardingPhaseRun {
  phase: OnboardingPhase;
  label: string;
  status: "pending" | "running" | "success" | "manual-hold";
  startedAt?: string;
  finishedAt?: string;
  evidence: string[];
}

export interface Partner {
  id: ID;
  name: string;
  domain: string;            // e.g. "EV battery cell supplier"
  region: string;            // e.g. "DE", "PL", "MX"
  protocol: PartnerProtocol;
  documentSamplesCount: number;
  startedAt: string;
  // Days the legacy gateway would take vs Continuum estimate.
  legacyDays: number;
  continuumDays: number;
  phases: PartnerOnboardingPhaseRun[];
  signedMapHash?: string;
}

// ----- Physical execution layer (assets, telemetry) -----

export type AssetKind = "amr" | "asrs" | "robotic-arm" | "iot-sensor" | "yard" | "dock";
export type AssetProtocol = "VDA 5050" | "ROS 2" | "OPC UA" | "MQTT";

export interface AssetTelemetry {
  ts: string;
  metric: string;
  value: string;
}

export interface PhysicalAsset {
  id: ID;
  name: string;
  kind: AssetKind;
  protocol: AssetProtocol;
  site: string;              // e.g. "Hannover hub", "Duisburg DC", "Plant 4"
  status: "online" | "busy" | "blocked" | "offline";
  battery?: number;          // 0..1 for AMRs
  lastCommand?: string;
  lastTelemetry: AssetTelemetry[];
  caseId?: ID;               // if engaged on a case
  taskId?: ID;
}

// ----- Case (runtime) -----

export type AdaptiveFieldType =
  | "text"
  | "textarea"
  | "select"
  | "radio"
  | "date"
  | "number"
  | "boolean";

export interface AdaptiveField {
  id: ID;
  label: string;
  type: AdaptiveFieldType;
  options?: string[];
  value?: string | number | boolean | null;
  required?: boolean;
  hint?: string;
  // Progressive disclosure: a field unlocks once a prerequisite is met.
  showWhen?: { fieldId: ID; equals: string | number | boolean };
}

export interface ExecutionContract {
  goal: string;
  constraints: string[];
  scope: string;
  state: string;
  authority: string[];
  successCriteria: string[];
}

export type TaskType =
  | "system"
  | "human"
  | "approval"
  | "external"
  | "compliance";
export type TaskStatus = "pending" | "running" | "blocked" | "completed";
export type Uncertainty = "low" | "medium" | "high";

// ----- Playbook (shared task-list lifecycle) -----
// Every task in every case is tagged with one of these phases. The
// playbook gives the case a recognizable rhythm independent of the
// process domain.

export type PlaybookPhase =
  | "triage"
  | "investigate"
  | "decide"
  | "execute"
  | "verify"
  | "close";

export interface PlaybookTask {
  id: ID;
  phase: PlaybookPhase;
  name: string;
  description: string;
}

// ----- Worker task pipeline (CI/CD-style execution surface) -----
// Every Task can carry a PipelineRun: the live representation of how
// the worker is executing it, broken into observable, controllable
// stages.

export type PipelineStageId = "plan" | "gather" | "decide" | "act" | "verify";

export type PipelineStageStatus =
  | "pending"
  | "running"
  | "success"
  | "failed"
  | "manual-hold"      // requires explicit human approval to proceed
  | "needs-input"      // requires human-supplied data
  | "skipped";

export type PipelineLogLevel = "info" | "warn" | "error" | "human";

export interface PipelineLog {
  id: ID;
  ts: string;
  level: PipelineLogLevel;
  message: string;
}

export interface PipelineKV {
  key: string;
  value: string;
}

export interface PipelineStageRun {
  id: PipelineStageId;
  label: string;
  description: string;
  status: PipelineStageStatus;
  startedAt?: string;
  finishedAt?: string;
  durationMs?: number;
  inputs: PipelineKV[];
  outputs: PipelineKV[];
  logs: PipelineLog[];
  humanGate?: boolean;     // set when this stage requires human approval to proceed
  humanNote?: string;      // a free-text note left at this stage
}

export interface PipelineRefinement {
  id: ID;
  ts: string;
  author: string;
  stage: PipelineStageId | "all";
  note: string;
}

export interface PipelineRun {
  id: ID;
  taskId: ID;
  workerId?: ID;
  pipelineVersion: number;     // increments when a refinement is applied
  startedAt: string;
  finishedAt?: string;
  stages: PipelineStageRun[];
  refinements: PipelineRefinement[];
}

export interface Approver {
  id: ID;
  name: string;
  role: string;
  status: "pending" | "approved" | "rejected";
  ts?: string;
}

export interface Task {
  id: ID;
  name: string;
  description?: string;
  type: TaskType;
  status: TaskStatus;
  priority: number;          // 1 (low) → 5 (critical)
  confidence: number;        // 0..1
  uncertainty: Uncertainty;
  requiresHuman: boolean;
  dependsOn?: ID[];
  assignedTo?: string;
  assignedKind?: "individual" | "team" | "external";
  evidence?: string[];
  approvers?: Approver[];    // multi-level approval chain
  playbookPhase?: PlaybookPhase; // lifecycle phase
  playbookTaskId?: ID;           // link to the standard playbook task
  pipeline?: PipelineRun;        // live worker pipeline (CI/CD-style)
}

export type ActionKind =
  | "approve_decision"
  | "provide_info"
  | "confirm_constraint"
  | "override";

export interface PendingAction {
  id: ID;
  kind: ActionKind;
  title: string;
  detail: string;
  taskId?: ID;
  createdAt: string;
  resolved?: boolean;
}

export type SuggestionKind =
  | "next_task"
  | "missing_info"
  | "policy_check"
  | "confidence_warning";

export interface Suggestion {
  id: ID;
  kind: SuggestionKind;
  title: string;
  detail: string;
  confidence: number;        // 0..1
  createdAt: string;
  outcomeProjection?: { kpi: string; delta: string }[]; // KPI-impact projection
}

// Activity entries are the audit trail. Some entries are first-class
// "policy violation prevented" events — important for governance.
export type ActivityKind =
  | "info"
  | "policy_violation_prevented"
  | "decision"
  | "override";

export interface ActivityEntry {
  id: ID;
  ts: string;
  actor: "system" | "intelligence" | "human";
  kind?: ActivityKind;
  message: string;
  taskId?: ID;
  // Trust & Evidence Spine: a content-derived hash that anchors this
  // entry to the previous one. Mocked client-side, but visible to demo
  // the regulator-grade audit-trail framing from the Continuum deck.
  hash?: string;
  prevHash?: string;
  signedBy?: string;     // e.g. "continuum-runtime-key-04"
}

export interface ConfidencePoint {
  ts: string;
  value: number;
}

export interface RiskBreakdown {
  sla: number;          // 0..1, where 1 = highest risk
  financial: number;
  compliance: number;
}

export interface SimilarCase {
  id: ID;
  title: string;
  similarity: number;   // 0..1
  outcome: string;
}

// Decision option for the simulation / dry-run dialog
export interface DecisionOption {
  id: ID;
  label: string;
  description: string;
  expectedSlaDeltaH: number;
  expectedCostEUR: number;
  policyCompliant: boolean;
  confidence: number;
  kpiImpact: { kpi: string; delta: string }[];
}

// ----- Plan mode (richer 3-plan view, not a modal) -----
export type PlanStatus = "recommended" | "alternative";

export interface PlanKpiImpact {
  kpi: string;
  weight: number;             // KPI weight as displayed in plan header
  value: string;              // e.g. "Sep 12 GA"
  caption?: string;           // e.g. "Below 0.20 threshold"
  variantText: string;        // e.g. "+8 days vs Plan A"
  variantTone: "ok" | "warn" | "danger" | "info" | "neutral";
}

export interface CasePlan {
  id: ID;
  caseId: ID;
  label: string;              // "Plan A"
  title: string;              // "Sep 12 GA with August retail seeding"
  status: PlanStatus;
  score: number;              // 0..1
  description: string;
  impacts: PlanKpiImpact[];
  reasoning: string[];        // bullet points of agent reasoning
}

// ----- Knowledge nav: subject-matter experts -----
export type KnowledgeStatus = "parsed" | "gap" | "draft";

export interface SubjectMatterExpert {
  id: ID;
  name: string;
  role: string;
  team: string;
  context: string;
  ageDays: number;
  status: KnowledgeStatus;
}

export type CaseStatus = "open" | "in_progress" | "escalated" | "resolved";

export interface Case {
  id: ID;
  processId: ID;
  title: string;
  description: string;
  status: CaseStatus;
  riskLevel: "low" | "medium" | "high" | "critical";
  riskBreakdown?: RiskBreakdown;
  financialImpactEUR?: number;
  slaDeadline?: string;
  confidence: number;
  confidenceTrend?: ConfidencePoint[];
  adaptiveFields: AdaptiveField[];
  contract: ExecutionContract;
  contractEditedByHuman?: boolean; // if true, do not auto-regenerate
  tasks: Task[];
  pendingActions: PendingAction[];
  suggestions: Suggestion[];
  activity: ActivityEntry[];
  similarCases?: SimilarCase[];
  decisionOptions?: DecisionOption[];
  createdAt: string;
  updatedAt: string;
}

// ----- Notifications (global, in-memory) -----

export type NotificationTone = "info" | "warn" | "danger";

export interface Notification {
  id: ID;
  tone: NotificationTone;
  title: string;
  detail?: string;
  caseId?: ID;
  createdAt: string;
  dismissed?: boolean;
}
