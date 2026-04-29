import type {
  Case,
  PipelineKV,
  PipelineLog,
  PipelineRun,
  PipelineStageId,
  PipelineStageRun,
  PipelineStageStatus,
  PlaybookPhase,
  Task,
} from "./types";

// =============================================================
// Seed pipelines and playbook phases onto existing mock cases.
// Keeps mockData.ts readable; this file owns all of the runtime
// augmentation that gives tasks their CI/CD-style execution view.
// =============================================================

const STAGE_DEFS: { id: PipelineStageId; label: string; description: string }[] = [
  {
    id: "plan",
    label: "Plan",
    description: "What the worker intends to do, given inputs.",
  },
  {
    id: "gather",
    label: "Gather",
    description: "Collect telemetry, documents, and signals.",
  },
  {
    id: "decide",
    label: "Decide",
    description: "Apply knowledge + policies and pick a path.",
  },
  {
    id: "act",
    label: "Act",
    description: "Carry out the chosen action.",
  },
  {
    id: "verify",
    label: "Verify",
    description: "Confirm the outcome matches intent.",
  },
];

function uid(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

function logEntry(level: PipelineLog["level"], message: string, ts: string): PipelineLog {
  return { id: uid("lg"), ts, level, message };
}

function buildStage(
  id: PipelineStageId,
  status: PipelineStageStatus,
  opts?: {
    inputs?: PipelineKV[];
    outputs?: PipelineKV[];
    logs?: PipelineLog[];
    humanGate?: boolean;
    humanNote?: string;
    startedAt?: string;
    finishedAt?: string;
  }
): PipelineStageRun {
  const def = STAGE_DEFS.find((d) => d.id === id)!;
  const finished =
    status === "success" || status === "failed" || status === "skipped";
  return {
    id,
    label: def.label,
    description: def.description,
    status,
    startedAt: opts?.startedAt,
    finishedAt: opts?.finishedAt,
    durationMs:
      opts?.startedAt && opts?.finishedAt
        ? new Date(opts.finishedAt).getTime() - new Date(opts.startedAt).getTime()
        : undefined,
    inputs: opts?.inputs ?? [],
    outputs: opts?.outputs ?? [],
    logs: opts?.logs ?? [],
    humanGate: opts?.humanGate,
    humanNote: opts?.humanNote,
  };
}

// =============================================================
// Pipeline factories per task id
// =============================================================

function pipelineForLocate(taskId: string): PipelineRun {
  const t0 = "2026-04-28T03:48:30Z";
  const t1 = "2026-04-28T03:49:10Z";
  const t2 = "2026-04-28T03:49:55Z";
  return {
    id: uid("pl"),
    taskId,
    workerId: "wk-telematics",
    pipelineVersion: 2,
    startedAt: t0,
    finishedAt: t2,
    stages: [
      buildStage("plan", "success", {
        startedAt: t0,
        finishedAt: t0,
        outputs: [{ key: "intent", value: "locate vehicle via telematics last-known-position" }],
        logs: [logEntry("info", "Plan: pull GPS heartbeat for vehicle ID DE-VAN-7714.", t0)],
      }),
      buildStage("gather", "success", {
        startedAt: t0,
        finishedAt: t1,
        inputs: [{ key: "vehicleId", value: "DE-VAN-7714" }],
        outputs: [
          { key: "lastPing", value: "03:42 CET — A2/A7 interchange" },
          { key: "engineState", value: "OFF (heartbeat lost)" },
        ],
        logs: [
          logEntry("info", "Querying carrier telematics gateway.", t0),
          logEntry("info", "Last ping retrieved: A2/A7 interchange.", t1),
        ],
      }),
      buildStage("decide", "success", {
        startedAt: t1,
        finishedAt: t1,
        outputs: [
          { key: "verdict", value: "Vehicle stationary, signal lost" },
          { key: "confidence", value: "0.94" },
        ],
        logs: [logEntry("info", "Heartbeat lost > 5min → classify as signal loss event.", t1)],
      }),
      buildStage("act", "success", {
        startedAt: t1,
        finishedAt: t2,
        outputs: [{ key: "evidence", value: "GPS event logged to case" }],
        logs: [logEntry("info", "Evidence published to case audit trail.", t2)],
      }),
      buildStage("verify", "success", {
        startedAt: t2,
        finishedAt: t2,
        outputs: [{ key: "checked", value: "yes" }],
        logs: [logEntry("info", "Audit-trail entry verified.", t2)],
      }),
    ],
    refinements: [
      {
        id: uid("rf"),
        ts: "2026-03-12T11:00:00Z",
        author: "Aisling Ní Bhraonáin (DE Ops)",
        stage: "gather",
        note: "Also pull last 3 hours of pings, not just the latest.",
      },
    ],
  };
}

function pipelineForDriverSecondary(taskId: string): PipelineRun {
  const t0 = "2026-04-28T07:50:00Z";
  const t1 = "2026-04-28T07:54:00Z";
  return {
    id: uid("pl"),
    taskId,
    workerId: "wk-carrier-soc",
    pipelineVersion: 1,
    startedAt: t0,
    stages: [
      buildStage("plan", "success", {
        startedAt: t0,
        finishedAt: t0,
        outputs: [{ key: "intent", value: "Reach driver on secondary channel" }],
        logs: [logEntry("info", "Plan: SMS, WhatsApp, then carrier dispatch radio.", t0)],
      }),
      buildStage("gather", "success", {
        startedAt: t0,
        finishedAt: t1,
        outputs: [
          { key: "secondaryNumber", value: "+49 ••• retrieved from HR system" },
          { key: "whatsappReachable", value: "unknown" },
        ],
        logs: [logEntry("info", "Secondary contact pulled from HR.", t1)],
      }),
      buildStage("decide", "running", {
        startedAt: t1,
        outputs: [],
        logs: [
          logEntry("info", "Selecting channel order based on carrier dispatch policy.", t1),
        ],
      }),
      buildStage("act", "pending"),
      buildStage("verify", "pending"),
    ],
    refinements: [],
  };
}

function pipelineForApproveReroute(taskId: string): PipelineRun {
  const t0 = "2026-04-28T07:30:00Z";
  const t1 = "2026-04-28T07:42:00Z";
  const t2 = "2026-04-28T07:55:00Z";
  return {
    id: uid("pl"),
    taskId,
    workerId: "wk-reroute-planner",
    pipelineVersion: 3,
    startedAt: t0,
    stages: [
      buildStage("plan", "success", {
        startedAt: t0,
        finishedAt: t0,
        outputs: [
          { key: "intent", value: "Compute feasible reroutes for €140M shipment" },
        ],
        logs: [logEntry("info", "Plan: enumerate reachable hubs within SLA window.", t0)],
      }),
      buildStage("gather", "success", {
        startedAt: t0,
        finishedAt: t1,
        outputs: [
          { key: "hubsConsidered", value: "Duisburg, Frankfurt, Munich" },
          { key: "duisburgCapacity", value: "88%" },
          { key: "frankfurtCapacity", value: "64%" },
          { key: "slaWindowRemaining", value: "13h 34m" },
        ],
        logs: [
          logEntry("info", "Pulled live capacity from carrier portals.", t0),
          logEntry("info", "Capacity at 3 hubs retrieved.", t1),
        ],
      }),
      buildStage("decide", "success", {
        startedAt: t1,
        finishedAt: t2,
        outputs: [
          { key: "recommendedHub", value: "Duisburg" },
          { key: "expectedSlaDelta", value: "+3h" },
          { key: "expectedCost", value: "€18,000" },
          { key: "confidence", value: "0.78" },
        ],
        logs: [
          logEntry("info", "Computing SLA delta + cost for each hub.", t1),
          logEntry("info", "Duisburg dominates on SLA × cost.", t2),
          logEntry(
            "warn",
            "Value €140M crosses €10M policy threshold — Act stage gated by human approval.",
            t2
          ),
        ],
      }),
      buildStage("act", "manual-hold", {
        humanGate: true,
        humanNote:
          "Awaits VP Logistics + CFO Delegate approval before dispatch. The recommendation is ready; the action is held.",
        inputs: [
          { key: "approvers", value: "Saoirse Ó Conchúir, Cormac Ó Briain" },
          { key: "approvalThreshold", value: "€10M" },
        ],
        logs: [
          logEntry(
            "human",
            "Manual gate active — requires multi-level approval per policy.",
            t2
          ),
        ],
      }),
      buildStage("verify", "pending"),
    ],
    refinements: [
      {
        id: uid("rf"),
        ts: "2026-03-04T09:00:00Z",
        author: "Caoimhe Ní Mhaoileoin",
        stage: "decide",
        note:
          "Surface SLA delta and cost as named outputs so approvers can compare without opening logs.",
      },
      {
        id: uid("rf"),
        ts: "2026-04-21T08:00:00Z",
        author: "Saoirse Ó Conchúir (VP Logistics)",
        stage: "gather",
        note:
          "Also include Hannover hub when shipments originate east of A7.",
      },
      {
        id: uid("rf"),
        ts: "2026-04-25T15:30:00Z",
        author: "Aisling Ní Bhraonáin (DE Ops)",
        stage: "act",
        note: "Always block at Act for >€10M shipments — never skip the gate.",
      },
    ],
  };
}

function pipelineForCustomerNotify(taskId: string): PipelineRun {
  const t0 = "2026-04-28T07:50:00Z";
  return {
    id: uid("pl"),
    taskId,
    workerId: "wk-comms",
    pipelineVersion: 1,
    startedAt: t0,
    stages: [
      buildStage("plan", "success", {
        startedAt: t0,
        finishedAt: t0,
        outputs: [
          { key: "intent", value: "Notify customer ops within 30-min policy window" },
        ],
        logs: [logEntry("info", "Plan: draft script, route for CS Lead approval, send.", t0)],
      }),
      buildStage("gather", "success", {
        startedAt: t0,
        finishedAt: t0,
        outputs: [{ key: "talkingPoints", value: "shipment status, ETA delta, recovery plan" }],
        logs: [logEntry("info", "Pulled approved talking-points template.", t0)],
      }),
      buildStage("decide", "needs-input", {
        humanNote:
          "Cannot draft full script without confirming whether partial delivery is allowed. Blocked on case input.",
        logs: [
          logEntry(
            "warn",
            "Required adaptive-form field 'Partial delivery allowed' is empty.",
            t0
          ),
        ],
      }),
      buildStage("act", "pending"),
      buildStage("verify", "pending"),
    ],
    refinements: [],
  };
}

// ---- Cyber pipelines ----

function pipelineForIsolate(taskId: string): PipelineRun {
  const t0 = "2026-04-28T04:12:30Z";
  const t1 = "2026-04-28T04:18:00Z";
  return {
    id: uid("pl"),
    taskId,
    workerId: "cy-wk-edr",
    pipelineVersion: 4,
    startedAt: t0,
    finishedAt: t1,
    stages: [
      buildStage("plan", "success", {
        startedAt: t0,
        finishedAt: t0,
        outputs: [{ key: "intent", value: "Isolate Finance VLAN at switch" }],
        logs: [logEntry("info", "Plan: send isolation command to all hosts on VLAN 42.", t0)],
      }),
      buildStage("gather", "success", {
        startedAt: t0,
        finishedAt: t0,
        outputs: [{ key: "hostsOnVlan", value: "240" }],
        logs: [logEntry("info", "Host inventory pulled from EDR.", t0)],
      }),
      buildStage("decide", "success", {
        startedAt: t0,
        finishedAt: t0,
        outputs: [{ key: "verdict", value: "Auto-isolate authorized by containment policy" }],
        logs: [logEntry("info", "Containment policy: <60min — auto-isolate is in scope.", t0)],
      }),
      buildStage("act", "success", {
        startedAt: t0,
        finishedAt: t1,
        outputs: [{ key: "isolated", value: "240/240 hosts" }],
        logs: [
          logEntry("info", "Isolation command sent.", t0),
          logEntry("info", "All 240 hosts confirmed isolated.", t1),
        ],
      }),
      buildStage("verify", "success", {
        startedAt: t1,
        finishedAt: t1,
        outputs: [{ key: "egressBlocked", value: "true" }],
        logs: [logEntry("info", "Egress check: VLAN 42 cannot reach internet.", t1)],
      }),
    ],
    refinements: [
      {
        id: uid("rf"),
        ts: "2026-02-14T09:00:00Z",
        author: "Daithí Mac Cionnaith (SOC Lead)",
        stage: "verify",
        note: "Always run egress test after isolation, not before.",
      },
    ],
  };
}

function pipelineForGdprApproval(taskId: string): PipelineRun {
  const t0 = "2026-04-28T04:30:00Z";
  const t1 = "2026-04-28T05:14:00Z";
  return {
    id: uid("pl"),
    taskId,
    workerId: "cy-wk-legal",
    pipelineVersion: 2,
    startedAt: t0,
    stages: [
      buildStage("plan", "success", {
        startedAt: t0,
        finishedAt: t0,
        outputs: [{ key: "intent", value: "Draft regulator pre-notification" }],
        logs: [logEntry("info", "Plan: draft generic notice, route for CISO + Legal approval.", t0)],
      }),
      buildStage("gather", "success", {
        startedAt: t0,
        finishedAt: t1,
        outputs: [
          { key: "estimatedRecords", value: "1,800" },
          { key: "ransomwareFamily", value: "BlackBasta variant (suspected)" },
        ],
        logs: [
          logEntry("info", "Records-scope estimate from sample-based scan.", t0),
          logEntry("warn", "Estimate has medium uncertainty.", t1),
        ],
      }),
      buildStage("decide", "success", {
        startedAt: t1,
        finishedAt: t1,
        outputs: [
          { key: "draftNotice", value: "Pre-notification draft v1 attached" },
        ],
        logs: [
          logEntry(
            "warn",
            "1,800 > 500 PII threshold — Act stage gated by CISO + Legal.",
            t1
          ),
        ],
      }),
      buildStage("act", "manual-hold", {
        humanGate: true,
        humanNote: "Awaits CISO and outside counsel approval before any regulator filing.",
        inputs: [
          { key: "approvers", value: "Aoife de Búrca, Ó Cuilinn Mac Réamoinn LLP" },
          { key: "deadline", value: "2026-04-29T04:12:00Z" },
        ],
        logs: [logEntry("human", "GDPR 72h clock at risk if approval slips.", t1)],
      }),
      buildStage("verify", "pending"),
    ],
    refinements: [
      {
        id: uid("rf"),
        ts: "2026-01-22T11:00:00Z",
        author: "Aoife de Búrca (CISO)",
        stage: "act",
        note: "Always require dual-key approval (CISO + outside counsel) for any regulator filing.",
      },
    ],
  };
}

// ---- Claims pipelines ----

function pipelineForFraudScore(taskId: string): PipelineRun {
  const t0 = "2026-04-27T09:10:00Z";
  const t1 = "2026-04-27T09:14:00Z";
  return {
    id: uid("pl"),
    taskId,
    workerId: "ci-wk-triage",
    pipelineVersion: 5,
    startedAt: t0,
    finishedAt: t1,
    stages: [
      buildStage("plan", "success", {
        startedAt: t0,
        finishedAt: t0,
        outputs: [{ key: "intent", value: "Compute fraud score for incoming claim" }],
        logs: [logEntry("info", "Plan: compute graph + temporal features.", t0)],
      }),
      buildStage("gather", "success", {
        startedAt: t0,
        finishedAt: t0,
        outputs: [
          { key: "priorClaims24mo", value: "2" },
          { key: "addressOverlap", value: "high" },
          { key: "policyTenure", value: "18 months" },
        ],
        logs: [logEntry("info", "Features extracted from claims graph.", t0)],
      }),
      buildStage("decide", "success", {
        startedAt: t0,
        finishedAt: t1,
        outputs: [
          { key: "fraudScore", value: "0.78" },
          { key: "verdict", value: "above SIU referral threshold" },
        ],
        logs: [
          logEntry("info", "Score computed: 0.78.", t1),
          logEntry("warn", "0.78 > 0.7 → mandatory SIU referral.", t1),
        ],
      }),
      buildStage("act", "success", {
        startedAt: t1,
        finishedAt: t1,
        outputs: [{ key: "scoreAttached", value: "yes" }],
        logs: [logEntry("info", "Score persisted to case.", t1)],
      }),
      buildStage("verify", "success", {
        startedAt: t1,
        finishedAt: t1,
        outputs: [],
        logs: [logEntry("info", "Score visible to downstream workers.", t1)],
      }),
    ],
    refinements: [
      {
        id: uid("rf"),
        ts: "2026-02-18T10:00:00Z",
        author: "Cathal Ó Conghaile (SIU Lead)",
        stage: "gather",
        note: "Address overlap is the strongest single signal — give it 2x weight.",
      },
      {
        id: uid("rf"),
        ts: "2026-03-30T08:00:00Z",
        author: "Caoimhe Ní Mhaoileoin",
        stage: "decide",
        note: "Surface verdict + threshold in outputs so adjusters can read at a glance.",
      },
    ],
  };
}

function pipelineForSiuRefer(taskId: string): PipelineRun {
  const t0 = "2026-04-27T13:30:00Z";
  const t1 = "2026-04-27T13:45:00Z";
  return {
    id: uid("pl"),
    taskId,
    workerId: "ci-wk-siu",
    pipelineVersion: 1,
    startedAt: t0,
    stages: [
      buildStage("plan", "success", {
        startedAt: t0,
        finishedAt: t0,
        outputs: [{ key: "intent", value: "Refer claim to SIU for investigation" }],
        logs: [logEntry("info", "Plan: package evidence, route to regional SIU.", t0)],
      }),
      buildStage("gather", "success", {
        startedAt: t0,
        finishedAt: t1,
        outputs: [
          { key: "evidencePack", value: "fraud score, prior claims, address graph" },
        ],
        logs: [logEntry("info", "Evidence pack assembled.", t1)],
      }),
      buildStage("decide", "success", {
        startedAt: t1,
        finishedAt: t1,
        outputs: [{ key: "siuRegion", value: "Iarthar" }],
        logs: [logEntry("info", "Routed to Iarthar SIU based on policy address.", t1)],
      }),
      buildStage("act", "running", {
        startedAt: t1,
        outputs: [{ key: "ackReceived", value: "yes" }],
        logs: [logEntry("info", "Referral submitted, ack received.", t1)],
      }),
      buildStage("verify", "pending"),
    ],
    refinements: [],
  };
}

// ---- Patent pipelines ----

function pipelineForPriorArt(taskId: string): PipelineRun {
  const t0 = "2026-04-23T10:00:00Z";
  const t1 = "2026-04-26T09:30:00Z";
  return {
    id: uid("pl"),
    taskId,
    workerId: "pt-wk-priorart",
    pipelineVersion: 2,
    startedAt: t0,
    stages: [
      buildStage("plan", "success", {
        startedAt: t0,
        finishedAt: t0,
        outputs: [
          { key: "intent", value: "Prior art search across patent + non-patent corpora" },
        ],
        logs: [logEntry("info", "Plan: USPTO + EPO + WIPO + arXiv + IEEE.", t0)],
      }),
      buildStage("gather", "running", {
        startedAt: t0,
        outputs: [
          { key: "referencesRetrieved", value: "12" },
          { key: "coverage", value: "60%" },
        ],
        logs: [
          logEntry("info", "Started search across 5 corpora.", t0),
          logEntry("info", "12 candidate references retrieved so far.", t1),
          logEntry(
            "warn",
            "Coverage at 60% — not yet at 90% target before claims drafting.",
            t1
          ),
        ],
      }),
      buildStage("decide", "pending"),
      buildStage("act", "pending"),
      buildStage("verify", "pending"),
    ],
    refinements: [
      {
        id: uid("rf"),
        ts: "2026-02-18T14:00:00Z",
        author: "Aoibhinn Ó Gráda (IP Counsel)",
        stage: "gather",
        note: "Also include CN, JP, KR foreign counterparts — common gap.",
      },
    ],
  };
}

function pipelineForFto(taskId: string): PipelineRun {
  const t0 = "2026-04-25T16:00:00Z";
  return {
    id: uid("pl"),
    taskId,
    workerId: "pt-wk-attorney",
    pipelineVersion: 1,
    startedAt: t0,
    stages: [
      buildStage("plan", "success", {
        startedAt: t0,
        finishedAt: t0,
        outputs: [{ key: "intent", value: "Freedom-to-operate opinion" }],
        logs: [logEntry("info", "Plan: scope claims, search active patents, write opinion.", t0)],
      }),
      buildStage("gather", "running", {
        startedAt: t0,
        outputs: [{ key: "scopeStatement", value: "drafted" }],
        logs: [
          logEntry("info", "Engaging outside counsel.", t0),
          logEntry("info", "Scope statement drafted, awaiting active-patent search.", t0),
        ],
      }),
      buildStage("decide", "pending"),
      buildStage("act", "pending"),
      buildStage("verify", "pending"),
    ],
    refinements: [],
  };
}

// =============================================================
// Map: taskId → pipeline factory
// =============================================================

const PIPELINES: Record<string, (taskId: string) => PipelineRun> = {
  // Missing Shipment
  "t-locate": pipelineForLocate,
  "t-driver-secondary": pipelineForDriverSecondary,
  "t-approve-reroute": pipelineForApproveReroute,
  "t-customer-notify": pipelineForCustomerNotify,
  // Cyber
  "cy-t-isolate": pipelineForIsolate,
  "cy-t-gdpr-approval": pipelineForGdprApproval,
  // Claims
  "ci-t-fraud-score": pipelineForFraudScore,
  "ci-t-siu-refer": pipelineForSiuRefer,
  // Patent
  "pt-t-priorart": pipelineForPriorArt,
  "pt-t-fto": pipelineForFto,
};

// =============================================================
// Map: taskId → playbook phase
// =============================================================

const PHASES: Record<string, PlaybookPhase> = {
  // Missing Shipment
  "t-locate": "investigate",
  "t-driver-primary": "investigate",
  "t-driver-secondary": "investigate",
  "t-notify-localops": "execute",
  "t-soc-incident": "execute",
  "t-customer-notify": "execute",
  "t-approve-reroute": "decide",
  "t-customs-precheck": "decide",
  "t-confirm-capacity": "execute",
  "t-approve-customer-comms": "decide",
  "t-approve-expedite": "decide",
  "t-gdpr-comms-check": "decide",
  // Cyber
  "cy-t-isolate": "execute",
  "cy-t-snapshot": "investigate",
  "cy-t-engage-ir": "execute",
  "cy-t-classify": "investigate",
  "cy-t-records-scope": "investigate",
  "cy-t-gdpr-approval": "decide",
  "cy-t-comms": "execute",
  "cy-t-evidence": "investigate",
  // Claims
  "ci-t-fraud-score": "triage",
  "ci-t-siu-refer": "investigate",
  "ci-t-freeze": "execute",
  "ci-t-firstcontact": "execute",
  "ci-t-police": "investigate",
  "ci-t-prior-claims": "investigate",
  "ci-t-settlement-rec": "decide",
  // Patent
  "pt-t-portfolio-score": "triage",
  "pt-t-priorart": "investigate",
  "pt-t-fto": "investigate",
  "pt-t-tech-review": "investigate",
  "pt-t-claims-draft": "execute",
  "pt-t-senior-review": "decide",
  "pt-t-route-decision": "decide",
};

// =============================================================
// Apply on import
// =============================================================

export function attachPipelines(cases: Case[]): Case[] {
  return cases.map((c) => ({
    ...c,
    tasks: c.tasks.map((t: Task) => ({
      ...t,
      playbookPhase: PHASES[t.id] ?? t.playbookPhase ?? "investigate",
      pipeline: PIPELINES[t.id] ? PIPELINES[t.id](t.id) : t.pipeline,
    })),
  }));
}
