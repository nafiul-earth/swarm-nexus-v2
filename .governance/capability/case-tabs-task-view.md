# Case tabs and task view

The case page shows one section at a time. Task pipelines live on a separate Task view page.

| Item | Value |
| --- | --- |
| Case page | `/cases/[id]` with tabs: Lifecycle, Situation, Adaptive form, Contract, Decision mesh, Actions, Intelligence, Activity |
| Task view index | `/tasks` |
| Task view detail | `/tasks/[id]?task=<taskId>` |
| Sidebar | Task view, next to Cases |
| Pipeline | Opens on Task view. Mesh rows no longer expand inline. |

Static export pre-renders `/tasks/[id]` from `CASE_IDS` in `lib/staticIds.ts`. The selected task is a query parameter so GitHub Pages does not need a path per task.
