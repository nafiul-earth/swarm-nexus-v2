# Decision Mesh — Intelligence Layer

A goal-driven, contract-based decision system that coordinates execution across systems and humans dynamically.

This is **not** a workflow engine. It is **not** an agent system. It is **not** a chatbot.

It is a runtime that:

- separates **design-time** (a `Process` defines goals, KPIs, policies, knowledge) from **runtime** (a `Case` starts minimal and builds an `ExecutionContract` progressively),
- generates a **decision mesh** of tasks dynamically — tasks, not steps,
- runs a **single intelligence layer** that suggests, scores confidence, detects missing info, and routes decisions to humans when policy or uncertainty demands it.

## Quick start

```bash
cd decision-mesh-app
npm install
npm run dev
```

Open <http://localhost:3000>.

## What's in here

```
decision-mesh-app/
├── app/
│   ├── page.tsx                  # Dashboard
│   ├── processes/                # Process list + builder
│   ├── cases/                    # Case list, new, detail (3-panel)
│   └── executive/page.tsx        # Executive view
├── components/
│   ├── ProcessBuilder.tsx        # Goals · KPIs · Policies · Knowledge
│   ├── AdaptiveForm.tsx          # Progressive disclosure
│   ├── ContractPanel.tsx         # Live execution contract
│   ├── TaskMesh.tsx              # Decision mesh (tasks, parallel, simulated)
│   ├── ActionPanel.tsx           # Pending human actions
│   ├── IntelligencePanel.tsx     # Single intelligence layer
│   ├── ActivityLog.tsx           # Audit trail
│   ├── Sidebar.tsx
│   ├── PageHeader.tsx
│   ├── ConfidenceMeter.tsx
│   └── Pill.tsx
├── lib/
│   ├── types.ts                  # Process, Case, Task, ExecutionContract...
│   ├── mockData.ts               # Supply Chain Operations + Missing Shipment €140M
│   ├── intelligenceEngine.ts     # The single intelligence layer
│   ├── store.ts                  # Zustand state (no backend)
│   └── format.ts
└── tailwind.config.ts
```

## How it demonstrates the model

1. **Process Builder** (`/processes/proc-supply-chain-ops`) lets you add and remove goals, KPIs, policies, and knowledge rules. There is no flowchart, no step graph — just modular blocks of intent.
2. **Case Detail** (`/cases/case-missing-shipment-140m`) is the centrepiece:
   - **Left panel** — situation, an adaptive form with progressive disclosure (the "cargo temperature" and "preferred reroute hub" fields only unlock once you decide on partial delivery), and a live execution contract that regenerates as you edit inputs.
   - **Centre panel** — the decision mesh: 11 tasks with status, type (system / human / approval / external), priority, confidence and uncertainty. Hit **Run sim** to watch tasks transition pending → running → completed in parallel.
   - **Right panel** — pending human actions (3 approvals seeded) and the single intelligence layer surfacing next-task suggestions, missing-info prompts, policy checks, and confidence warnings.
   - **Bottom panel** — audit trail showing system, intelligence, and human events.
3. **Executive view** (`/executive`) rolls up SLA risk, financial exposure, open decisions, and average confidence.

## Hard constraints respected

- No agent terminology anywhere in the UI.
- No workflow engine — `dependsOn` is a parallel-graph hint, not a step machine.
- All policy gates surface as human actions, never as automatic state transitions.
- The intelligence layer is **one** layer, not a swarm.

## Next steps (not implemented in this prototype)

- Persistence (currently in-memory Zustand)
- Real auth and per-tenant processes
- Replace the simulated `stepTasks` with a real action runtime
- Multi-process executive aggregations
