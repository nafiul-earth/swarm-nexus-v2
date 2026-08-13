# SwarmNexus v2

SwarmNexus is a **goal-driven decision mesh** — not a workflow engine, not an agent swarm, and not a chatbot.

A lost shipment, a fraud claim, a ransomware outbreak: those are not step lists. They need a **process** (goals, KPIs, policies, knowledge) and a **case** that starts thin and grows an execution contract as evidence arrives. Tasks are generated as a mesh. One intelligence layer scores confidence, flags missing information, and routes a human in when policy or uncertainty demands it.

This repository is the **v2 demo client** for that model. There is no backend on GitHub Pages. Screens are driven by mock scenarios in `lib/mockData.ts` so you can walk the method without standing up a runtime.

**Design-time → Runtime → Mesh → Compound**

| Stage | What happens |
| --- | --- |
| **Process** | A human defines goals, KPIs, policies, and knowledge. No flowchart. |
| **Case** | An incident starts with whatever is known. The execution contract fills in as inputs arrive. |
| **Mesh** | Tasks fan out in parallel (system, human, approval, external) — dependencies are hints, not a step machine. |
| **Intelligence** | One layer suggests next work, scores confidence, and escalates when policy or uncertainty requires a person. |
| **Evidence** | Every action is hashed into a replayable trail. What was learned can attach to the next case. |

## What you can see in the demo

Four processes drive the walkthrough (Apex Industries):

1. **Supply chain operations** — missing high-value shipment  
2. **Cyber incident response** — ransomware in finance  
3. **Insurance claims** — suspected collision fraud  
4. **Patent review** — disclosure of a quantum optimisation method  

| Screen | Purpose |
| --- | --- |
| Today | Inbox of open work and signals |
| Dashboard | Open cases, exposure, pending human actions |
| Architecture | Three-layer runtime: business systems, cognitive substrate, physical execution |
| Partner onboarding | Translation cortex — days, not weeks, to map a partner |
| Policy packs | Sector packs (FDA, AS9100, IATF, GS1, EU AI Act) attachable to a process |
| Physical layer | AMRs, docks, IoT — same runtime as the business systems above |
| Processes | Goal / KPI / policy / knowledge builder and studio |
| Cases | Adaptive form, live contract, decision mesh, intelligence panel |
| Plan mode | Scored plan alternatives against KPI weights |
| Knowledge | Captured rules and compounding context |
| Replay & audit | Step a closed case; optional regulator-format translation |
| Trust spine | Signed hash chain of decisions |
| Executive | SLA risk, financial exposure, open decisions, confidence |

## What this repo is not

- Not a workflow engine — `dependsOn` is a parallel-graph hint
- Not an agent runtime or swarm
- Not auth, tenancy, or live connectors
- Not production data — the demo is illustrative

Those belong beside this UI. This app is the coordination surface.

## Run the app

```bash
npm install
npm run dev
```

Opens at [http://localhost:3000](http://localhost:3000). Node.js 20+ recommended.

## GitHub Pages

The **app** is what gets published (a static Next.js export), same pattern as a `gh-pages` deploy: a local script **or** the GitHub Action.

```bash
npm run deploy        # builds the app and pushes the gh-pages branch
```

The Action (`.github/workflows/deploy.yml`) runs `npm run deploy` on every push to `main`.

Live: [https://nafiul-earth.github.io/swarm-nexus-v2/](https://nafiul-earth.github.io/swarm-nexus-v2/)
