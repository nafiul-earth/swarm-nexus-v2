import type { CasePlan, SubjectMatterExpert } from "./types";

// =============================================================
// Plan mode + Knowledge data
// Plans are derived from each case's decisionOptions but enriched
// with KPI weights, captions, and reasoning bullets to drive the
// new /plan/[caseId] page.
// =============================================================

export const CASE_PLANS: CasePlan[] = [
  // ---- Missing shipment €140M ----
  {
    id: "plan-ms-b",
    caseId: "case-missing-shipment-140m",
    label: "Plan B",
    title: "Reroute via Duisburg",
    status: "recommended",
    score: 0.84,
    description:
      "Best blended score against current KPI weights. Reroute whole load via Duisburg hub with VP Logistics + CFO Delegate approval.",
    impacts: [
      {
        kpi: "Time-to-resolution",
        weight: 0.45,
        value: "≈ 5h",
        caption: "Within 6h KPI target",
        variantText: "+3h SLA delta",
        variantTone: "ok",
      },
      {
        kpi: "Loss rate",
        weight: 0.35,
        value: "0%",
        caption: "Goods recovered intact",
        variantText: "0 (low)",
        variantTone: "ok",
      },
      {
        kpi: "Cost",
        weight: 0.2,
        value: "+€18K",
        caption: "Within cost discipline",
        variantText: "€18K",
        variantTone: "ok",
      },
    ],
    reasoning: [
      "Capacity at Duisburg confirmed at 88%.",
      "SLA delta +3h leaves 8h of policy buffer.",
      "Value €140M crosses €10M policy → multi-level approval gated.",
      "Predicted exception rate 0.9% post-dispatch.",
    ],
  },
  {
    id: "plan-ms-a",
    caseId: "case-missing-shipment-140m",
    label: "Plan A",
    title: "Expedite charter flight",
    status: "alternative",
    score: 0.71,
    description:
      "Hits earliest possible recovery. Air-charter contingency from nearest hub. Saves time but raises cost.",
    impacts: [
      {
        kpi: "Time-to-resolution",
        weight: 0.45,
        value: "≈ 3h",
        caption: "Above target",
        variantText: "+1h SLA delta",
        variantTone: "ok",
      },
      {
        kpi: "Loss rate",
        weight: 0.35,
        value: "0%",
        caption: "Goods recovered intact",
        variantText: "0 (low)",
        variantTone: "ok",
      },
      {
        kpi: "Cost",
        weight: 0.2,
        value: "+€240K",
        caption: "Outside cost discipline",
        variantText: "+€222K vs Plan B",
        variantTone: "danger",
      },
    ],
    reasoning: [
      "Charter capacity available at Hannover-Langenhagen.",
      "Cost of charter exceeds cost-discipline budget by €222K.",
      "Used historically only on perishable / pharma-cold-chain breaches.",
    ],
  },
  {
    id: "plan-ms-c",
    caseId: "case-missing-shipment-140m",
    label: "Plan C",
    title: "Hold and wait for driver",
    status: "alternative",
    score: 0.32,
    description:
      "Lowest cost. Continue secondary-channel contact, no reroute. Bets on driver returning. Likely SLA breach.",
    impacts: [
      {
        kpi: "Time-to-resolution",
        weight: 0.45,
        value: "≈ 8h+",
        caption: "Likely breach",
        variantText: "+8h+ delta",
        variantTone: "danger",
      },
      {
        kpi: "Loss rate",
        weight: 0.35,
        value: "elevated",
        caption: "Theft window grows",
        variantText: "elevated",
        variantTone: "warn",
      },
      {
        kpi: "Cost",
        weight: 0.2,
        value: "€0",
        caption: "Cheapest option",
        variantText: "€0",
        variantTone: "ok",
      },
    ],
    reasoning: [
      "Driver still unreachable on primary; secondary not yet successful.",
      "SLA breach likely if no contact in next 60 min.",
      "Loss-rate exposure rises with each hour without telematics.",
    ],
  },

  // ---- Cyber: ransomware ----
  {
    id: "plan-cy-b",
    caseId: "case-ransomware-finance",
    label: "Plan B",
    title: "Pre-notify regulator at 24h mark",
    status: "recommended",
    score: 0.82,
    description:
      "File pre-notification at 24h mark to preserve buffer inside the GDPR 72h policy window.",
    impacts: [
      {
        kpi: "72h notification rate",
        weight: 0.5,
        value: "100%",
        caption: "Well inside window",
        variantText: "−24h vs deadline",
        variantTone: "ok",
      },
      {
        kpi: "Records exposed",
        weight: 0.3,
        value: "1,800 est.",
        caption: "Refines pre-notice on confirmation",
        variantText: "estimate stable",
        variantTone: "info",
      },
      {
        kpi: "Reputation",
        weight: 0.2,
        value: "controlled",
        caption: "Pre-notice = trust signal",
        variantText: "controlled",
        variantTone: "ok",
      },
    ],
    reasoning: [
      "Approving early gives Legal time to refine the notice as evidence firms up.",
      "Reduces risk of last-hour rush at hour 71.",
    ],
  },
  {
    id: "plan-cy-a",
    caseId: "case-ransomware-finance",
    label: "Plan A",
    title: "Wait for full classification",
    status: "alternative",
    score: 0.55,
    description:
      "Hold notification until ransomware family + record-scope confirmed. Compresses the 72h window.",
    impacts: [
      {
        kpi: "72h notification rate",
        weight: 0.5,
        value: "tight",
        caption: "Risk of breach",
        variantText: "−6h to deadline",
        variantTone: "warn",
      },
      {
        kpi: "Records exposed",
        weight: 0.3,
        value: "tight estimate",
        caption: "Higher accuracy",
        variantText: "+strong accuracy",
        variantTone: "ok",
      },
      {
        kpi: "Reputation",
        weight: 0.2,
        value: "neutral",
        caption: "Single notice only",
        variantText: "neutral",
        variantTone: "neutral",
      },
    ],
    reasoning: [
      "Higher fidelity on records count.",
      "Risk: any classification slip threatens 72h policy.",
    ],
  },
  {
    id: "plan-cy-c",
    caseId: "case-ransomware-finance",
    label: "Plan C",
    title: "Public disclosure now",
    status: "alternative",
    score: 0.18,
    description:
      "Skip the regulator-only step and disclose publicly. Fails policy compliance.",
    impacts: [
      {
        kpi: "72h notification rate",
        weight: 0.5,
        value: "100%",
        caption: "But over-discloses",
        variantText: "100%",
        variantTone: "ok",
      },
      {
        kpi: "Records exposed",
        weight: 0.3,
        value: "headline ≠ truth",
        caption: "Inflated public number likely",
        variantText: "uncontrolled",
        variantTone: "danger",
      },
      {
        kpi: "Reputation",
        weight: 0.2,
        value: "−severe",
        caption: "Material reputational impact",
        variantText: "−€1.5M est.",
        variantTone: "danger",
      },
    ],
    reasoning: [
      "Fails CISO + Legal dual-key approval policy.",
      "Substantial reputational and legal blowback.",
    ],
  },

  // ---- Claims: fraud ----
  {
    id: "plan-ci-b",
    caseId: "case-fraud-collision-420k",
    label: "Plan B",
    title: "Deny pending SIU outcome",
    status: "recommended",
    score: 0.78,
    description:
      "Issue denial letter citing fraud indicators, await SIU. Aggressive but defensible.",
    impacts: [
      {
        kpi: "Cycle time",
        weight: 0.4,
        value: "≈ 9 days",
        caption: "Ahead of 14d SLA",
        variantText: "−5 days",
        variantTone: "ok",
      },
      {
        kpi: "Settlement accuracy",
        weight: 0.4,
        value: "defensible",
        caption: "Documented fraud signals",
        variantText: "defensible",
        variantTone: "ok",
      },
      {
        kpi: "Fraud detection rate",
        weight: 0.2,
        value: "+1pp",
        caption: "If upheld",
        variantText: "+1pp",
        variantTone: "ok",
      },
    ],
    reasoning: [
      "Address-pattern overlap is the strongest fraud signal in the dataset.",
      "Prior-claim graph supports denial.",
    ],
  },
  {
    id: "plan-ci-a",
    caseId: "case-fraud-collision-420k",
    label: "Plan A",
    title: "Offer partial settlement",
    status: "alternative",
    score: 0.62,
    description:
      "Negotiate to 40% as a goodwill closure, no admission of liability.",
    impacts: [
      {
        kpi: "Cycle time",
        weight: 0.4,
        value: "≈ 16 days",
        caption: "Beyond SLA",
        variantText: "+2 days",
        variantTone: "warn",
      },
      {
        kpi: "Settlement accuracy",
        weight: 0.4,
        value: "neutral",
        caption: "Not strongly defensible",
        variantText: "neutral",
        variantTone: "neutral",
      },
      {
        kpi: "Fraud detection rate",
        weight: 0.2,
        value: "0",
        caption: "No fraud finding",
        variantText: "0",
        variantTone: "neutral",
      },
    ],
    reasoning: [
      "Lower legal exposure than full denial.",
      "Pays out partial value even if fraudulent.",
    ],
  },
  {
    id: "plan-ci-c",
    caseId: "case-fraud-collision-420k",
    label: "Plan C",
    title: "Full settlement",
    status: "alternative",
    score: 0.21,
    description:
      "Pay claim in full. Skips SIU. Violates SIU-referral policy.",
    impacts: [
      {
        kpi: "Cycle time",
        weight: 0.4,
        value: "≈ 14 days",
        caption: "At SLA",
        variantText: "0",
        variantTone: "neutral",
      },
      {
        kpi: "Settlement accuracy",
        weight: 0.4,
        value: "−strong",
        caption: "Pays fraud at face value",
        variantText: "−strong",
        variantTone: "danger",
      },
      {
        kpi: "Fraud detection rate",
        weight: 0.2,
        value: "0",
        caption: "Misses fraud",
        variantText: "0",
        variantTone: "danger",
      },
    ],
    reasoning: ["Fails fraud-score SIU-referral policy."],
  },

  // ---- Patent disclosure ----
  {
    id: "plan-pt-b",
    caseId: "case-disclosure-quantum-opt",
    label: "Plan B",
    title: "File US provisional now",
    status: "recommended",
    score: 0.78,
    description:
      "Lock priority date with provisional, refine claims over 12 months before non-provisional.",
    impacts: [
      {
        kpi: "First-action-on-merit",
        weight: 0.45,
        value: "≈ 16mo",
        caption: "Within target",
        variantText: "≈ 16mo",
        variantTone: "ok",
      },
      {
        kpi: "Allowance rate",
        weight: 0.35,
        value: "neutral",
        caption: "Std provisional path",
        variantText: "neutral",
        variantTone: "neutral",
      },
      {
        kpi: "Cost",
        weight: 0.2,
        value: "€6K",
        caption: "Lowest filing cost",
        variantText: "€6K",
        variantTone: "ok",
      },
    ],
    reasoning: [
      "Locks priority date before 21-day window closes.",
      "12-month buffer for claim refinement preserves optionality.",
    ],
  },
  {
    id: "plan-pt-a",
    caseId: "case-disclosure-quantum-opt",
    label: "Plan A",
    title: "File PCT direct",
    status: "alternative",
    score: 0.6,
    description:
      "International from day 1. Costlier, but preserves more options if commercialization is global.",
    impacts: [
      {
        kpi: "First-action-on-merit",
        weight: 0.45,
        value: "≈ 18mo",
        caption: "+2mo vs Plan B",
        variantText: "+2mo",
        variantTone: "warn",
      },
      {
        kpi: "Allowance rate",
        weight: 0.35,
        value: "+slight",
        caption: "Broader prior-art capture",
        variantText: "+slight",
        variantTone: "ok",
      },
      {
        kpi: "Cost",
        weight: 0.2,
        value: "€22K",
        caption: "International fees",
        variantText: "+€16K",
        variantTone: "warn",
      },
    ],
    reasoning: [
      "Global coverage from priority date.",
      "Higher initial cost, but smoother PCT national-phase entries.",
    ],
  },
  {
    id: "plan-pt-c",
    caseId: "case-disclosure-quantum-opt",
    label: "Plan C",
    title: "Trade secret",
    status: "alternative",
    score: 0.4,
    description:
      "Skip filing entirely. Protect through process control. Loses defensive value.",
    impacts: [
      {
        kpi: "First-action-on-merit",
        weight: 0.45,
        value: "n/a",
        caption: "No filing",
        variantText: "n/a",
        variantTone: "neutral",
      },
      {
        kpi: "Allowance rate",
        weight: 0.35,
        value: "n/a",
        caption: "No filing",
        variantText: "n/a",
        variantTone: "neutral",
      },
      {
        kpi: "Portfolio-fit",
        weight: 0.2,
        value: "−2 points",
        caption: "Loses asset",
        variantText: "−2 pts",
        variantTone: "warn",
      },
    ],
    reasoning: ["Defensive coverage weakens.", "Loses license-revenue option."],
  },
];

// =============================================================
// Subject-matter experts (Knowledge nav)
// =============================================================

export const SUBJECT_MATTER_EXPERTS: SubjectMatterExpert[] = [
  {
    id: "sme-okafor",
    name: "Aoibhinn Ó Gráda",
    role: "Privacy counsel",
    team: "Legal",
    context: "pending: review of privacy disclosure copy",
    ageDays: 0,
    status: "gap",
  },
  {
    id: "sme-mehta",
    name: "Niall Ó Briain",
    role: "Senior PM",
    team: "Product",
    context: "4 interviews · 11 constraints captured",
    ageDays: 2,
    status: "parsed",
  },
  {
    id: "sme-singh",
    name: "Aisling Ní Bhraonáin",
    role: "Sr Ops Manager",
    team: "Ops",
    context: "7 interviews · supply chain process notes",
    ageDays: 5,
    status: "parsed",
  },
  {
    id: "sme-owens",
    name: "Daithí Mac Cionnaith",
    role: "VP Quality",
    team: "Quality",
    context: "cold-chain process owner · 3 interviews",
    ageDays: 12,
    status: "parsed",
  },
];
