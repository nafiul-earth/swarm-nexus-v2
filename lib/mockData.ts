import type { Notification, Organization, Process, Case } from "./types";

// =============================================================
// Sample data
//   Org:        Apex Industries
//   Processes:  Supply Chain Ops · Cyber IR · Insurance Claims
//   Cases:      Missing Shipment · Ransomware Outbreak · Fraud Claim
// =============================================================

export const SAMPLE_ORGANIZATION: Organization = {
  id: "org-apex",
  name: "Apex Industries",
  industry: "Multi-sector enterprise",
  description:
    "Operates supply chain, security operations, and an in-house insurance arm.",
};

export const SAMPLE_PROCESS: Process = {
  id: "proc-supply-chain-ops",
  organizationId: SAMPLE_ORGANIZATION.id,
  name: "Supply Chain Operations",
  domain: "Logistics",
  description:
    "Coordinates high-value shipments across carriers, customs, and field ops. Drives outcomes — not steps — through goals, policies, and operational knowledge.",
  createdAt: "2026-01-12T09:00:00Z",
  version: 5,
  versions: [
    {
      version: 1,
      ts: "2026-01-12T09:00:00Z",
      author: "Aisling Ní Bhraonáin (DE Ops)",
      summary: "Initial process — 2 goals, 2 KPIs, 2 policies.",
      counts: { goals: 2, kpis: 2, policies: 2, knowledge: 1, workers: 0 },
    },
    {
      version: 2,
      ts: "2026-02-04T15:20:00Z",
      author: "Saoirse Ó Conchúir (VP Logistics)",
      summary: "Added €10M approval threshold + customs clearance policy.",
      counts: { goals: 2, kpis: 2, policies: 4, knowledge: 2, workers: 0 },
    },
    {
      version: 3,
      ts: "2026-03-18T11:48:00Z",
      author: "Niamh Ní Riain (Compliance)",
      summary: "Added Loss rate KPI, customer-comms 30-min policy.",
      counts: { goals: 2, kpis: 3, policies: 4, knowledge: 2, workers: 0 },
    },
    {
      version: 4,
      ts: "2026-04-21T08:10:00Z",
      author: "Caoimhe Ní Mhaoileoin",
      summary: "Added Cost Discipline goal + reroute knowledge rule.",
      counts: { goals: 3, kpis: 3, policies: 4, knowledge: 3, workers: 0 },
    },
    {
      version: 5,
      ts: "2026-04-28T07:00:00Z",
      author: "Caoimhe Ní Mhaoileoin",
      summary:
        "Connected 5 workers (telematics, carrier SOC, customs, comms, reroute planner).",
      counts: { goals: 3, kpis: 3, policies: 4, knowledge: 3, workers: 5 },
    },
  ],
  goals: [
    {
      id: "goal-delivery",
      name: "Delivery Reliability",
      description: "Maximize on-time delivery against committed SLAs.",
      priority: "primary",
    },
    {
      id: "goal-loss",
      name: "Loss Minimization",
      description:
        "Minimize cargo loss, theft, damage, and write-off across the network.",
      priority: "primary",
    },
    {
      id: "goal-cost",
      name: "Cost Discipline",
      description: "Avoid expedite spend unless contractually justified.",
      priority: "secondary",
    },
  ],
  kpis: [
    { id: "kpi-sla", name: "SLA met", target: "≥ 98%", unit: "%" },
    { id: "kpi-ttr", name: "Time to resolution", target: "≤ 6h", unit: "h" },
    {
      id: "kpi-loss",
      name: "Loss rate",
      target: "≤ 0.05%",
      unit: "% of value",
    },
  ],
  policies: [
    {
      id: "pol-approval",
      rule: "Shipment > €10M requires executive approval before reroute.",
      severity: "hard",
    },
    {
      id: "pol-sla",
      rule: "Delivery within 24h of committed window.",
      severity: "hard",
    },
    {
      id: "pol-customs",
      rule: "Customs clearance must precede any cross-border reroute.",
      severity: "hard",
    },
    {
      id: "pol-comms",
      rule: "Notify customer ops within 30 minutes of risk detection.",
      severity: "warn",
    },
  ],
  knowledge: [
    {
      id: "kn-missing",
      trigger: "If shipment missing",
      guidance: [
        "check GPS / telematics last known position",
        "contact driver via primary and secondary channels",
        "notify local ops at last verified hub",
        "open incident with carrier SOC",
      ],
    },
    {
      id: "kn-customs",
      trigger: "If customs hold detected",
      guidance: [
        "pull broker tracking event",
        "verify HS codes and declared value",
        "engage broker on document gaps",
      ],
    },
    {
      id: "kn-reroute",
      trigger: "If reroute considered",
      guidance: [
        "check policy threshold for value-based approval",
        "confirm capacity at alternate hub",
        "estimate delta SLA + cost impact",
      ],
    },
  ],

  workers: [
    {
      id: "wk-telematics",
      name: "Telematics & GPS",
      type: "system",
      status: "active",
      description:
        "Pulls live vehicle telematics, last-known-location, and engine state. Surfaces signal loss as evidence.",
      capabilities: [
        "telematics-query",
        "gps-replay",
        "heartbeat-monitor",
      ],
      connectedGoalIds: ["goal-delivery", "goal-loss"],
      connectedPolicyIds: [],
      connectedKnowledgeIds: ["kn-missing"],
      connectedKpiIds: ["kpi-ttr"],
    },
    {
      id: "wk-carrier-soc",
      name: "Carrier SOC liaison",
      type: "external",
      status: "active",
      description:
        "External carrier security operations. Opens incidents, dispatches field teams, escalates to law enforcement when warranted.",
      capabilities: ["incident-open", "field-dispatch", "law-enforcement-escalate"],
      connectedGoalIds: ["goal-loss"],
      connectedPolicyIds: [],
      connectedKnowledgeIds: ["kn-missing"],
      connectedKpiIds: ["kpi-loss"],
    },
    {
      id: "wk-customs",
      name: "Customs broker",
      type: "external",
      status: "active",
      description:
        "External broker handling document checks and customs clearance for cross-border legs.",
      capabilities: ["document-check", "hs-verify", "broker-escalate"],
      connectedGoalIds: ["goal-delivery"],
      connectedPolicyIds: ["pol-customs"],
      connectedKnowledgeIds: ["kn-customs"],
      connectedKpiIds: [],
    },
    {
      id: "wk-comms",
      name: "Customer comms team",
      type: "human-team",
      status: "active",
      description:
        "Human team that drafts and sends customer-facing communications, bound by the 30-minute notification policy.",
      capabilities: ["script-draft", "customer-call", "exec-summary"],
      connectedGoalIds: ["goal-delivery"],
      connectedPolicyIds: ["pol-comms"],
      connectedKnowledgeIds: [],
      connectedKpiIds: ["kpi-sla"],
    },
    {
      id: "wk-reroute-planner",
      name: "Reroute planner",
      type: "hybrid",
      status: "active",
      description:
        "Hybrid system + dispatcher. Computes feasible reroutes and surfaces them for approval — never executes a >€10M reroute on its own.",
      capabilities: ["capacity-check", "route-cost-estimate", "approval-route"],
      connectedGoalIds: ["goal-delivery", "goal-cost"],
      connectedPolicyIds: ["pol-approval", "pol-sla"],
      connectedKnowledgeIds: ["kn-reroute"],
      connectedKpiIds: ["kpi-sla", "kpi-ttr"],
    },
  ],
};

// ---- Case: Missing Shipment — €140M ----------------------------

const NOW = "2026-04-28T08:14:00Z";

export const SAMPLE_CASE: Case = {
  id: "case-missing-shipment-140m",
  processId: SAMPLE_PROCESS.id,
  title: "Missing shipment",
  description:
    "€140M shipment missing in Germany. Last GPS ping 03:42 CET near A2/A7 interchange. Driver unreachable on primary channel.",
  status: "in_progress",
  riskLevel: "critical",
  riskBreakdown: {
    sla: 0.78,
    financial: 0.92,
    compliance: 0.55,
  },
  financialImpactEUR: 140_000_000,
  slaDeadline: "2026-04-28T22:00:00Z",
  confidence: 0.62,
  confidenceTrend: [
    { ts: "2026-04-28T03:50:00Z", value: 0.31 },
    { ts: "2026-04-28T04:30:00Z", value: 0.42 },
    { ts: "2026-04-28T05:30:00Z", value: 0.49 },
    { ts: "2026-04-28T06:30:00Z", value: 0.55 },
    { ts: "2026-04-28T07:30:00Z", value: 0.6 },
    { ts: "2026-04-28T08:14:00Z", value: 0.62 },
  ],
  createdAt: NOW,
  updatedAt: NOW,

  adaptiveFields: [
    {
      id: "fld-driver-status",
      label: "Driver status",
      type: "radio",
      options: ["Reachable", "Unreachable", "Unknown"],
      value: "Unreachable",
      required: true,
    },
    {
      id: "fld-deadline",
      label: "Delivery deadline",
      type: "date",
      value: "2026-04-28",
      required: true,
    },
    {
      id: "fld-partial",
      label: "Partial delivery allowed",
      type: "radio",
      options: ["Yes", "No"],
      value: null,
      required: true,
      hint: "Drives whether split-load reroute is in scope.",
    },
    {
      id: "fld-customer-notified",
      label: "Customer ops notified",
      type: "boolean",
      value: false,
      hint: "Policy: notify within 30 min of risk detection.",
    },
    {
      id: "fld-last-gps",
      label: "Last GPS location",
      type: "text",
      value: "A2/A7 interchange, near Hannover",
    },
    {
      id: "fld-cargo-temp",
      label: "Cargo temperature critical?",
      type: "radio",
      options: ["Yes", "No", "N/A"],
      value: null,
      // Progressive: only relevant once partial delivery decision is made.
      showWhen: { fieldId: "fld-partial", equals: "Yes" },
    },
    {
      id: "fld-reroute-hub",
      label: "Preferred reroute hub",
      type: "select",
      options: ["Duisburg", "Frankfurt", "Munich", "None"],
      value: null,
      showWhen: { fieldId: "fld-partial", equals: "No" },
    },
  ],

  contract: {
    goal:
      "Recover or reroute €140M shipment to meet committed delivery window with minimal loss.",
    constraints: [
      "Shipment > €10M → executive approval required for reroute.",
      "Delivery within 24h of committed window.",
      "Customs clearance must precede any cross-border action.",
      "Customer ops notification within 30 min.",
    ],
    scope:
      "Single shipment, single carrier, in-country (DE). No multi-leg international rerouting.",
    state:
      "Driver unreachable. Last GPS 03:42 CET. Carrier SOC engaged. No customer notification yet.",
    authority: [
      "Open incident with carrier SOC",
      "Dispatch field ops to last known position",
      "Recommend reroute (executive approval gates the action)",
    ],
    successCriteria: [
      "SLA met (≤ 24h of committed window)",
      "Time to resolution ≤ 6h",
      "Loss = €0",
    ],
  },

  tasks: [
    {
      id: "t-locate",
      name: "Locate vehicle (telematics)",
      type: "system",
      status: "completed",
      priority: 5,
      confidence: 0.94,
      uncertainty: "low",
      requiresHuman: false,
      evidence: [
        "Last ping 03:42 CET at A2/A7",
        "Telematics heartbeat lost — engine OFF likely",
      ],
    },
    {
      id: "t-driver-primary",
      name: "Contact driver — primary channel",
      type: "system",
      status: "completed",
      priority: 5,
      confidence: 0.99,
      uncertainty: "low",
      requiresHuman: false,
      evidence: ["3 calls, 0 answered", "SMS delivered, not read"],
    },
    {
      id: "t-driver-secondary",
      name: "Contact driver — secondary channel",
      type: "system",
      status: "running",
      priority: 4,
      confidence: 0.55,
      uncertainty: "medium",
      requiresHuman: false,
      dependsOn: ["t-driver-primary"],
    },
    {
      id: "t-notify-localops",
      name: "Notify local ops at Hannover hub",
      type: "human",
      status: "running",
      priority: 4,
      confidence: 0.7,
      uncertainty: "low",
      requiresHuman: true,
      assignedTo: "Aisling Ní Bhraonáin (DE Ops)",
      assignedKind: "individual",
    },
    {
      id: "t-soc-incident",
      name: "Open incident with carrier SOC",
      type: "external",
      status: "running",
      priority: 5,
      confidence: 0.82,
      uncertainty: "low",
      requiresHuman: false,
      assignedTo: "Éire Cargo SOC",
      assignedKind: "external",
    },
    {
      id: "t-customer-notify",
      name: "Notify customer ops (policy: 30 min)",
      type: "human",
      status: "blocked",
      priority: 5,
      confidence: 0.4,
      uncertainty: "high",
      requiresHuman: true,
      assignedTo: "Customer Success team",
      assignedKind: "team",
      evidence: ["Pending: customer comms script approval"],
    },
    {
      id: "t-approve-reroute",
      name: "Approve reroute via Duisburg",
      type: "approval",
      status: "pending",
      priority: 5,
      confidence: 0.61,
      uncertainty: "high",
      requiresHuman: true,
      assignedTo: "Saoirse Ó Conchúir (VP Logistics)",
      assignedKind: "individual",
      evidence: [
        "Value €140M > €10M policy threshold",
        "Estimated SLA delta: +3h",
      ],
      approvers: [
        {
          id: "appr-vp",
          name: "Saoirse Ó Conchúir",
          role: "VP Logistics",
          status: "pending",
        },
        {
          id: "appr-cfo",
          name: "Cormac Ó Briain",
          role: "CFO Delegate",
          status: "pending",
        },
      ],
    },
    {
      id: "t-customs-precheck",
      name: "Customs pre-check (in-country, no border)",
      type: "system",
      status: "completed",
      priority: 2,
      confidence: 0.99,
      uncertainty: "low",
      requiresHuman: false,
      evidence: ["No border crossing — N/A"],
    },
    {
      id: "t-confirm-capacity",
      name: "Confirm capacity at Duisburg hub",
      type: "external",
      status: "pending",
      priority: 4,
      confidence: 0.66,
      uncertainty: "medium",
      requiresHuman: false,
      dependsOn: ["t-approve-reroute"],
      assignedTo: "Niall Ó Briain (Duisburg hub)",
      assignedKind: "external",
    },
    {
      id: "t-approve-customer-comms",
      name: "Approve customer comms script",
      type: "approval",
      status: "pending",
      priority: 4,
      confidence: 0.7,
      uncertainty: "medium",
      requiresHuman: true,
      assignedTo: "Niamh Ní Mhurchú (Customer Success Lead)",
      assignedKind: "individual",
      approvers: [
        {
          id: "appr-cs",
          name: "Niamh Ní Mhurchú",
          role: "Customer Success Lead",
          status: "pending",
        },
      ],
    },
    {
      id: "t-approve-expedite",
      name: "Approve expedite charter (contingency)",
      type: "approval",
      status: "pending",
      priority: 3,
      confidence: 0.45,
      uncertainty: "high",
      requiresHuman: true,
      assignedTo: "Cormac Ó Briain (CFO Delegate)",
      assignedKind: "individual",
      evidence: ["Only used if reroute capacity unavailable"],
      approvers: [
        {
          id: "appr-cfo-2",
          name: "Cormac Ó Briain",
          role: "CFO Delegate",
          status: "pending",
        },
      ],
    },
    {
      id: "t-gdpr-comms-check",
      name: "GDPR check — customer comms content",
      type: "compliance",
      status: "running",
      priority: 4,
      confidence: 0.74,
      uncertainty: "medium",
      requiresHuman: false,
      evidence: ["No PII beyond shipment ID and customer contact role"],
    },
  ],

  pendingActions: [
    {
      id: "act-approve-reroute",
      kind: "approve_decision",
      title: "Approve reroute via Duisburg",
      detail:
        "Value €140M exceeds €10M policy threshold. Estimated SLA delta +3h, no customs impact.",
      taskId: "t-approve-reroute",
      createdAt: NOW,
    },
    {
      id: "act-provide-partial",
      kind: "provide_info",
      title: "Confirm: partial delivery allowed?",
      detail:
        "Required to bound reroute scope. Knowledge rule: split-load only valid if partial = Yes.",
      createdAt: NOW,
    },
    {
      id: "act-confirm-comms",
      kind: "confirm_constraint",
      title: "Customer comms script — approve",
      detail:
        "Policy requires notification within 30 min of risk detection. Pending CS Lead approval.",
      taskId: "t-approve-customer-comms",
      createdAt: NOW,
    },
  ],

  suggestions: [
    {
      id: "sug-reroute",
      kind: "next_task",
      title: "Reroute via Duisburg looks optimal",
      detail:
        "Capacity 88% likely available, +3h SLA delta. Requires VP Logistics approval per policy.",
      confidence: 0.78,
      createdAt: NOW,
      outcomeProjection: [
        { kpi: "SLA met", delta: "+3h vs window — still inside policy" },
        { kpi: "Loss rate", delta: "0%" },
        { kpi: "Cost", delta: "+€18K (acceptable)" },
      ],
    },
    {
      id: "sug-missing-partial",
      kind: "missing_info",
      title: "Need: partial delivery allowed?",
      detail:
        "Decision blocks split-load contingency. Cargo temp criticality follows from this.",
      confidence: 0.92,
      createdAt: NOW,
    },
    {
      id: "sug-policy-comms",
      kind: "policy_check",
      title: "Customer notification SLA at risk",
      detail:
        "Risk detected 03:48 CET. 30-min policy window already exceeded by 4h.",
      confidence: 0.99,
      createdAt: NOW,
    },
    {
      id: "sug-confidence",
      kind: "confidence_warning",
      title: "Driver secondary channel: low confidence",
      detail: "If no contact within 30 min, escalate to field-ops dispatch.",
      confidence: 0.55,
      createdAt: NOW,
    },
  ],

  similarCases: [
    {
      id: "case-2025-q4-frankfurt",
      title: "Missing shipment — €82M (Frankfurt, Q4 2025)",
      similarity: 0.84,
      outcome: "Resolved via Duisburg reroute, +4h SLA. Driver located within 6h.",
    },
    {
      id: "case-2025-q3-rotterdam",
      title: "Cargo theft — €60M (Rotterdam, Q3 2025)",
      similarity: 0.41,
      outcome: "Lost shipment. Triggered policy update for hard-shell trailers.",
    },
  ],

  // Decision options used by the simulation / dry-run dialog.
  decisionOptions: [
    {
      id: "opt-reroute-duisburg",
      label: "Reroute via Duisburg",
      description:
        "Reroute whole load via Duisburg hub. Requires VP Logistics + CFO Delegate approval.",
      expectedSlaDeltaH: 3,
      expectedCostEUR: 18_000,
      policyCompliant: true,
      confidence: 0.78,
      kpiImpact: [
        { kpi: "SLA met", delta: "+3h within window" },
        { kpi: "Loss rate", delta: "0%" },
        { kpi: "Time to resolution", delta: "≈ 5h" },
      ],
    },
    {
      id: "opt-expedite-charter",
      label: "Expedite charter flight",
      description:
        "Air-charter contingency from nearest hub. Bypasses ground reroute.",
      expectedSlaDeltaH: 1,
      expectedCostEUR: 240_000,
      policyCompliant: true,
      confidence: 0.62,
      kpiImpact: [
        { kpi: "SLA met", delta: "+1h within window" },
        { kpi: "Cost", delta: "+€240K — outside cost discipline goal" },
        { kpi: "Loss rate", delta: "0%" },
      ],
    },
    {
      id: "opt-wait",
      label: "Hold and wait for driver",
      description:
        "Continue secondary-channel contact, no reroute. Bets on driver returning.",
      expectedSlaDeltaH: 8,
      expectedCostEUR: 0,
      policyCompliant: false,
      confidence: 0.28,
      kpiImpact: [
        { kpi: "SLA met", delta: "−likely SLA breach" },
        { kpi: "Loss rate", delta: "elevated (theft window grows)" },
      ],
    },
  ],

  activity: [
    {
      id: "ac-1",
      ts: "2026-04-28T03:48:00Z",
      actor: "system",
      kind: "info",
      message: "Telematics heartbeat lost — case opened automatically.",
    },
    {
      id: "ac-2",
      ts: "2026-04-28T03:50:00Z",
      actor: "intelligence",
      kind: "info",
      message:
        "Loaded process context: Supply Chain Operations v4 (3 goals, 4 policies, 3 knowledge rules).",
    },
    {
      id: "ac-3",
      ts: "2026-04-28T03:52:00Z",
      actor: "intelligence",
      kind: "info",
      message: "Generated 12 candidate tasks, prioritized by goal alignment.",
    },
    {
      id: "ac-4",
      ts: "2026-04-28T04:01:00Z",
      actor: "system",
      kind: "info",
      message: "Driver primary channel — 3 calls unanswered.",
      taskId: "t-driver-primary",
    },
    {
      id: "ac-5",
      ts: "2026-04-28T07:55:00Z",
      actor: "intelligence",
      kind: "policy_violation_prevented",
      message:
        "Auto-execution of Duisburg reroute BLOCKED — policy 'Shipment > €10M requires executive approval' is hard. Routed to VP Logistics + CFO Delegate.",
      taskId: "t-approve-reroute",
    },
  ],
};

// ---- Notifications --------------------------------------------

export const SAMPLE_NOTIFICATIONS: Notification[] = [
  {
    id: "ntf-1",
    tone: "danger",
    title: "Customer comms SLA breached",
    detail:
      "30-min notification policy window passed at 04:18 CET. Approve script to send.",
    caseId: SAMPLE_CASE.id,
    createdAt: "2026-04-28T04:18:00Z",
  },
  {
    id: "ntf-2",
    tone: "warn",
    title: "Reroute approval awaiting CFO Delegate",
    detail: "Sara Klein approved. Marc Dubois pending.",
    caseId: SAMPLE_CASE.id,
    createdAt: "2026-04-28T07:55:00Z",
  },
  {
    id: "ntf-3",
    tone: "info",
    title: "Process v4 deployed",
    detail: "Cost Discipline goal added · 1 new knowledge rule.",
    createdAt: "2026-04-21T08:10:00Z",
  },
];

// =============================================================
// Process 2 — Cyber Incident Response
// =============================================================

export const CYBER_PROCESS: Process = {
  id: "proc-cyber-ir",
  organizationId: SAMPLE_ORGANIZATION.id,
  name: "Cyber Incident Response",
  domain: "Security",
  description:
    "Coordinates detection, containment, and regulator notification across SOC, IR, and legal — measured in minutes, not tickets.",
  createdAt: "2025-11-04T09:00:00Z",
  version: 3,
  versions: [
    {
      version: 1,
      ts: "2025-11-04T09:00:00Z",
      author: "Aoife de Búrca (CISO)",
      summary: "Initial process — containment-first, GDPR notification.",
      counts: { goals: 2, kpis: 2, policies: 2, knowledge: 1, workers: 0 },
    },
    {
      version: 2,
      ts: "2026-01-22T11:00:00Z",
      author: "Caoimhe Ní Mhaoileoin",
      summary: "Added forensic snapshot policy + exfil knowledge.",
      counts: { goals: 2, kpis: 3, policies: 4, knowledge: 2, workers: 0 },
    },
    {
      version: 3,
      ts: "2026-03-09T15:30:00Z",
      author: "Daithí Mac Cionnaith (SOC Lead)",
      summary: "Connected EDR, SOC analyst pool, IR retainer, legal.",
      counts: { goals: 3, kpis: 3, policies: 4, knowledge: 2, workers: 4 },
    },
  ],
  goals: [
    {
      id: "cy-goal-contain",
      name: "Containment Speed",
      description: "Stop the spread before it stops you.",
      priority: "primary",
    },
    {
      id: "cy-goal-dlp",
      name: "Data Loss Prevention",
      description: "Minimize records exposed and exfiltration volume.",
      priority: "primary",
    },
    {
      id: "cy-goal-regnotify",
      name: "Regulatory Notification Compliance",
      description: "Meet every statutory notification window.",
      priority: "secondary",
    },
  ],
  kpis: [
    { id: "cy-kpi-mttc", name: "MTTC", target: "≤ 60min", unit: "min" },
    {
      id: "cy-kpi-records",
      name: "Records exposed",
      target: "0",
      unit: "records",
    },
    {
      id: "cy-kpi-72h",
      name: "72h notification rate",
      target: "100%",
      unit: "%",
    },
  ],
  policies: [
    {
      id: "cy-pol-pii-approval",
      rule: "Confirmed PII breach > 500 records → CISO + Legal approval before disclosure.",
      severity: "hard",
    },
    {
      id: "cy-pol-contain",
      rule: "Containment within 60min of confirmed detection.",
      severity: "hard",
    },
    {
      id: "cy-pol-gdpr",
      rule: "GDPR 72h regulator notification window.",
      severity: "hard",
    },
    {
      id: "cy-pol-snapshot",
      rule: "Forensic memory + disk snapshot before any host wipe.",
      severity: "warn",
    },
  ],
  knowledge: [
    {
      id: "cy-kn-ransom",
      trigger: "If ransomware encryption observed",
      guidance: [
        "isolate affected segment at switch",
        "snapshot memory of patient zero before reboot",
        "identify ransomware family from ransom note + extension",
        "engage IR retainer if dwell-time > 24h",
      ],
    },
    {
      id: "cy-kn-exfil",
      trigger: "If exfiltration suspected",
      guidance: [
        "preserve egress NetFlow + proxy logs",
        "identify destination ASN and known threat-actor overlap",
        "loop in legal counsel before any external acknowledgement",
      ],
    },
  ],
  workers: [
    {
      id: "cy-wk-edr",
      name: "EDR console",
      type: "system",
      status: "active",
      description:
        "Endpoint detection & response. Auto-isolates hosts and emits high-fidelity telemetry into the case.",
      capabilities: [
        "host-isolate",
        "process-tree-snapshot",
        "ioc-search",
      ],
      connectedGoalIds: ["cy-goal-contain", "cy-goal-dlp"],
      connectedPolicyIds: ["cy-pol-contain", "cy-pol-snapshot"],
      connectedKnowledgeIds: ["cy-kn-ransom"],
      connectedKpiIds: ["cy-kpi-mttc"],
    },
    {
      id: "cy-wk-soc",
      name: "SOC analyst pool",
      type: "human-team",
      status: "active",
      description:
        "Tier 2/3 SOC analysts. Triages alerts, validates containment, drives IR playbooks.",
      capabilities: ["triage", "playbook-drive", "evidence-collect"],
      connectedGoalIds: ["cy-goal-contain"],
      connectedPolicyIds: ["cy-pol-contain"],
      connectedKnowledgeIds: ["cy-kn-ransom", "cy-kn-exfil"],
      connectedKpiIds: ["cy-kpi-mttc"],
    },
    {
      id: "cy-wk-ir",
      name: "IR retainer",
      type: "external",
      status: "active",
      description:
        "External incident response retainer. Engaged for nation-state-grade or high-dwell-time incidents.",
      capabilities: ["forensic-imaging", "malware-reverse", "negotiation"],
      connectedGoalIds: ["cy-goal-dlp"],
      connectedPolicyIds: ["cy-pol-snapshot"],
      connectedKnowledgeIds: ["cy-kn-ransom"],
      connectedKpiIds: ["cy-kpi-records"],
    },
    {
      id: "cy-wk-legal",
      name: "Legal counsel",
      type: "external",
      status: "active",
      description:
        "Outside counsel — privilege wrapper for IR, regulator notification drafting.",
      capabilities: ["privilege-wrap", "regulator-notice", "breach-counsel"],
      connectedGoalIds: ["cy-goal-regnotify"],
      connectedPolicyIds: ["cy-pol-pii-approval", "cy-pol-gdpr"],
      connectedKnowledgeIds: ["cy-kn-exfil"],
      connectedKpiIds: ["cy-kpi-72h"],
    },
  ],
};

const CYBER_NOW = "2026-04-28T06:30:00Z";

export const CYBER_CASE: Case = {
  id: "case-ransomware-finance",
  processId: CYBER_PROCESS.id,
  title: "Ransomware on finance subnet",
  description:
    "EDR flagged 240 hosts on the Finance VLAN encrypting files at 04:12 CET. Patient zero traced to a contractor laptop. Containment in progress.",
  status: "in_progress",
  riskLevel: "critical",
  riskBreakdown: { sla: 0.84, financial: 0.7, compliance: 0.88 },
  financialImpactEUR: 12_500_000,
  slaDeadline: "2026-04-29T04:12:00Z",
  confidence: 0.58,
  confidenceTrend: [
    { ts: "2026-04-28T04:20:00Z", value: 0.22 },
    { ts: "2026-04-28T04:50:00Z", value: 0.34 },
    { ts: "2026-04-28T05:30:00Z", value: 0.46 },
    { ts: "2026-04-28T06:00:00Z", value: 0.53 },
    { ts: "2026-04-28T06:30:00Z", value: 0.58 },
  ],
  createdAt: CYBER_NOW,
  updatedAt: CYBER_NOW,
  adaptiveFields: [
    {
      id: "fld-encryption-confirmed",
      label: "Encryption confirmed?",
      type: "radio",
      options: ["Yes", "No", "Partial"],
      value: "Yes",
      required: true,
    },
    {
      id: "fld-exfil-signal",
      label: "Exfiltration signals?",
      type: "radio",
      options: ["None", "Suspected", "Confirmed"],
      value: "Suspected",
      required: true,
      hint: "Drives whether legal counsel is engaged for breach notification.",
    },
    {
      id: "fld-segment-isolated",
      label: "Finance VLAN isolated?",
      type: "boolean",
      value: true,
    },
    {
      id: "fld-records-est",
      label: "PII records at risk (est.)",
      type: "number",
      value: 1800,
      hint: "Policy: > 500 records triggers CISO + Legal approval.",
    },
    {
      id: "fld-threat-family",
      label: "Ransomware family",
      type: "text",
      value: "BlackBasta variant (suspected)",
      showWhen: { fieldId: "fld-encryption-confirmed", equals: "Yes" },
    },
  ],
  contract: {
    goal: "Contain ransomware spread, preserve evidence, prepare regulator notification within 72h.",
    constraints: [
      "Containment within 60min of detection.",
      "PII breach > 500 records → CISO + Legal approval.",
      "Forensic snapshot before any host wipe.",
      "GDPR 72h regulator notification window.",
    ],
    scope: "Finance VLAN, 240 hosts. Contractor-origin laptop. No production customer-facing systems involved.",
    state:
      "Encryption observed. Segment isolated. Patient zero identified. Exfiltration suspected.",
    authority: [
      "Auto-isolate hosts via EDR",
      "Engage IR retainer (over playbook threshold)",
      "Recommend regulator notification (CISO + Legal gate)",
    ],
    successCriteria: [
      "MTTC ≤ 60min",
      "Records exposed = 0",
      "Regulator notification within 72h",
    ],
  },
  tasks: [
    {
      id: "cy-t-isolate",
      name: "Isolate Finance VLAN",
      type: "system",
      status: "completed",
      priority: 5,
      confidence: 0.99,
      uncertainty: "low",
      requiresHuman: false,
      evidence: ["Auto-isolated 240 hosts at 04:18 CET"],
    },
    {
      id: "cy-t-snapshot",
      name: "Forensic memory snapshot — patient zero",
      type: "system",
      status: "completed",
      priority: 5,
      confidence: 0.95,
      uncertainty: "low",
      requiresHuman: false,
    },
    {
      id: "cy-t-engage-ir",
      name: "Engage IR retainer",
      type: "external",
      status: "running",
      priority: 4,
      confidence: 0.78,
      uncertainty: "low",
      requiresHuman: false,
      assignedTo: "Caisleán Cyber retainer",
      assignedKind: "external",
    },
    {
      id: "cy-t-classify",
      name: "Classify ransomware family",
      type: "human",
      status: "running",
      priority: 4,
      confidence: 0.6,
      uncertainty: "medium",
      requiresHuman: true,
      assignedTo: "SOC tier 3",
      assignedKind: "team",
    },
    {
      id: "cy-t-records-scope",
      name: "Scope PII records exposure",
      type: "system",
      status: "running",
      priority: 5,
      confidence: 0.5,
      uncertainty: "high",
      requiresHuman: false,
    },
    {
      id: "cy-t-gdpr-approval",
      name: "Approve regulator pre-notification draft",
      type: "approval",
      status: "pending",
      priority: 5,
      confidence: 0.4,
      uncertainty: "high",
      requiresHuman: true,
      assignedTo: "Aoife de Búrca + Ó Cuilinn Mac Réamoinn",
      assignedKind: "individual",
      evidence: ["PII estimate 1,800 records > 500 threshold"],
      approvers: [
        { id: "appr-ciso", name: "Aoife de Búrca", role: "CISO", status: "pending" },
        {
          id: "appr-legal",
          name: "Ó Cuilinn Mac Réamoinn LLP",
          role: "Outside counsel",
          status: "pending",
        },
      ],
    },
    {
      id: "cy-t-comms",
      name: "Internal comms to executive committee",
      type: "human",
      status: "blocked",
      priority: 3,
      confidence: 0.45,
      uncertainty: "medium",
      requiresHuman: true,
      assignedTo: "Brendán Ó Néill (CISO chief of staff)",
      assignedKind: "individual",
    },
    {
      id: "cy-t-evidence",
      name: "Preserve egress logs (NetFlow + proxy)",
      type: "compliance",
      status: "completed",
      priority: 4,
      confidence: 0.92,
      uncertainty: "low",
      requiresHuman: false,
    },
  ],
  pendingActions: [
    {
      id: "cy-act-approve-notice",
      kind: "approve_decision",
      title: "Approve regulator pre-notification draft",
      detail:
        "1,800 PII records est. — over 500 policy threshold. CISO + Legal both required before any external statement.",
      taskId: "cy-t-gdpr-approval",
      createdAt: CYBER_NOW,
    },
    {
      id: "cy-act-classify-confirm",
      kind: "confirm_constraint",
      title: "Confirm ransomware family identification",
      detail:
        "BlackBasta variant suspected — confirm before publishing IOC list to industry sharing channels.",
      createdAt: CYBER_NOW,
    },
  ],
  suggestions: [
    {
      id: "cy-sug-72h",
      kind: "policy_check",
      title: "GDPR 72h clock started 04:12 CET",
      detail:
        "If notification draft is not submitted by 04:12 CET on 2026-04-29, the policy fails.",
      confidence: 0.99,
      createdAt: CYBER_NOW,
    },
    {
      id: "cy-sug-exfil",
      kind: "next_task",
      title: "Run egress destination ASN match on suspected exfil window",
      detail:
        "Knowledge rule: identify destination ASN, cross-check threat-actor overlap before legal engagement.",
      confidence: 0.81,
      createdAt: CYBER_NOW,
      outcomeProjection: [
        { kpi: "Records exposed", delta: "narrows from 1,800 to confirmed set" },
        { kpi: "MTTC", delta: "no change" },
      ],
    },
    {
      id: "cy-sug-ir",
      kind: "confidence_warning",
      title: "Records-scope task confidence is 50% — escalate?",
      detail:
        "If sample-based scoping inconclusive within 30min, expand to full-disk inventory.",
      confidence: 0.65,
      createdAt: CYBER_NOW,
    },
  ],
  similarCases: [
    {
      id: "case-2025-q2-okta-tgt",
      title: "Phishing → MFA fatigue (Q2 2025)",
      similarity: 0.42,
      outcome: "Contained in 47min. No PII exposure. No regulator notification.",
    },
  ],
  decisionOptions: [
    {
      id: "cy-opt-notify-now",
      label: "File regulator pre-notification now",
      description:
        "Submit a placeholder notification at the 24h mark to preserve credibility and meet the 72h window safely.",
      expectedSlaDeltaH: -24,
      expectedCostEUR: 80_000,
      policyCompliant: true,
      confidence: 0.82,
      kpiImpact: [
        { kpi: "72h notification", delta: "100% — buffer maintained" },
        { kpi: "Reputational", delta: "limited — controlled disclosure" },
      ],
    },
    {
      id: "cy-opt-wait-classify",
      label: "Wait for full classification (≤ 48h)",
      description:
        "Hold notification until ransomware family + record-scope confirmed. Compresses the 72h window.",
      expectedSlaDeltaH: 24,
      expectedCostEUR: 0,
      policyCompliant: true,
      confidence: 0.55,
      kpiImpact: [
        { kpi: "72h notification", delta: "tight — risk of breach" },
        { kpi: "Notification accuracy", delta: "+strong" },
      ],
    },
    {
      id: "cy-opt-disclosure-public",
      label: "Public disclosure now",
      description:
        "Skip the regulator-only step and disclose publicly. Higher reputational hit, no policy benefit.",
      expectedSlaDeltaH: -48,
      expectedCostEUR: 1_500_000,
      policyCompliant: false,
      confidence: 0.18,
      kpiImpact: [
        { kpi: "Reputational", delta: "−severe" },
        { kpi: "72h notification", delta: "100%" },
      ],
    },
  ],
  activity: [
    {
      id: "cy-ac-1",
      ts: "2026-04-28T04:12:00Z",
      actor: "system",
      kind: "info",
      message: "EDR detected encryption activity on 240 Finance VLAN hosts.",
    },
    {
      id: "cy-ac-2",
      ts: "2026-04-28T04:18:00Z",
      actor: "system",
      kind: "info",
      message: "Auto-isolated VLAN at switch — containment policy met (6 min).",
      taskId: "cy-t-isolate",
    },
    {
      id: "cy-ac-3",
      ts: "2026-04-28T04:32:00Z",
      actor: "intelligence",
      kind: "policy_violation_prevented",
      message:
        "Auto-disclosure BLOCKED — PII estimate 1,800 > 500 threshold. CISO + Legal approval required per policy.",
      taskId: "cy-t-gdpr-approval",
    },
    {
      id: "cy-ac-4",
      ts: "2026-04-28T05:14:00Z",
      actor: "intelligence",
      kind: "info",
      message: "GDPR 72h clock surfaced. Notification deadline 2026-04-29 04:12 CET.",
    },
    {
      id: "cy-ac-5",
      ts: "2026-04-28T06:00:00Z",
      actor: "system",
      kind: "info",
      message: "IR retainer engagement confirmed. Forensic imaging starting.",
      taskId: "cy-t-engage-ir",
    },
  ],
};

// =============================================================
// Process 3 — Insurance Claims Resolution
// =============================================================

export const CLAIMS_PROCESS: Process = {
  id: "proc-insurance-claims",
  organizationId: SAMPLE_ORGANIZATION.id,
  name: "Insurance Claims Resolution",
  domain: "Insurance",
  description:
    "Triages, investigates, and settles claims with fraud detection, fast-track for low-value, and senior review for high-value.",
  createdAt: "2025-09-12T09:00:00Z",
  version: 4,
  versions: [
    {
      version: 1,
      ts: "2025-09-12T09:00:00Z",
      author: "Eoghan Ó Súilleabháin (Claims Director)",
      summary: "Initial — fast-track, manual fraud screen.",
      counts: { goals: 2, kpis: 2, policies: 2, knowledge: 1, workers: 0 },
    },
    {
      version: 2,
      ts: "2025-12-04T11:30:00Z",
      author: "Síle Ní Bhriain (Actuarial)",
      summary: "Added Fraud Loss goal + €500k senior-review policy.",
      counts: { goals: 3, kpis: 2, policies: 3, knowledge: 1, workers: 0 },
    },
    {
      version: 3,
      ts: "2026-02-18T10:00:00Z",
      author: "Cathal Ó Conghaile (SIU Lead)",
      summary: "Added SIU referral threshold + catastrophe knowledge.",
      counts: { goals: 3, kpis: 3, policies: 4, knowledge: 2, workers: 0 },
    },
    {
      version: 4,
      ts: "2026-03-30T08:00:00Z",
      author: "Caoimhe Ní Mhaoileoin",
      summary: "Connected triage engine, adjusters, SIU, actuarial.",
      counts: { goals: 3, kpis: 3, policies: 4, knowledge: 2, workers: 4 },
    },
  ],
  goals: [
    {
      id: "ci-goal-fair",
      name: "Fair Settlement",
      description: "Pay what is owed — no more, no less.",
      priority: "primary",
    },
    {
      id: "ci-goal-cycle",
      name: "Cycle Time",
      description: "Resolve claims fast enough to keep customers.",
      priority: "primary",
    },
    {
      id: "ci-goal-fraud",
      name: "Fraud Loss Minimization",
      description: "Catch fraud before it pays out.",
      priority: "secondary",
    },
  ],
  kpis: [
    { id: "ci-kpi-cycle", name: "Claim cycle time", target: "≤ 14 days", unit: "days" },
    { id: "ci-kpi-accuracy", name: "Settlement accuracy", target: "≥ 95%", unit: "%" },
    {
      id: "ci-kpi-fraud-rate",
      name: "Fraud detection rate",
      target: "≥ 8%",
      unit: "%",
    },
  ],
  policies: [
    {
      id: "ci-pol-senior",
      rule: "Claims > €500k → senior adjuster + actuarial review.",
      severity: "hard",
    },
    {
      id: "ci-pol-fasttrack",
      rule: "Photo-evidence-only claims ≤ €10k auto fast-track.",
      severity: "warn",
    },
    {
      id: "ci-pol-siu",
      rule: "Fraud score > 0.7 → mandatory SIU referral, freeze partial payment.",
      severity: "hard",
    },
    {
      id: "ci-pol-firstcontact",
      rule: "Claimant first-contact within 24h of FNOL.",
      severity: "warn",
    },
  ],
  knowledge: [
    {
      id: "ci-kn-fraud",
      trigger: "If fraud suspected",
      guidance: [
        "run SIU pattern check across prior claims",
        "request additional documentation (police report, repair quotes)",
        "freeze partial payment pending review",
      ],
    },
    {
      id: "ci-kn-cat",
      trigger: "If catastrophe event",
      guidance: [
        "switch to batch-mode triage",
        "enable surge adjusters from neighbouring regions",
        "defer fraud scoring 48h to absorb volume",
      ],
    },
  ],
  workers: [
    {
      id: "ci-wk-triage",
      name: "Triage engine",
      type: "system",
      status: "active",
      description:
        "Auto-brackets claims into fast-track / standard / high-value. Computes fraud score from prior-claim graph.",
      capabilities: ["fast-track-eval", "fraud-score", "adjuster-route"],
      connectedGoalIds: ["ci-goal-cycle", "ci-goal-fraud"],
      connectedPolicyIds: ["ci-pol-fasttrack", "ci-pol-siu"],
      connectedKnowledgeIds: ["ci-kn-fraud"],
      connectedKpiIds: ["ci-kpi-cycle", "ci-kpi-fraud-rate"],
    },
    {
      id: "ci-wk-adjusters",
      name: "Adjuster pool",
      type: "human-team",
      status: "active",
      description:
        "Field + desk adjusters. Investigate, negotiate, recommend settlement.",
      capabilities: ["site-inspect", "negotiate", "settle-recommend"],
      connectedGoalIds: ["ci-goal-fair", "ci-goal-cycle"],
      connectedPolicyIds: ["ci-pol-senior", "ci-pol-firstcontact"],
      connectedKnowledgeIds: ["ci-kn-cat"],
      connectedKpiIds: ["ci-kpi-cycle", "ci-kpi-accuracy"],
    },
    {
      id: "ci-wk-siu",
      name: "SIU investigator",
      type: "external",
      status: "active",
      description:
        "Special Investigations Unit — engaged when fraud score crosses threshold.",
      capabilities: ["surveillance", "expert-interview", "litigation-support"],
      connectedGoalIds: ["ci-goal-fraud"],
      connectedPolicyIds: ["ci-pol-siu"],
      connectedKnowledgeIds: ["ci-kn-fraud"],
      connectedKpiIds: ["ci-kpi-fraud-rate"],
    },
    {
      id: "ci-wk-actuary",
      name: "Actuarial review",
      type: "human-team",
      status: "active",
      description:
        "Reviews high-value claims for reserve adequacy and settlement defensibility.",
      capabilities: ["reserve-review", "defensibility-score"],
      connectedGoalIds: ["ci-goal-fair"],
      connectedPolicyIds: ["ci-pol-senior"],
      connectedKnowledgeIds: [],
      connectedKpiIds: ["ci-kpi-accuracy"],
    },
  ],
};

const CLAIMS_NOW = "2026-04-27T15:00:00Z";

export const CLAIMS_CASE: Case = {
  id: "case-fraud-collision-420k",
  processId: CLAIMS_PROCESS.id,
  title: "Suspected fraudulent collision claim",
  description:
    "€420k commercial collision claim. Triage engine fraud score 0.78 — third claim from this policyholder in 18 months, two prior at different addresses.",
  status: "open",
  riskLevel: "high",
  riskBreakdown: { sla: 0.42, financial: 0.65, compliance: 0.55 },
  financialImpactEUR: 420_000,
  slaDeadline: "2026-05-11T15:00:00Z",
  confidence: 0.49,
  confidenceTrend: [
    { ts: "2026-04-27T10:00:00Z", value: 0.32 },
    { ts: "2026-04-27T12:00:00Z", value: 0.4 },
    { ts: "2026-04-27T14:00:00Z", value: 0.46 },
    { ts: "2026-04-27T15:00:00Z", value: 0.49 },
  ],
  createdAt: CLAIMS_NOW,
  updatedAt: CLAIMS_NOW,
  adaptiveFields: [
    {
      id: "fld-fraud-score",
      label: "Fraud score (auto-computed)",
      type: "number",
      value: 0.78,
      required: true,
      hint: "Policy: > 0.7 triggers mandatory SIU referral.",
    },
    {
      id: "fld-policy-tenure",
      label: "Policy tenure (months)",
      type: "number",
      value: 18,
    },
    {
      id: "fld-prior-claims",
      label: "Prior claims (24mo)",
      type: "number",
      value: 2,
      required: true,
    },
    {
      id: "fld-photo-evidence",
      label: "Photo evidence quality",
      type: "select",
      options: ["High", "Adequate", "Poor", "Missing"],
      value: "Adequate",
    },
    {
      id: "fld-police-report",
      label: "Police report attached?",
      type: "radio",
      options: ["Yes", "No", "Pending"],
      value: "Pending",
      required: true,
    },
    {
      id: "fld-cat-event",
      label: "Part of catastrophe event?",
      type: "boolean",
      value: false,
    },
  ],
  contract: {
    goal: "Resolve a €420k claim that is fair, defensible, and inside cycle-time SLA — while screening for organized fraud.",
    constraints: [
      "Claims > €500k → senior + actuarial review (this is below threshold).",
      "Fraud score > 0.7 → SIU referral, freeze partial payment.",
      "First-contact within 24h of FNOL.",
    ],
    scope: "Single commercial auto collision. Single policyholder, third claim in 18mo.",
    state:
      "Triage flagged for SIU. Police report pending. Adjuster assignment held until SIU returns.",
    authority: [
      "Open SIU case",
      "Freeze partial payment",
      "Recommend partial vs full settlement (senior adjuster gate at €500k)",
    ],
    successCriteria: [
      "Cycle time ≤ 14 days",
      "Settlement accuracy ≥ 95%",
      "Defensible fraud determination",
    ],
  },
  tasks: [
    {
      id: "ci-t-fraud-score",
      name: "Compute fraud score",
      type: "system",
      status: "completed",
      priority: 5,
      confidence: 0.95,
      uncertainty: "low",
      requiresHuman: false,
      evidence: ["0.78 — over 0.7 threshold"],
    },
    {
      id: "ci-t-siu-refer",
      name: "Refer to SIU investigator",
      type: "external",
      status: "running",
      priority: 5,
      confidence: 0.8,
      uncertainty: "low",
      requiresHuman: false,
      assignedTo: "SIU — Iarthar",
      assignedKind: "external",
    },
    {
      id: "ci-t-freeze",
      name: "Freeze partial payment",
      type: "compliance",
      status: "completed",
      priority: 4,
      confidence: 0.99,
      uncertainty: "low",
      requiresHuman: false,
    },
    {
      id: "ci-t-firstcontact",
      name: "Claimant first-contact (within 24h)",
      type: "human",
      status: "completed",
      priority: 4,
      confidence: 0.9,
      uncertainty: "low",
      requiresHuman: true,
      assignedTo: "Adjuster pool",
      assignedKind: "team",
    },
    {
      id: "ci-t-police",
      name: "Obtain police report",
      type: "human",
      status: "running",
      priority: 3,
      confidence: 0.55,
      uncertainty: "medium",
      requiresHuman: true,
      assignedTo: "Adjuster pool",
      assignedKind: "team",
    },
    {
      id: "ci-t-prior-claims",
      name: "Pull prior-claim graph",
      type: "system",
      status: "running",
      priority: 4,
      confidence: 0.7,
      uncertainty: "medium",
      requiresHuman: false,
    },
    {
      id: "ci-t-settlement-rec",
      name: "Recommend settlement (partial vs deny vs full)",
      type: "approval",
      status: "pending",
      priority: 5,
      confidence: 0.4,
      uncertainty: "high",
      requiresHuman: true,
      assignedTo: "Aoife Ní Shúilleabháin (Claims Manager)",
      assignedKind: "individual",
      approvers: [
        {
          id: "ci-appr-mgr",
          name: "Aoife Ní Shúilleabháin",
          role: "Claims Manager",
          status: "pending",
        },
      ],
    },
  ],
  pendingActions: [
    {
      id: "ci-act-await-siu",
      kind: "provide_info",
      title: "Awaiting SIU preliminary findings",
      detail:
        "SIU acknowledged. ETA 5 business days. Settlement decision blocked until then.",
      taskId: "ci-t-siu-refer",
      createdAt: CLAIMS_NOW,
    },
    {
      id: "ci-act-police",
      kind: "provide_info",
      title: "Need: police report",
      detail:
        "Required for fraud-defensibility. Adjuster has filed FOI request.",
      createdAt: CLAIMS_NOW,
    },
  ],
  suggestions: [
    {
      id: "ci-sug-fraud",
      kind: "policy_check",
      title: "Fraud score 0.78 → SIU referral mandatory",
      detail:
        "Fast-track or partial-settle paths are policy-blocked until SIU returns.",
      confidence: 0.99,
      createdAt: CLAIMS_NOW,
    },
    {
      id: "ci-sug-graph",
      kind: "next_task",
      title: "Run prior-claim graph (2 prior at different addresses)",
      detail:
        "Address-pattern overlap is the strongest single fraud signal in this dataset.",
      confidence: 0.74,
      createdAt: CLAIMS_NOW,
      outcomeProjection: [
        { kpi: "Fraud detection rate", delta: "+1pp expected if confirmed" },
        { kpi: "Cycle time", delta: "+2 days (acceptable)" },
      ],
    },
    {
      id: "ci-sug-firstcontact",
      kind: "policy_check",
      title: "First-contact policy met",
      detail: "Claimant called within 19h of FNOL. Within 24h policy.",
      confidence: 0.99,
      createdAt: CLAIMS_NOW,
    },
  ],
  similarCases: [
    {
      id: "case-2025-q1-collision-280k",
      title: "Collision claim — €280k (Q1 2025)",
      similarity: 0.71,
      outcome: "Denied. SIU confirmed staged collision. Litigation cleared.",
    },
  ],
  decisionOptions: [
    {
      id: "ci-opt-deny",
      label: "Deny pending SIU outcome",
      description:
        "Issue denial letter citing fraud indicators, await SIU. Aggressive but defensible.",
      expectedSlaDeltaH: -120,
      expectedCostEUR: 0,
      policyCompliant: true,
      confidence: 0.62,
      kpiImpact: [
        { kpi: "Cycle time", delta: "−5 days" },
        { kpi: "Fraud detection rate", delta: "+1pp if upheld" },
      ],
    },
    {
      id: "ci-opt-partial",
      label: "Offer partial settlement",
      description:
        "Negotiate to 40% as a goodwill closure, no admission of liability.",
      expectedSlaDeltaH: 48,
      expectedCostEUR: 168_000,
      policyCompliant: true,
      confidence: 0.58,
      kpiImpact: [
        { kpi: "Cycle time", delta: "+2 days" },
        { kpi: "Settlement accuracy", delta: "neutral" },
      ],
    },
    {
      id: "ci-opt-full",
      label: "Full settlement",
      description:
        "Pay claim in full. Skips SIU. Violates SIU-referral policy.",
      expectedSlaDeltaH: 0,
      expectedCostEUR: 420_000,
      policyCompliant: false,
      confidence: 0.21,
      kpiImpact: [
        { kpi: "Fraud loss", delta: "+€420k if fraudulent" },
      ],
    },
  ],
  activity: [
    {
      id: "ci-ac-1",
      ts: "2026-04-27T09:00:00Z",
      actor: "system",
      kind: "info",
      message: "Claim filed. FNOL received via broker portal.",
    },
    {
      id: "ci-ac-2",
      ts: "2026-04-27T09:14:00Z",
      actor: "intelligence",
      kind: "info",
      message: "Triage engine fraud score 0.78 — over 0.7 threshold.",
      taskId: "ci-t-fraud-score",
    },
    {
      id: "ci-ac-3",
      ts: "2026-04-27T09:16:00Z",
      actor: "intelligence",
      kind: "policy_violation_prevented",
      message:
        "Fast-track auto-approval BLOCKED — fraud score crosses SIU referral policy.",
    },
    {
      id: "ci-ac-4",
      ts: "2026-04-27T11:30:00Z",
      actor: "human",
      kind: "decision",
      message: "Adjuster called claimant. First-contact policy met (19h).",
      taskId: "ci-t-firstcontact",
    },
    {
      id: "ci-ac-5",
      ts: "2026-04-27T13:45:00Z",
      actor: "system",
      kind: "info",
      message: "SIU referral acknowledged. ETA 5 business days.",
      taskId: "ci-t-siu-refer",
    },
  ],
};

// =============================================================
// Process 4 — Patent Review (IP)
// =============================================================

export const PATENT_PROCESS: Process = {
  id: "proc-patent-review",
  organizationId: SAMPLE_ORGANIZATION.id,
  name: "Patent Review",
  domain: "Intellectual Property",
  description:
    "Reviews invention disclosures from idea to filing — strategic fit, prior art, claim quality, and deadline integrity.",
  createdAt: "2025-08-01T09:00:00Z",
  version: 3,
  versions: [
    {
      version: 1,
      ts: "2025-08-01T09:00:00Z",
      author: "Aoibhinn Ó Gráda (IP Counsel)",
      summary: "Initial — disclosure intake + senior review.",
      counts: { goals: 2, kpis: 2, policies: 2, knowledge: 1, workers: 0 },
    },
    {
      version: 2,
      ts: "2025-11-12T10:00:00Z",
      author: "Eilís Ní Dhomhnaill (Portfolio Lead)",
      summary: "Added strategic-fit goal + FTO policy.",
      counts: { goals: 3, kpis: 3, policies: 3, knowledge: 2, workers: 0 },
    },
    {
      version: 3,
      ts: "2026-02-18T14:00:00Z",
      author: "Caoimhe Ní Mhaoileoin",
      summary: "Connected prior-art engine, technical reviewer, attorney, strategist.",
      counts: { goals: 3, kpis: 3, policies: 4, knowledge: 2, workers: 4 },
    },
  ],
  goals: [
    {
      id: "pt-goal-quality",
      name: "Patent quality",
      description: "Defensible claims, strong specification, broad-but-defendable scope.",
      priority: "primary",
    },
    {
      id: "pt-goal-strategy",
      name: "Strategic portfolio fit",
      description: "File only what advances the portfolio's strategic position.",
      priority: "primary",
    },
    {
      id: "pt-goal-cycle",
      name: "Time to first office action",
      description: "Get to examiner feedback faster.",
      priority: "secondary",
    },
  ],
  kpis: [
    {
      id: "pt-kpi-allowance",
      name: "Allowance rate",
      target: "≥ 75%",
      unit: "%",
    },
    {
      id: "pt-kpi-faom",
      name: "First-action-on-merit time",
      target: "≤ 18 months",
      unit: "months",
    },
    {
      id: "pt-kpi-portfolio",
      name: "Portfolio-fit score",
      target: "≥ 7/10",
      unit: "score",
    },
  ],
  policies: [
    {
      id: "pt-pol-strategy",
      rule: "Disclosure must score ≥ 7/10 on strategic portfolio fit before priority filing.",
      severity: "hard",
    },
    {
      id: "pt-pol-fto",
      rule: "Freedom-to-Operate (FTO) check required before any priority filing.",
      severity: "hard",
    },
    {
      id: "pt-pol-deadline",
      rule: "Statutory filing deadlines are absolute — no exceptions.",
      severity: "hard",
    },
    {
      id: "pt-pol-senior-claims",
      rule: "Independent claims reviewed by senior practitioner before filing.",
      severity: "warn",
    },
  ],
  knowledge: [
    {
      id: "pt-kn-priorart",
      trigger: "If prior art search needed",
      guidance: [
        "search USPTO + EPO + WIPO for last 10y",
        "include non-patent literature (NPL): arXiv, IEEE, ACM",
        "map closest 3 references to claim elements",
        "check for foreign counterparts in CN, JP, KR",
      ],
    },
    {
      id: "pt-kn-claims",
      trigger: "If claims drafting underway",
      guidance: [
        "draft 1 broad independent + 2-3 narrower fallbacks",
        "avoid means-plus-function unless deliberate",
        "specification must enable each claim limitation",
        "include at least one method + one system claim",
      ],
    },
  ],
  workers: [
    {
      id: "pt-wk-priorart",
      name: "Prior art engine",
      type: "system",
      status: "active",
      description:
        "Automated prior-art search across patent + NPL corpora. Scores novelty and surfaces top references.",
      capabilities: [
        "patent-search",
        "npl-search",
        "novelty-score",
        "reference-rank",
      ],
      connectedGoalIds: ["pt-goal-quality"],
      connectedPolicyIds: ["pt-pol-fto"],
      connectedKnowledgeIds: ["pt-kn-priorart"],
      connectedKpiIds: ["pt-kpi-allowance"],
    },
    {
      id: "pt-wk-tech",
      name: "Technical reviewer",
      type: "human-team",
      status: "active",
      description:
        "Subject-matter experts validate that the invention is real, enabled, and non-obvious in the technical domain.",
      capabilities: ["enablement-check", "obviousness-assess", "domain-validate"],
      connectedGoalIds: ["pt-goal-quality", "pt-goal-strategy"],
      connectedPolicyIds: ["pt-pol-senior-claims"],
      connectedKnowledgeIds: ["pt-kn-priorart", "pt-kn-claims"],
      connectedKpiIds: ["pt-kpi-allowance"],
    },
    {
      id: "pt-wk-attorney",
      name: "IP attorney",
      type: "external",
      status: "active",
      description:
        "Outside counsel — drafts claims, manages prosecution, advises on FTO.",
      capabilities: ["claims-draft", "fto-opinion", "prosecution"],
      connectedGoalIds: ["pt-goal-quality", "pt-goal-cycle"],
      connectedPolicyIds: ["pt-pol-fto", "pt-pol-deadline", "pt-pol-senior-claims"],
      connectedKnowledgeIds: ["pt-kn-claims"],
      connectedKpiIds: ["pt-kpi-allowance", "pt-kpi-faom"],
    },
    {
      id: "pt-wk-strategy",
      name: "Portfolio strategist",
      type: "human-team",
      status: "active",
      description:
        "Scores disclosures against the live portfolio strategy. Decides file vs publish vs trade-secret.",
      capabilities: ["portfolio-fit-score", "competitive-watch", "strategy-route"],
      connectedGoalIds: ["pt-goal-strategy"],
      connectedPolicyIds: ["pt-pol-strategy"],
      connectedKnowledgeIds: [],
      connectedKpiIds: ["pt-kpi-portfolio"],
    },
  ],
};

const PATENT_NOW = "2026-04-26T11:00:00Z";

export const PATENT_CASE: Case = {
  id: "case-disclosure-quantum-opt",
  processId: PATENT_PROCESS.id,
  title: "Disclosure: Quantum optimization for portfolio scheduling",
  description:
    "Inventor: Niamh Ní Riagáin. Idea: hybrid QAOA scheduler for cross-project capacity allocation. First-to-file deadline in 21 days.",
  status: "in_progress",
  riskLevel: "high",
  riskBreakdown: { sla: 0.62, financial: 0.45, compliance: 0.7 },
  financialImpactEUR: undefined,
  slaDeadline: "2026-05-17T17:00:00Z",
  confidence: 0.66,
  confidenceTrend: [
    { ts: "2026-04-22T11:00:00Z", value: 0.4 },
    { ts: "2026-04-23T15:00:00Z", value: 0.48 },
    { ts: "2026-04-25T09:00:00Z", value: 0.6 },
    { ts: "2026-04-26T11:00:00Z", value: 0.66 },
  ],
  createdAt: PATENT_NOW,
  updatedAt: PATENT_NOW,
  adaptiveFields: [
    {
      id: "pt-fld-portfolio-fit",
      label: "Portfolio-fit score (1-10)",
      type: "number",
      value: 8,
      required: true,
      hint: "Policy: must be ≥ 7 before priority filing.",
    },
    {
      id: "pt-fld-novelty",
      label: "Novelty assessment",
      type: "radio",
      options: ["Novel", "Likely novel", "Uncertain", "Anticipated"],
      value: "Likely novel",
      required: true,
    },
    {
      id: "pt-fld-fto",
      label: "FTO clearance status",
      type: "radio",
      options: ["Clear", "Concerns", "Pending"],
      value: "Pending",
      required: true,
    },
    {
      id: "pt-fld-route",
      label: "Filing route",
      type: "select",
      options: ["US provisional", "PCT direct", "Trade secret", "Defensive publication"],
      value: "US provisional",
      showWhen: { fieldId: "pt-fld-novelty", equals: "Likely novel" },
    },
    {
      id: "pt-fld-claims-draft",
      label: "Independent claims drafted?",
      type: "boolean",
      value: false,
    },
  ],
  contract: {
    goal:
      "Determine file-vs-trade-secret-vs-publish for the disclosure within the 21-day priority window, with FTO cleared and senior claims review complete.",
    constraints: [
      "Strategic-fit ≥ 7/10 (currently 8 — passes).",
      "FTO clearance required before priority filing (pending).",
      "Statutory deadline is absolute — 21 days remaining.",
      "Senior claims review before filing.",
    ],
    scope: "Single disclosure, single inventor, single jurisdiction (US first).",
    state:
      "Strategic fit cleared. Prior art search 60% complete. FTO opinion in progress. Claims not yet drafted.",
    authority: [
      "Engage outside counsel for claims drafting",
      "Recommend filing route",
      "Trigger trade-secret path if priority filing not feasible",
    ],
    successCriteria: [
      "Allowance rate ≥ 75% (forecast)",
      "First-action-on-merit ≤ 18 months",
      "Portfolio-fit ≥ 7/10",
    ],
  },
  tasks: [
    {
      id: "pt-t-portfolio-score",
      name: "Score portfolio fit",
      type: "human",
      status: "completed",
      priority: 4,
      confidence: 0.92,
      uncertainty: "low",
      requiresHuman: true,
      assignedTo: "Eilís Ní Dhomhnaill (Portfolio strategist)",
      assignedKind: "team",
      evidence: ["8/10 — adjacent to existing optimization portfolio"],
    },
    {
      id: "pt-t-priorart",
      name: "Prior art search (USPTO + EPO + NPL)",
      type: "system",
      status: "running",
      priority: 5,
      confidence: 0.7,
      uncertainty: "medium",
      requiresHuman: false,
      evidence: ["12 references retrieved, top-3 mapped"],
    },
    {
      id: "pt-t-fto",
      name: "Freedom-to-operate opinion",
      type: "external",
      status: "running",
      priority: 5,
      confidence: 0.6,
      uncertainty: "medium",
      requiresHuman: false,
      assignedTo: "Ó Cuilinn Mac Réamoinn (IP attorney)",
      assignedKind: "external",
    },
    {
      id: "pt-t-tech-review",
      name: "Technical review (enablement + non-obviousness)",
      type: "human",
      status: "running",
      priority: 4,
      confidence: 0.65,
      uncertainty: "medium",
      requiresHuman: true,
      assignedTo: "Brendán Ó Maoldomhnaigh (quantum reviewer)",
      assignedKind: "team",
    },
    {
      id: "pt-t-claims-draft",
      name: "Draft independent + dependent claims",
      type: "external",
      status: "pending",
      priority: 5,
      confidence: 0.5,
      uncertainty: "high",
      requiresHuman: false,
      assignedTo: "Ó Cuilinn Mac Réamoinn (IP attorney)",
      assignedKind: "external",
      dependsOn: ["pt-t-priorart", "pt-t-tech-review"],
    },
    {
      id: "pt-t-senior-review",
      name: "Senior practitioner review of independent claims",
      type: "approval",
      status: "pending",
      priority: 4,
      confidence: 0.55,
      uncertainty: "medium",
      requiresHuman: true,
      assignedTo: "Aisling Ní Mháille (Senior IP counsel)",
      assignedKind: "individual",
      approvers: [
        {
          id: "pt-appr-senior",
          name: "Aisling Ní Mháille",
          role: "Senior IP counsel",
          status: "pending",
        },
      ],
      dependsOn: ["pt-t-claims-draft"],
    },
    {
      id: "pt-t-route-decision",
      name: "Approve filing route (provisional / PCT / trade secret)",
      type: "approval",
      status: "pending",
      priority: 5,
      confidence: 0.45,
      uncertainty: "high",
      requiresHuman: true,
      assignedTo: "Cathal Ó Cinnéide (VP IP)",
      assignedKind: "individual",
      approvers: [
        {
          id: "pt-appr-vp",
          name: "Cathal Ó Cinnéide",
          role: "VP IP",
          status: "pending",
        },
      ],
      dependsOn: ["pt-t-fto", "pt-t-senior-review"],
    },
  ],
  pendingActions: [
    {
      id: "pt-act-fto",
      kind: "provide_info",
      title: "FTO opinion outstanding",
      detail:
        "Outside counsel ETA 4 business days. Filing-route decision blocks on this.",
      taskId: "pt-t-fto",
      createdAt: PATENT_NOW,
    },
    {
      id: "pt-act-route",
      kind: "approve_decision",
      title: "Approve filing route",
      detail:
        "Once FTO + senior claims review return, VP IP must select provisional / PCT / trade-secret.",
      taskId: "pt-t-route-decision",
      createdAt: PATENT_NOW,
    },
  ],
  suggestions: [
    {
      id: "pt-sug-deadline",
      kind: "policy_check",
      title: "Statutory deadline: 21 days remaining",
      detail:
        "Hard policy. If FTO + claims not ready by day 18, fall back to defensive publication.",
      confidence: 0.99,
      createdAt: PATENT_NOW,
    },
    {
      id: "pt-sug-route",
      kind: "next_task",
      title: "Recommend US provisional + PCT in month 12",
      detail:
        "Provisional buys 12mo to refine claims; PCT preserves international optionality.",
      confidence: 0.78,
      createdAt: PATENT_NOW,
      outcomeProjection: [
        { kpi: "First-action-on-merit", delta: "≈ 16mo (within target)" },
        { kpi: "Portfolio-fit", delta: "8/10 maintained" },
      ],
    },
    {
      id: "pt-sug-priorart",
      kind: "missing_info",
      title: "Prior art coverage incomplete (60%)",
      detail:
        "Continue search to ≥ 90% coverage before claims drafting begins to avoid late re-drafts.",
      confidence: 0.72,
      createdAt: PATENT_NOW,
    },
  ],
  similarCases: [
    {
      id: "case-2025-q3-graph-opt",
      title: "Disclosure — Graph-opt scheduler (Q3 2025)",
      similarity: 0.66,
      outcome: "Filed as US provisional. Allowed on first action.",
    },
  ],
  decisionOptions: [
    {
      id: "pt-opt-provisional",
      label: "File US provisional now",
      description:
        "Lock priority date with provisional, refine claims over 12mo before non-provisional.",
      expectedSlaDeltaH: -120,
      expectedCostEUR: 6_000,
      policyCompliant: true,
      confidence: 0.78,
      kpiImpact: [
        { kpi: "FAOM time", delta: "≈ 16mo" },
        { kpi: "Allowance rate", delta: "neutral" },
      ],
    },
    {
      id: "pt-opt-pct",
      label: "File PCT direct",
      description:
        "International from day 1 — costlier, but preserves more options if commercialization is global.",
      expectedSlaDeltaH: -72,
      expectedCostEUR: 22_000,
      policyCompliant: true,
      confidence: 0.6,
      kpiImpact: [
        { kpi: "FAOM time", delta: "+2mo" },
        { kpi: "Allowance rate", delta: "+slight (broader prior-art capture)" },
      ],
    },
    {
      id: "pt-opt-tradesecret",
      label: "Trade secret",
      description:
        "Skip filing entirely. Protect through process control. Loses defensive value.",
      expectedSlaDeltaH: 0,
      expectedCostEUR: 0,
      policyCompliant: true,
      confidence: 0.4,
      kpiImpact: [
        { kpi: "Portfolio-fit", delta: "−2 points (no patent asset)" },
        { kpi: "Defensive coverage", delta: "−strong" },
      ],
    },
  ],
  activity: [
    {
      id: "pt-ac-1",
      ts: "2026-04-22T11:00:00Z",
      actor: "system",
      kind: "info",
      message: "Disclosure ingested from inventor portal. Auto-routed to portfolio strategist.",
    },
    {
      id: "pt-ac-2",
      ts: "2026-04-22T15:00:00Z",
      actor: "human",
      kind: "decision",
      message: "Portfolio fit scored 8/10 — passes strategic-fit policy.",
      taskId: "pt-t-portfolio-score",
    },
    {
      id: "pt-ac-3",
      ts: "2026-04-23T10:00:00Z",
      actor: "system",
      kind: "info",
      message: "Prior art engine started search — 12 references retrieved.",
      taskId: "pt-t-priorart",
    },
    {
      id: "pt-ac-4",
      ts: "2026-04-25T16:00:00Z",
      actor: "intelligence",
      kind: "policy_violation_prevented",
      message:
        "Auto-route to filing BLOCKED — FTO clearance required by policy. Routed to IP attorney.",
      taskId: "pt-t-fto",
    },
    {
      id: "pt-ac-5",
      ts: "2026-04-26T11:00:00Z",
      actor: "intelligence",
      kind: "info",
      message: "21 days to statutory deadline. Risk surfaced if FTO ETA slips beyond day 18.",
    },
  ],
};

export const ALL_PROCESSES: Process[] = [
  SAMPLE_PROCESS,
  CYBER_PROCESS,
  CLAIMS_PROCESS,
  PATENT_PROCESS,
];
export const ALL_CASES: Case[] = [
  SAMPLE_CASE,
  CYBER_CASE,
  CLAIMS_CASE,
  PATENT_CASE,
];
