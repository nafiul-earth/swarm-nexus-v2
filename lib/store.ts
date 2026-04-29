"use client";

import { create } from "zustand";
import type {
  ActivityEntry,
  AdaptiveField,
  Case,
  ConnectionKind,
  ExecutionContract,
  Goal,
  KnowledgeRule,
  KPI,
  Notification,
  PackPolicyAssignmentMap,
  PendingAction,
  PipelineLog,
  PipelineRefinement,
  PipelineRun,
  PipelineStageId,
  PipelineStageRun,
  PipelineStageStatus,
  Policy,
  PolicyPack,
  Process,
  ProcessVersion,
  Task,
  Worker,
} from "./types";
import { POLICY_PACKS } from "./continuum";
import { ALL_CASES, ALL_PROCESSES, SAMPLE_NOTIFICATIONS } from "./mockData";
import { attachPipelines } from "./seedPipelines";
import { attachHashChain } from "./trustSpine";
import {
  caseConfidence,
  deriveActions,
  deriveContract,
  stepTasks,
} from "./intelligenceEngine";

const SEEDED_CASES = attachHashChain(attachPipelines(ALL_CASES));

function seedPackAssignments(): PackPolicyAssignmentMap {
  const map: PackPolicyAssignmentMap = {};
  for (const pack of POLICY_PACKS) {
    if (!pack.policies) continue;
    for (const p of pack.policies) {
      map[p.id] = {
        processIds: [...pack.attachedToProcessIds],
        goalIds: [],
        workerIds: [],
      };
    }
  }
  return map;
}

interface State {
  processes: Process[];
  cases: Case[];
  notifications: Notification[];
  policyPacks: PolicyPack[];
  packAssignments: PackPolicyAssignmentMap;

  // process CRUD
  upsertProcess: (p: Process) => void;
  createProcess: (input: {
    name: string;
    domain: string;
    description?: string;
    goals: Goal[];
    kpis: KPI[];
    policies: Policy[];
    knowledge: KnowledgeRule[];
    workers: Worker[];
    organizationId?: string;
    author?: string;
  }) => string;
  addGoal: (processId: string, goal: Goal) => void;
  removeGoal: (processId: string, goalId: string) => void;
  addKPI: (processId: string, kpi: KPI) => void;
  removeKPI: (processId: string, kpiId: string) => void;
  addPolicy: (processId: string, policy: Policy) => void;
  removePolicy: (processId: string, policyId: string) => void;
  addKnowledge: (processId: string, k: KnowledgeRule) => void;
  removeKnowledge: (processId: string, knowledgeId: string) => void;
  publishProcessVersion: (processId: string, summary: string, author: string) => void;
  rollbackProcess: (processId: string, version: number) => void;

  // workers
  addWorker: (processId: string, w: Worker) => void;
  updateWorker: (processId: string, w: Worker) => void;
  removeWorker: (processId: string, workerId: string) => void;
  toggleWorkerConnection: (
    processId: string,
    workerId: string,
    kind: ConnectionKind,
    entityId: string
  ) => void;

  // case ops
  createCase: (input: { processId: string; title: string; description: string }) => string;
  updateField: (caseId: string, fieldId: string, value: AdaptiveField["value"]) => void;
  resolveAction: (caseId: string, actionId: string) => void;
  approveTask: (caseId: string, taskId: string) => void;
  approveAtLevel: (caseId: string, taskId: string, approverId: string) => void;
  overrideTask: (caseId: string, taskId: string, status: Task["status"]) => void;
  appendActivity: (caseId: string, entry: ActivityEntry) => void;
  setContract: (caseId: string, contract: ExecutionContract) => void;
  resetContract: (caseId: string) => void;
  escalateCase: (caseId: string) => void;
  resolveCase: (caseId: string) => void;

  // pipeline controls
  advanceStage: (caseId: string, taskId: string) => void;
  approveStageGate: (caseId: string, taskId: string, stage: PipelineStageId, who: string) => void;
  retryStage: (caseId: string, taskId: string, stage: PipelineStageId) => void;
  skipStage: (caseId: string, taskId: string, stage: PipelineStageId, who: string) => void;
  refineStage: (
    caseId: string,
    taskId: string,
    stage: PipelineStageId | "all",
    note: string,
    author: string
  ) => void;
  setStageInputs: (
    caseId: string,
    taskId: string,
    stage: PipelineStageId,
    inputs: { key: string; value: string }[]
  ) => void;

  // notifications
  dismissNotification: (id: string) => void;

  // policy pack — edit policies + manage assignments to processes/goals/workers
  updatePackPolicy: (
    packId: string,
    policyId: string,
    patch: Partial<{ rule: string; severity: Policy["severity"] }>
  ) => void;
  togglePackPolicyAssignment: (
    policyId: string,
    kind: "process" | "goal" | "worker",
    entityId: string
  ) => void;
  attachPackToProcess: (packId: string, processId: string) => void;
  detachPackFromProcess: (packId: string, processId: string) => void;

  // simulation tick
  tick: (caseId: string) => void;
}

const newId = (prefix: string) =>
  `${prefix}-${Math.random().toString(36).slice(2, 8)}`;

function recordConfidence(c: Case): Case {
  const trend = [...(c.confidenceTrend ?? [])];
  trend.push({ ts: new Date().toISOString(), value: c.confidence });
  // cap at 30 points
  return { ...c, confidenceTrend: trend.slice(-30) };
}

export const useStore = create<State>((set, get) => ({
  processes: ALL_PROCESSES,
  cases: SEEDED_CASES,
  notifications: SAMPLE_NOTIFICATIONS,
  policyPacks: POLICY_PACKS,
  packAssignments: seedPackAssignments(),

  upsertProcess: (p) =>
    set((s) => {
      const idx = s.processes.findIndex((x) => x.id === p.id);
      const next = [...s.processes];
      if (idx === -1) next.push(p);
      else next[idx] = p;
      return { processes: next };
    }),

  createProcess: ({ name, domain, description, goals, kpis, policies, knowledge, workers, organizationId, author }) => {
    const id = newId("proc");
    const now = new Date().toISOString();
    const auth = author || "Caoimhe Ní Mhaoileoin";
    const proc: Process = {
      id,
      organizationId,
      name,
      domain,
      description,
      goals,
      kpis,
      policies,
      knowledge,
      workers,
      createdAt: now,
      version: 1,
      versions: [
        {
          version: 1,
          ts: now,
          author: auth,
          summary: `Initial process — ${goals.length} goals, ${kpis.length} KPIs, ${policies.length} policies, ${knowledge.length} knowledge rules, ${workers.length} workers.`,
          counts: {
            goals: goals.length,
            kpis: kpis.length,
            policies: policies.length,
            knowledge: knowledge.length,
            workers: workers.length,
          },
        },
      ],
    };
    set((s) => ({
      processes: [...s.processes, proc],
      notifications: [
        {
          id: newId("ntf"),
          tone: "info",
          title: `Process published: ${name}`,
          detail: `${goals.length} goals · ${policies.length} policies · ${workers.length} workers`,
          createdAt: now,
        },
        ...s.notifications,
      ],
    }));
    return id;
  },

  addGoal: (processId, goal) =>
    set((s) => ({
      processes: s.processes.map((p) =>
        p.id === processId ? { ...p, goals: [...p.goals, goal] } : p
      ),
    })),
  removeGoal: (processId, goalId) =>
    set((s) => ({
      processes: s.processes.map((p) =>
        p.id === processId
          ? { ...p, goals: p.goals.filter((g) => g.id !== goalId) }
          : p
      ),
    })),
  addKPI: (processId, kpi) =>
    set((s) => ({
      processes: s.processes.map((p) =>
        p.id === processId ? { ...p, kpis: [...p.kpis, kpi] } : p
      ),
    })),
  removeKPI: (processId, kpiId) =>
    set((s) => ({
      processes: s.processes.map((p) =>
        p.id === processId
          ? { ...p, kpis: p.kpis.filter((k) => k.id !== kpiId) }
          : p
      ),
    })),
  addPolicy: (processId, policy) =>
    set((s) => ({
      processes: s.processes.map((p) =>
        p.id === processId ? { ...p, policies: [...p.policies, policy] } : p
      ),
    })),
  removePolicy: (processId, policyId) =>
    set((s) => ({
      processes: s.processes.map((p) =>
        p.id === processId
          ? { ...p, policies: p.policies.filter((k) => k.id !== policyId) }
          : p
      ),
    })),
  addKnowledge: (processId, k) =>
    set((s) => ({
      processes: s.processes.map((p) =>
        p.id === processId ? { ...p, knowledge: [...p.knowledge, k] } : p
      ),
    })),
  removeKnowledge: (processId, knowledgeId) =>
    set((s) => ({
      processes: s.processes.map((p) =>
        p.id === processId
          ? { ...p, knowledge: p.knowledge.filter((kn) => kn.id !== knowledgeId) }
          : p
      ),
    })),

  publishProcessVersion: (processId, summary, author) =>
    set((s) => ({
      processes: s.processes.map((p) => {
        if (p.id !== processId) return p;
        const nextVersion = p.version + 1;
        const snap: ProcessVersion = {
          version: nextVersion,
          ts: new Date().toISOString(),
          author: author || "—",
          summary,
          counts: {
            goals: p.goals.length,
            kpis: p.kpis.length,
            policies: p.policies.length,
            knowledge: p.knowledge.length,
            workers: p.workers.length,
          },
        };
        return { ...p, version: nextVersion, versions: [...p.versions, snap] };
      }),
      notifications: [
        ...s.notifications,
        {
          id: newId("ntf"),
          tone: "info",
          title: `Process version published`,
          detail: summary,
          createdAt: new Date().toISOString(),
        },
      ],
    })),

  rollbackProcess: (processId, version) =>
    set((s) => ({
      processes: s.processes.map((p) =>
        p.id === processId ? { ...p, version } : p
      ),
      notifications: [
        ...s.notifications,
        {
          id: newId("ntf"),
          tone: "warn",
          title: `Rolled back to v${version}`,
          createdAt: new Date().toISOString(),
        },
      ],
    })),

  addWorker: (processId, w) =>
    set((s) => ({
      processes: s.processes.map((p) =>
        p.id === processId ? { ...p, workers: [...p.workers, w] } : p
      ),
    })),

  updateWorker: (processId, w) =>
    set((s) => ({
      processes: s.processes.map((p) =>
        p.id === processId
          ? {
              ...p,
              workers: p.workers.map((ex) => (ex.id === w.id ? w : ex)),
            }
          : p
      ),
    })),

  removeWorker: (processId, workerId) =>
    set((s) => ({
      processes: s.processes.map((p) =>
        p.id === processId
          ? { ...p, workers: p.workers.filter((w) => w.id !== workerId) }
          : p
      ),
    })),

  toggleWorkerConnection: (processId, workerId, kind, entityId) =>
    set((s) => ({
      processes: s.processes.map((p) => {
        if (p.id !== processId) return p;
        return {
          ...p,
          workers: p.workers.map((w) => {
            if (w.id !== workerId) return w;
            const fieldMap: Record<ConnectionKind, keyof Worker> = {
              goal: "connectedGoalIds",
              policy: "connectedPolicyIds",
              knowledge: "connectedKnowledgeIds",
              kpi: "connectedKpiIds",
            };
            const field = fieldMap[kind];
            const arr = (w[field] as string[]) ?? [];
            const has = arr.includes(entityId);
            const next = has
              ? arr.filter((x) => x !== entityId)
              : [...arr, entityId];
            return { ...w, [field]: next };
          }),
        };
      }),
    })),

  createCase: ({ processId, title, description }) => {
    const id = newId("case");
    const now = new Date().toISOString();
    const newCase: Case = {
      id,
      processId,
      title,
      description,
      status: "open",
      riskLevel: "medium",
      confidence: 0.4,
      confidenceTrend: [{ ts: now, value: 0.4 }],
      createdAt: now,
      updatedAt: now,
      adaptiveFields: [
        {
          id: "fld-driver-status",
          label: "Driver status",
          type: "radio",
          options: ["Reachable", "Unreachable", "Unknown"],
          value: null,
          required: true,
        },
        {
          id: "fld-deadline",
          label: "Delivery deadline",
          type: "date",
          value: null,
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
      ],
      contract: {
        goal: title,
        constraints: [],
        scope: "Derived from process and inputs.",
        state: "Case opened. Awaiting input.",
        authority: [],
        successCriteria: [],
      },
      tasks: [],
      pendingActions: [],
      suggestions: [],
      activity: [
        {
          id: newId("ac"),
          ts: now,
          actor: "intelligence",
          kind: "info",
          message: "Case opened. Loading process context...",
        },
      ],
    };
    set((s) => ({ cases: [newCase, ...s.cases] }));
    return id;
  },

  updateField: (caseId, fieldId, value) => {
    set((s) => ({
      cases: s.cases.map((c) => {
        if (c.id !== caseId) return c;
        const adaptiveFields = c.adaptiveFields.map((f) =>
          f.id === fieldId ? { ...f, value } : f
        );
        let updated: Case = {
          ...c,
          adaptiveFields,
          updatedAt: new Date().toISOString(),
        };
        const process = get().processes.find((p) => p.id === c.processId);
        if (process) {
          if (!c.contractEditedByHuman) {
            updated.contract = deriveContract(process, updated);
          }
          updated.pendingActions = deriveActions(updated, process);
        }
        updated.confidence = caseConfidence(updated);
        updated = recordConfidence(updated);
        updated.activity = [
          ...c.activity,
          {
            id: newId("ac"),
            ts: new Date().toISOString(),
            actor: "human",
            kind: "info",
            message: `Updated "${
              c.adaptiveFields.find((f) => f.id === fieldId)?.label ?? fieldId
            }" → ${String(value)}`,
          },
        ];
        return updated;
      }),
    }));
  },

  resolveAction: (caseId, actionId) =>
    set((s) => ({
      cases: s.cases.map((c) =>
        c.id === caseId
          ? {
              ...c,
              pendingActions: c.pendingActions.map((a) =>
                a.id === actionId ? { ...a, resolved: true } : a
              ),
              activity: [
                ...c.activity,
                {
                  id: newId("ac"),
                  ts: new Date().toISOString(),
                  actor: "human",
                  kind: "decision",
                  message: `Resolved pending action: ${
                    c.pendingActions.find((a) => a.id === actionId)?.title
                  }`,
                },
              ],
            }
          : c
      ),
    })),

  approveTask: (caseId, taskId) =>
    set((s) => ({
      cases: s.cases.map((c) =>
        c.id === caseId
          ? {
              ...c,
              tasks: c.tasks.map((t) =>
                t.id === taskId
                  ? {
                      ...t,
                      status: "completed",
                      confidence: 1,
                      uncertainty: "low",
                      approvers: t.approvers?.map((a) => ({
                        ...a,
                        status: "approved",
                        ts: new Date().toISOString(),
                      })),
                    }
                  : t
              ),
              activity: [
                ...c.activity,
                {
                  id: newId("ac"),
                  ts: new Date().toISOString(),
                  actor: "human",
                  kind: "decision",
                  message: `Approved (all levels): ${
                    c.tasks.find((t) => t.id === taskId)?.name
                  }`,
                  taskId,
                },
              ],
            }
          : c
      ),
    })),

  approveAtLevel: (caseId, taskId, approverId) =>
    set((s) => ({
      cases: s.cases.map((c) => {
        if (c.id !== caseId) return c;
        const tasks = c.tasks.map((t) => {
          if (t.id !== taskId || !t.approvers) return t;
          const approvers = t.approvers.map((a) =>
            a.id === approverId
              ? { ...a, status: "approved" as const, ts: new Date().toISOString() }
              : a
          );
          const allApproved = approvers.every((a) => a.status === "approved");
          return {
            ...t,
            approvers,
            status: allApproved ? ("completed" as const) : t.status,
            confidence: allApproved ? 1 : t.confidence,
            uncertainty: allApproved ? ("low" as const) : t.uncertainty,
          };
        });
        const task = tasks.find((t) => t.id === taskId);
        const approver = task?.approvers?.find((a) => a.id === approverId);
        return {
          ...c,
          tasks,
          activity: [
            ...c.activity,
            {
              id: newId("ac"),
              ts: new Date().toISOString(),
              actor: "human",
              kind: "decision",
              message: `${approver?.role ?? "Approver"} ${
                approver?.name ?? ""
              } approved: ${task?.name ?? ""}`.trim(),
              taskId,
            },
          ],
        };
      }),
    })),

  overrideTask: (caseId, taskId, status) =>
    set((s) => ({
      cases: s.cases.map((c) =>
        c.id === caseId
          ? {
              ...c,
              tasks: c.tasks.map((t) =>
                t.id === taskId ? { ...t, status } : t
              ),
              activity: [
                ...c.activity,
                {
                  id: newId("ac"),
                  ts: new Date().toISOString(),
                  actor: "human",
                  kind: "override",
                  message: `Override → ${status}: ${
                    c.tasks.find((t) => t.id === taskId)?.name
                  }`,
                  taskId,
                },
              ],
            }
          : c
      ),
    })),

  appendActivity: (caseId, entry) =>
    set((s) => ({
      cases: s.cases.map((c) =>
        c.id === caseId ? { ...c, activity: [...c.activity, entry] } : c
      ),
    })),

  setContract: (caseId, contract) =>
    set((s) => ({
      cases: s.cases.map((c) =>
        c.id === caseId
          ? {
              ...c,
              contract,
              contractEditedByHuman: true,
              activity: [
                ...c.activity,
                {
                  id: newId("ac"),
                  ts: new Date().toISOString(),
                  actor: "human",
                  kind: "override",
                  message:
                    "Execution contract edited by human — auto-regeneration paused.",
                },
              ],
            }
          : c
      ),
    })),

  resetContract: (caseId) =>
    set((s) => ({
      cases: s.cases.map((c) => {
        if (c.id !== caseId) return c;
        const process = s.processes.find((p) => p.id === c.processId);
        if (!process) return c;
        return {
          ...c,
          contract: deriveContract(process, c),
          contractEditedByHuman: false,
          activity: [
            ...c.activity,
            {
              id: newId("ac"),
              ts: new Date().toISOString(),
              actor: "intelligence",
              kind: "info",
              message:
                "Contract auto-regeneration resumed. Re-derived from current inputs.",
            },
          ],
        };
      }),
    })),

  escalateCase: (caseId) =>
    set((s) => ({
      cases: s.cases.map((c) =>
        c.id === caseId
          ? {
              ...c,
              status: "escalated",
              activity: [
                ...c.activity,
                {
                  id: newId("ac"),
                  ts: new Date().toISOString(),
                  actor: "human",
                  kind: "decision",
                  message: "Case escalated.",
                },
              ],
            }
          : c
      ),
      notifications: [
        {
          id: newId("ntf"),
          tone: "warn",
          title: `Case escalated: ${
            s.cases.find((c) => c.id === caseId)?.title ?? caseId
          }`,
          createdAt: new Date().toISOString(),
          caseId,
        },
        ...s.notifications,
      ],
    })),

  resolveCase: (caseId) =>
    set((s) => ({
      cases: s.cases.map((c) =>
        c.id === caseId
          ? {
              ...c,
              status: "resolved",
              activity: [
                ...c.activity,
                {
                  id: newId("ac"),
                  ts: new Date().toISOString(),
                  actor: "human",
                  kind: "decision",
                  message: "Case resolved.",
                },
              ],
            }
          : c
      ),
    })),

  dismissNotification: (id) =>
    set((s) => ({
      notifications: s.notifications.map((n) =>
        n.id === id ? { ...n, dismissed: true } : n
      ),
    })),

  updatePackPolicy: (packId, policyId, patch) =>
    set((s) => ({
      policyPacks: s.policyPacks.map((p) =>
        p.id !== packId
          ? p
          : {
              ...p,
              policies: (p.policies ?? []).map((po) =>
                po.id === policyId ? { ...po, ...patch } : po
              ),
            }
      ),
    })),

  togglePackPolicyAssignment: (policyId, kind, entityId) =>
    set((s) => {
      const cur = s.packAssignments[policyId] ?? {
        processIds: [],
        goalIds: [],
        workerIds: [],
      };
      const fieldMap = {
        process: "processIds",
        goal: "goalIds",
        worker: "workerIds",
      } as const;
      const field = fieldMap[kind];
      const arr = cur[field];
      const has = arr.includes(entityId);
      const next = has
        ? arr.filter((id) => id !== entityId)
        : [...arr, entityId];
      return {
        packAssignments: {
          ...s.packAssignments,
          [policyId]: { ...cur, [field]: next },
        },
      };
    }),

  attachPackToProcess: (packId, processId) =>
    set((s) => {
      const pack = s.policyPacks.find((p) => p.id === packId);
      if (!pack) return s;
      const updated = s.policyPacks.map((p) =>
        p.id === packId
          ? {
              ...p,
              attachedToProcessIds: p.attachedToProcessIds.includes(processId)
                ? p.attachedToProcessIds
                : [...p.attachedToProcessIds, processId],
            }
          : p
      );
      // Cascade: every policy in the pack also gets process assignment
      const nextAssignments = { ...s.packAssignments };
      for (const po of pack.policies ?? []) {
        const cur = nextAssignments[po.id] ?? {
          processIds: [],
          goalIds: [],
          workerIds: [],
        };
        if (!cur.processIds.includes(processId)) {
          nextAssignments[po.id] = {
            ...cur,
            processIds: [...cur.processIds, processId],
          };
        }
      }
      return { policyPacks: updated, packAssignments: nextAssignments };
    }),

  detachPackFromProcess: (packId, processId) =>
    set((s) => {
      const pack = s.policyPacks.find((p) => p.id === packId);
      if (!pack) return s;
      const updated = s.policyPacks.map((p) =>
        p.id === packId
          ? {
              ...p,
              attachedToProcessIds: p.attachedToProcessIds.filter(
                (id) => id !== processId
              ),
            }
          : p
      );
      const nextAssignments = { ...s.packAssignments };
      for (const po of pack.policies ?? []) {
        const cur = nextAssignments[po.id];
        if (cur) {
          nextAssignments[po.id] = {
            ...cur,
            processIds: cur.processIds.filter((id) => id !== processId),
          };
        }
      }
      return { policyPacks: updated, packAssignments: nextAssignments };
    }),

  advanceStage: (caseId, taskId) =>
    set((s) => ({
      cases: s.cases.map((c) =>
        c.id === caseId
          ? { ...c, tasks: c.tasks.map((t) => (t.id === taskId ? advanceTaskPipeline(t) : t)) }
          : c
      ),
    })),

  approveStageGate: (caseId, taskId, stage, who) =>
    set((s) => ({
      cases: s.cases.map((c) => {
        if (c.id !== caseId) return c;
        return {
          ...c,
          tasks: c.tasks.map((t) =>
            t.id === taskId
              ? releaseGate(t, stage, who)
              : t
          ),
          activity: [
            ...c.activity,
            {
              id: newId("ac"),
              ts: new Date().toISOString(),
              actor: "human",
              kind: "decision",
              message: `${who} approved stage "${stage}" on task "${
                c.tasks.find((t) => t.id === taskId)?.name ?? taskId
              }"`,
              taskId,
            },
          ],
        };
      }),
    })),

  retryStage: (caseId, taskId, stage) =>
    set((s) => ({
      cases: s.cases.map((c) =>
        c.id === caseId
          ? {
              ...c,
              tasks: c.tasks.map((t) =>
                t.id === taskId ? retryStageOnTask(t, stage) : t
              ),
            }
          : c
      ),
    })),

  skipStage: (caseId, taskId, stage, who) =>
    set((s) => ({
      cases: s.cases.map((c) => {
        if (c.id !== caseId) return c;
        return {
          ...c,
          tasks: c.tasks.map((t) =>
            t.id === taskId ? skipPipelineStage(t, stage, who) : t
          ),
          activity: [
            ...c.activity,
            {
              id: newId("ac"),
              ts: new Date().toISOString(),
              actor: "human",
              kind: "override",
              message: `${who} skipped stage "${stage}" on task "${
                c.tasks.find((t) => t.id === taskId)?.name ?? taskId
              }"`,
              taskId,
            },
          ],
        };
      }),
    })),

  refineStage: (caseId, taskId, stage, note, author) =>
    set((s) => ({
      cases: s.cases.map((c) => {
        if (c.id !== caseId) return c;
        return {
          ...c,
          tasks: c.tasks.map((t) =>
            t.id === taskId
              ? appendRefinement(t, stage, note, author)
              : t
          ),
          activity: [
            ...c.activity,
            {
              id: newId("ac"),
              ts: new Date().toISOString(),
              actor: "human",
              kind: "decision",
              message: `${author} refined "${stage}" on "${
                c.tasks.find((t) => t.id === taskId)?.name ?? taskId
              }": ${note}`,
              taskId,
            },
          ],
        };
      }),
    })),

  setStageInputs: (caseId, taskId, stage, inputs) =>
    set((s) => ({
      cases: s.cases.map((c) =>
        c.id === caseId
          ? {
              ...c,
              tasks: c.tasks.map((t) =>
                t.id === taskId ? setStageInputsOnTask(t, stage, inputs) : t
              ),
            }
          : c
      ),
    })),

  tick: (caseId) =>
    set((s) => ({
      cases: s.cases.map((c) => {
        if (c.id !== caseId) return c;
        const tasks = stepTasks(c.tasks);
        let updated: Case = { ...c, tasks };
        updated.confidence = caseConfidence(updated);
        updated = recordConfidence(updated);
        return updated;
      }),
    })),
}));

export const usePendingActionCount = (caseId: string) =>
  useStore((s) =>
    s.cases.find((c) => c.id === caseId)?.pendingActions.filter((a) => !a.resolved).length ?? 0
  );

// =============================================================
// Pipeline mutation helpers
// =============================================================

function logKV(level: PipelineLog["level"], message: string): PipelineLog {
  return {
    id: `lg-${Math.random().toString(36).slice(2, 8)}`,
    ts: new Date().toISOString(),
    level,
    message,
  };
}

function advanceTaskPipeline(t: Task): Task {
  if (!t.pipeline) return t;
  const stages = t.pipeline.stages.slice();
  const runningIdx = stages.findIndex((s) => s.status === "running");
  if (runningIdx >= 0) {
    // Complete the running stage and start the next.
    const ts = new Date().toISOString();
    stages[runningIdx] = {
      ...stages[runningIdx],
      status: "success",
      finishedAt: ts,
      logs: [...stages[runningIdx].logs, logKV("info", "Stage advanced manually.")],
    };
    const nextIdx = runningIdx + 1;
    if (nextIdx < stages.length) {
      const next = stages[nextIdx];
      stages[nextIdx] = {
        ...next,
        status: next.humanGate ? "manual-hold" : "running",
        startedAt: ts,
        logs: [...next.logs, logKV("info", `Started stage ${next.label}.`)],
      };
    }
  } else {
    // No running stage — start the first pending one.
    const pendingIdx = stages.findIndex((s) => s.status === "pending");
    if (pendingIdx >= 0) {
      const ts = new Date().toISOString();
      const next = stages[pendingIdx];
      stages[pendingIdx] = {
        ...next,
        status: next.humanGate ? "manual-hold" : "running",
        startedAt: ts,
        logs: [...next.logs, logKV("info", `Started stage ${next.label}.`)],
      };
    }
  }
  return updatePipeline(t, (p) => ({ ...p, stages }));
}

function releaseGate(t: Task, stage: PipelineStageId, who: string): Task {
  if (!t.pipeline) return t;
  const stages = t.pipeline.stages.map((s) => {
    if (s.id !== stage) return s;
    const ts = new Date().toISOString();
    return {
      ...s,
      status: "success" as PipelineStageStatus,
      finishedAt: ts,
      humanGate: false,
      logs: [
        ...s.logs,
        logKV("human", `${who} approved this stage.`),
      ],
    };
  });
  // start the next stage if any
  const idx = stages.findIndex((s) => s.id === stage);
  if (idx >= 0 && idx + 1 < stages.length) {
    const next = stages[idx + 1];
    if (next.status === "pending") {
      stages[idx + 1] = {
        ...next,
        status: next.humanGate ? "manual-hold" : "running",
        startedAt: new Date().toISOString(),
        logs: [...next.logs, logKV("info", `Started stage ${next.label}.`)],
      };
    }
  }
  return updatePipeline(t, (p) => ({ ...p, stages }));
}

function retryStageOnTask(t: Task, stage: PipelineStageId): Task {
  if (!t.pipeline) return t;
  const stages = t.pipeline.stages.map((s) =>
    s.id === stage
      ? {
          ...s,
          status: "running" as PipelineStageStatus,
          startedAt: new Date().toISOString(),
          finishedAt: undefined,
          logs: [...s.logs, logKV("info", "Stage retried.")],
        }
      : s
  );
  return updatePipeline(t, (p) => ({ ...p, stages }));
}

function skipPipelineStage(t: Task, stage: PipelineStageId, who: string): Task {
  if (!t.pipeline) return t;
  const stages = t.pipeline.stages.map((s) =>
    s.id === stage
      ? {
          ...s,
          status: "skipped" as PipelineStageStatus,
          finishedAt: new Date().toISOString(),
          logs: [
            ...s.logs,
            logKV("human", `${who} skipped this stage.`),
          ],
        }
      : s
  );
  // start the next stage if any
  const idx = stages.findIndex((s) => s.id === stage);
  if (idx >= 0 && idx + 1 < stages.length && stages[idx + 1].status === "pending") {
    const next = stages[idx + 1];
    stages[idx + 1] = {
      ...next,
      status: next.humanGate ? "manual-hold" : "running",
      startedAt: new Date().toISOString(),
      logs: [...next.logs, logKV("info", `Started stage ${next.label}.`)],
    };
  }
  return updatePipeline(t, (p) => ({ ...p, stages }));
}

function appendRefinement(
  t: Task,
  stage: PipelineStageId | "all",
  note: string,
  author: string
): Task {
  if (!t.pipeline) return t;
  const refinement: PipelineRefinement = {
    id: `rf-${Math.random().toString(36).slice(2, 8)}`,
    ts: new Date().toISOString(),
    author,
    stage,
    note,
  };
  return updatePipeline(t, (p) => ({
    ...p,
    pipelineVersion: p.pipelineVersion + 1,
    refinements: [refinement, ...p.refinements],
  }));
}

function setStageInputsOnTask(
  t: Task,
  stage: PipelineStageId,
  inputs: { key: string; value: string }[]
): Task {
  if (!t.pipeline) return t;
  const stages = t.pipeline.stages.map((s) =>
    s.id === stage
      ? {
          ...s,
          inputs,
          logs: [...s.logs, logKV("human", "Inputs edited by human.")],
        }
      : s
  );
  return updatePipeline(t, (p) => ({ ...p, stages }));
}

function updatePipeline(t: Task, fn: (p: PipelineRun) => PipelineRun): Task {
  if (!t.pipeline) return t;
  return { ...t, pipeline: fn(t.pipeline) };
}
