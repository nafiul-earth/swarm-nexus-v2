# SwarmNexus v2

**A goal-driven decision mesh. Not a workflow engine.**

![Design-time to compound](docs/screenshots/architecture.png)

![The compounding loop](docs/screenshots/loop.png)

_Every case writes back. The dashed lines are the compounding record — knowledge, evidence, and the next contract._

A lost shipment, a fraud claim, a ransomware outbreak: those are not step lists. They need a **process** (goals, KPIs, policies, knowledge) and a **case** that starts thin and grows an execution contract as evidence arrives. Tasks fan out as a mesh. One intelligence layer scores confidence, flags missing information, and routes a human in when policy or uncertainty demands it.

This repository is the **v2 demo client**. There is no backend on GitHub Pages. Screens are driven by mock scenarios in `lib/mockData.ts` so you can walk the method without standing up a runtime.

No workflow engine. No agent swarm. No chatbot.

---

## Why I built it

Every high-stakes incident I kept mapping ended up in the same trap: a workflow engine if the path was known, an agent swarm if it wasn't. Neither is how the work actually runs.

A missing $140M shipment, ransomware in finance, a suspected fraud claim — the goals and policies exist before the case does. The case starts incomplete. Work fans out in parallel. A person is pulled in only when the score or the rule requires it. What was learned should attach to the next case, not live in a closed ticket.

So this is a **decision mesh**, not a step machine. The demo is the coordination surface: process → case → mesh → intelligence → evidence.

> _The highest-quality move is usually deletion._ The process is not a flowchart. The mesh is not a step machine. Accent is reserved for the 1–2 things the reader should look at first.

![The method, stacked](docs/screenshots/layers.png)

---

## What it makes

A static Next.js demo of the coordination surface — inbox, mesh, architecture, evidence. Screenshots from the running app.

**Today** — what needs a person now

![Today](docs/screenshots/app/today.png)

**Dashboard** — open cases, exposure, pending actions

![Dashboard](docs/screenshots/app/dashboard.png)

**Architecture** — business systems, cognitive runtime, physical execution

![Architecture](docs/screenshots/app/architecture.png)

**Decision mesh** — €140M missing shipment, parallel tasks, human gate

![Decision mesh](docs/screenshots/app/case-mesh.png)

**Cases** — thin start, live contract

![Cases](docs/screenshots/app/cases.png)

**Processes** — goals, KPIs, policies, knowledge

![Processes](docs/screenshots/app/processes.png)

**Partner onboarding** — translation cortex, days not weeks

![Partner onboarding](docs/screenshots/app/partners.png)

**Policy packs** — FDA, AS9100, IATF, GS1, EU AI Act

![Policy packs](docs/screenshots/app/policy-packs.png)

**Physical layer** — AMRs, docks, IoT

![Physical layer](docs/screenshots/app/physical.png)

**Trust spine** — signed hash chain

![Trust spine](docs/screenshots/app/trust-spine.png)

**Executive** — SLA risk, exposure, confidence

![Executive](docs/screenshots/app/executive.png)

**Knowledge** — what compounds to the next case

![Knowledge](docs/screenshots/app/knowledge.png)

**Live demo:** [nafiul-earth.github.io/swarm-nexus-v2](https://nafiul-earth.github.io/swarm-nexus-v2/)

The method, in five stages:

| Stage | What happens |
| --- | --- |
| **Process** | A human defines goals, KPIs, policies, and knowledge. No flowchart. |
| **Case** | An incident starts with whatever is known. The execution contract fills in as inputs arrive. |
| **Mesh** | Tasks fan out in parallel (system, human, approval, external) — dependencies are hints, not a step machine. |
| **Intelligence** | One layer suggests next work, scores confidence, and escalates when policy or uncertainty requires a person. |
| **Evidence** | Every action is hashed into a replayable trail. What was learned can attach to the next case. |

Four processes drive the walkthrough (Apex Industries):

1. **Supply chain operations** — missing high-value shipment
2. **Cyber incident response** — ransomware in finance
3. **Insurance claims** — suspected collision fraud
4. **Patent review** — disclosure of a quantum optimisation method

---

## What this repo is not

- Not a workflow engine — `dependsOn` is a parallel-graph hint
- Not an agent runtime or swarm
- Not auth, tenancy, or live connectors
- Not production data — the demo is illustrative

Those belong beside this UI. This app is the coordination surface.

---

## Run the app

```bash
npm install
npm run dev
```

Opens at [http://localhost:3000](http://localhost:3000). Node.js 20+ recommended.

---

## GitHub Pages

The **app** is what gets published (a static Next.js export), same pattern as a `gh-pages` deploy: a local script **or** the GitHub Action.

```bash
npm run deploy        # builds the app and pushes the gh-pages branch
```

The Action (`.github/workflows/deploy.yml`) runs `npm run deploy` on every push to `main`.

Live: [https://nafiul-earth.github.io/swarm-nexus-v2/](https://nafiul-earth.github.io/swarm-nexus-v2/)
