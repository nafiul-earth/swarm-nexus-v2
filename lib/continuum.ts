import type {
  Partner,
  PartnerOnboardingPhaseRun,
  PhysicalAsset,
  PolicyPack,
  Policy,
  KPI,
  KnowledgeRule,
} from "./types";

// =============================================================
// Continuum-specific mock data
//   - Industry policy packs (Goal-Policy Compiler sector packs)
//   - Partner onboarding runs (Universal Translation Cortex)
//   - Physical assets + telemetry (Physical Execution layer)
// =============================================================

// Helper to make policy/KPI/knowledge IDs unique-per-pack but stable
const pol = (rule: string, severity: Policy["severity"], idTail: string): Policy => ({
  id: `pp-pol-${idTail}`,
  rule,
  severity,
});
const kpi = (name: string, target: string, idTail: string): KPI => ({
  id: `pp-kpi-${idTail}`,
  name,
  target,
});
const kn = (trigger: string, guidance: string[], idTail: string): KnowledgeRule => ({
  id: `pp-kn-${idTail}`,
  trigger,
  guidance,
});

export const POLICY_PACKS: PolicyPack[] = [
  {
    id: "pack-fda-coldchain",
    name: "Pharma cold chain",
    domain: "Pharma 3PL",
    regulator: "FDA 21 CFR Part 11",
    description:
      "Cold-chain dwell limits, lot serialization, recall-grade traceability.",
    policyCount: 14,
    kpiCount: 6,
    knowledgeCount: 9,
    status: "ga",
    attachedToProcessIds: [],
    policies: [
      pol("Cold-chain dwell > 30min outside 2-8°C → reject lot.", "hard", "fda-dwell"),
      pol("Lot serialization required on every receipt and dispatch.", "hard", "fda-serial"),
      pol("Adverse event report submitted within 24h of detection.", "hard", "fda-adverse"),
      pol("Open trailer audit on >5°C ambient delta during transit.", "warn", "fda-ambient"),
    ],
    kpis: [
      kpi("Cold-chain breach rate", "0%", "fda-breach"),
      kpi("Mean time to recall", "≤ 8h", "fda-recall"),
    ],
    knowledge: [
      kn("If cold-chain breach detected", [
        "isolate lot in quarantine bay",
        "preserve sensor history end-to-end",
        "notify QA + regulatory affairs",
      ], "fda-breach"),
    ],
  },
  {
    id: "pack-aerospace-as9100",
    name: "Aerospace AS9100",
    domain: "Aerospace",
    regulator: "AS9100D + AS6081",
    description:
      "First-article inspection, counterfeit-parts screening, serialized lot evidence.",
    policyCount: 22,
    kpiCount: 5,
    knowledgeCount: 11,
    status: "beta",
    attachedToProcessIds: [],
    policies: [
      pol("First-article inspection required before serial production.", "hard", "as-fai"),
      pol("Counterfeit-parts screening on every electronic component lot.", "hard", "as-counterfeit"),
      pol("Configuration change requires CCB approval prior to release.", "hard", "as-ccb"),
    ],
    kpis: [
      kpi("Escape rate", "≤ 50 ppm", "as-escape"),
      kpi("On-time delivery to OEM", "≥ 99%", "as-otd"),
    ],
    knowledge: [
      kn("If counterfeit risk indicator triggered", [
        "engage independent test lab",
        "preserve chain-of-custody evidence",
      ], "as-counterfeit"),
    ],
  },
  {
    id: "pack-automotive-qs",
    name: "Automotive QS",
    domain: "Automotive Tier-1",
    regulator: "IATF 16949",
    description:
      "PPAP gating, supplier 8D, line-down escalation, EDI 856 ASN integrity.",
    policyCount: 18,
    kpiCount: 6,
    knowledgeCount: 8,
    status: "ga",
    attachedToProcessIds: ["proc-supply-chain-ops"],
    policies: [
      pol("PPAP gating required before any new-supplier launch.", "hard", "auto-ppap"),
      pol("Line-down event triggers 8D investigation within 24h.", "hard", "auto-8d"),
      pol("ASN (EDI 856) integrity check on every shipment.", "warn", "auto-asn"),
      pol("Supplier rating < 70 → block PO release.", "hard", "auto-rating"),
    ],
    kpis: [
      kpi("PPM defects", "≤ 25", "auto-ppm"),
      kpi("OTIF to OEM", "≥ 98%", "auto-otif"),
      kpi("Line-down hours / quarter", "≤ 2", "auto-linedown"),
    ],
    knowledge: [
      kn("If line-down event raised", [
        "open 8D in supplier portal",
        "expedite alternate-source release",
        "notify plant manager + OEM SQA",
      ], "auto-linedown"),
    ],
  },
  {
    id: "pack-gs1-retail",
    name: "GS1 retail",
    domain: "Retail / CPG",
    regulator: "GS1 + ASN-OTIF",
    description:
      "OTIF gates, ASN/UCC-128 integrity, partner chargeback rules.",
    policyCount: 11,
    kpiCount: 4,
    knowledgeCount: 6,
    status: "ga",
    attachedToProcessIds: [],
    policies: [
      pol("OTIF below 95% triggers carrier-level review.", "hard", "gs1-otif"),
      pol("ASN must arrive ≥ 30min before truck dock-in.", "warn", "gs1-asn"),
      pol("UCC-128 label integrity verified at every cross-dock.", "hard", "gs1-ucc"),
    ],
    kpis: [
      kpi("OTIF", "≥ 98%", "gs1-otif"),
      kpi("Chargeback rate", "≤ 0.5%", "gs1-chargeback"),
    ],
    knowledge: [
      kn("If chargeback risk surfaced", [
        "pull ASN + dock-in timestamps",
        "engage account team within 1h",
      ], "gs1-cb"),
    ],
  },
  {
    id: "pack-eu-ai-act",
    name: "EU AI Act compliance",
    domain: "Cross-industry",
    regulator: "EU AI Act (high-risk Annex III)",
    description:
      "Human-in-loop thresholds, technical documentation, post-market monitoring evidence.",
    policyCount: 9,
    kpiCount: 3,
    knowledgeCount: 7,
    status: "preview",
    attachedToProcessIds: [],
    policies: [
      pol("High-risk decisions require human-in-the-loop approval.", "hard", "eu-hitl"),
      pol("Technical documentation must be exportable on demand.", "hard", "eu-doc"),
      pol("Post-market monitoring: report serious incidents within 15 days.", "hard", "eu-pm"),
    ],
    kpis: [
      kpi("Human-in-loop coverage", "100% of high-risk", "eu-coverage"),
      kpi("Documentation freshness", "≤ 30 days", "eu-fresh"),
    ],
    knowledge: [
      kn("If high-risk classification triggered", [
        "route to human reviewer",
        "log decision basis to evidence spine",
      ], "eu-hitl"),
    ],
  },
  {
    id: "pack-fsma",
    name: "Food FSMA",
    domain: "Food + grocery",
    regulator: "FDA FSMA 204",
    description:
      "Critical Tracking Events, lot-level traceability, supplier verification.",
    policyCount: 13,
    kpiCount: 4,
    knowledgeCount: 7,
    status: "preview",
    attachedToProcessIds: [],
    policies: [
      pol("Critical Tracking Event recorded for every receive / transform / ship.", "hard", "fsma-cte"),
      pol("Supplier verification refreshed annually.", "warn", "fsma-supplier"),
      pol("Lot-level traceability retrievable within 24h.", "hard", "fsma-trace"),
    ],
    kpis: [
      kpi("Trace-back time", "≤ 24h", "fsma-trace"),
    ],
    knowledge: [
      kn("If contamination suspicion raised", [
        "freeze affected lots across DCs",
        "open FSMA 204 traceback record",
      ], "fsma-contam"),
    ],
  },
];

// ---- Partners (Translation Cortex onboarding wedge) ----

const PHASE_LABELS: Record<string, string> = {
  samples_received: "Samples received",
  schema_inferred: "Schema inferred",
  map_drafted: "Signed map drafted",
  shadow_replay: "Shadow replay vs history",
  human_review: "Human review",
  go_live: "Go live",
};

function ph(
  phase: PartnerOnboardingPhaseRun["phase"],
  status: PartnerOnboardingPhaseRun["status"],
  evidence: string[],
  startedAt?: string,
  finishedAt?: string
): PartnerOnboardingPhaseRun {
  return {
    phase,
    label: PHASE_LABELS[phase],
    status,
    startedAt,
    finishedAt,
    evidence,
  };
}

export const PARTNERS: Partner[] = [
  {
    id: "ptn-axion-cells",
    name: "Axion Cells GmbH",
    domain: "EV battery cell supplier",
    region: "DE",
    protocol: "EDI X12",
    documentSamplesCount: 14,
    startedAt: "2026-04-25T09:00:00Z",
    legacyDays: 42,
    continuumDays: 3,
    signedMapHash: "0x9f4c…2ab1",
    phases: [
      ph(
        "samples_received",
        "success",
        [
          "14 sample documents received from partner SFTP.",
          "Mix of 850 / 856 / 810 / 824.",
        ],
        "2026-04-25T09:00:00Z",
        "2026-04-25T09:08:00Z"
      ),
      ph(
        "schema_inferred",
        "success",
        [
          "Translation Cortex inferred 4 distinct EDI flavors.",
          "Confidence: 0.96 across canonical fields, 0.62 on freight terms.",
        ],
        "2026-04-25T09:08:00Z",
        "2026-04-25T11:42:00Z"
      ),
      ph(
        "map_drafted",
        "success",
        ["Signed map drafted, hash 0x9f4c…2ab1 logged to Trust Spine."],
        "2026-04-25T12:00:00Z",
        "2026-04-26T16:30:00Z"
      ),
      ph(
        "shadow_replay",
        "running",
        [
          "Replaying 3 months of historical traffic in shadow mode.",
          "Currently 71% complete — 0.04% mismatch rate, all on freight-term edge cases.",
        ],
        "2026-04-27T08:00:00Z"
      ),
      ph("human_review", "pending", []),
      ph("go_live", "pending", []),
    ],
  },
  {
    id: "ptn-luminaire-pl",
    name: "Luminaire PL Sp. z o.o.",
    domain: "Wire-harness supplier",
    region: "PL",
    protocol: "EDIFACT",
    documentSamplesCount: 9,
    startedAt: "2026-04-26T10:00:00Z",
    legacyDays: 35,
    continuumDays: 2,
    phases: [
      ph(
        "samples_received",
        "success",
        ["9 ORDERS / DESADV / INVOIC samples received."],
        "2026-04-26T10:00:00Z",
        "2026-04-26T10:06:00Z"
      ),
      ph(
        "schema_inferred",
        "success",
        ["Single EDIFACT flavor, custom segment 'NAD+ZZZ'."],
        "2026-04-26T10:06:00Z",
        "2026-04-26T13:14:00Z"
      ),
      ph(
        "map_drafted",
        "manual-hold",
        [
          "Map drafted but custom NAD+ZZZ segment ambiguous.",
          "Routed to human reviewer for disambiguation.",
        ],
        "2026-04-26T13:14:00Z"
      ),
      ph("shadow_replay", "pending", []),
      ph("human_review", "pending", []),
      ph("go_live", "pending", []),
    ],
  },
  {
    id: "ptn-norte-mx",
    name: "Norte Plásticos S.A.",
    domain: "Injection-mold housings",
    region: "MX",
    protocol: "PDF + email",
    documentSamplesCount: 11,
    startedAt: "2026-04-22T14:00:00Z",
    legacyDays: 56,
    continuumDays: 5,
    signedMapHash: "0x3b87…7d1c",
    phases: [
      ph(
        "samples_received",
        "success",
        ["11 PDF POs + ASN forms across 3 templates."],
        "2026-04-22T14:00:00Z",
        "2026-04-22T14:12:00Z"
      ),
      ph(
        "schema_inferred",
        "success",
        ["Cortex extracted 38 fields, 92% confidence."],
        "2026-04-22T14:12:00Z",
        "2026-04-22T18:00:00Z"
      ),
      ph(
        "map_drafted",
        "success",
        ["Signed map drafted, hash 0x3b87…7d1c."],
        "2026-04-22T18:00:00Z",
        "2026-04-23T11:30:00Z"
      ),
      ph(
        "shadow_replay",
        "success",
        ["6 weeks of historical PDFs replayed. 0.8% mismatch — all on supplier-side typos."],
        "2026-04-23T11:30:00Z",
        "2026-04-25T09:00:00Z"
      ),
      ph(
        "human_review",
        "success",
        ["Caoimhe Ní Mhaoileoin signed off."],
        "2026-04-25T09:00:00Z",
        "2026-04-26T15:00:00Z"
      ),
      ph(
        "go_live",
        "success",
        ["Live since 2026-04-27 09:00 CET. Volume 14 docs/day."],
        "2026-04-27T09:00:00Z",
        "2026-04-27T09:00:00Z"
      ),
    ],
  },
];

// ---- Physical assets (the bottom layer of the Continuum stack) ----

export const PHYSICAL_ASSETS: PhysicalAsset[] = [
  {
    id: "amr-han-04",
    name: "AMR Hannover-04",
    kind: "amr",
    protocol: "VDA 5050",
    site: "Hannover hub",
    status: "blocked",
    battery: 0.71,
    lastCommand: "park / waitForRoute",
    caseId: "case-missing-shipment-140m",
    taskId: "t-confirm-capacity",
    lastTelemetry: [
      { ts: "2026-04-28T08:10:00Z", metric: "x", value: "53.421 m" },
      { ts: "2026-04-28T08:10:00Z", metric: "y", value: "12.998 m" },
      { ts: "2026-04-28T08:10:00Z", metric: "battery", value: "71%" },
      { ts: "2026-04-28T08:10:00Z", metric: "lastError", value: "no route accepted" },
    ],
  },
  {
    id: "amr-dui-12",
    name: "AMR Duisburg-12",
    kind: "amr",
    protocol: "VDA 5050",
    site: "Duisburg DC",
    status: "online",
    battery: 0.94,
    lastCommand: "idle",
    caseId: "case-missing-shipment-140m",
    lastTelemetry: [
      { ts: "2026-04-28T08:09:00Z", metric: "x", value: "21.110 m" },
      { ts: "2026-04-28T08:09:00Z", metric: "y", value: "44.221 m" },
      { ts: "2026-04-28T08:09:00Z", metric: "battery", value: "94%" },
    ],
  },
  {
    id: "asrs-han-A",
    name: "AS/RS Hannover-A",
    kind: "asrs",
    protocol: "OPC UA",
    site: "Hannover hub",
    status: "busy",
    lastCommand: "retrieve / pallet 0042",
    caseId: "case-missing-shipment-140m",
    lastTelemetry: [
      { ts: "2026-04-28T08:08:00Z", metric: "carouselTemp", value: "4.2°C" },
      { ts: "2026-04-28T08:08:00Z", metric: "queueDepth", value: "3" },
    ],
  },
  {
    id: "iot-coldchain-tr-77",
    name: "Cold-chain trailer TR-77",
    kind: "iot-sensor",
    protocol: "MQTT",
    site: "in-transit",
    status: "online",
    lastCommand: "report / 30s",
    caseId: "case-missing-shipment-140m",
    lastTelemetry: [
      { ts: "2026-04-28T08:11:00Z", metric: "tempC", value: "5.8°C" },
      { ts: "2026-04-28T08:11:00Z", metric: "tempLimitC", value: "8.0°C" },
      { ts: "2026-04-28T08:11:00Z", metric: "doorOpen", value: "false" },
    ],
  },
  {
    id: "dock-han-D5",
    name: "Dock door Hannover-D5",
    kind: "dock",
    protocol: "OPC UA",
    site: "Hannover hub",
    status: "online",
    lastCommand: "schedule / 09:30",
    lastTelemetry: [
      { ts: "2026-04-28T08:00:00Z", metric: "scheduledFor", value: "09:30" },
      { ts: "2026-04-28T08:00:00Z", metric: "carrier", value: "Éire Cargo" },
    ],
  },
];
