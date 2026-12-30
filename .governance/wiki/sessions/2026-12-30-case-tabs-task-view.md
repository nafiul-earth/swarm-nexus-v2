# Session — case tabs and task view

The case detail page stacked lifecycle, situation, mesh, actions, and the audit trail on one screen. Task pipelines expanded inside the mesh.

## What changed

- Case sections are tabs. Each tab shows one section.
- Clicking a mesh task opens Task view instead of expanding the pipeline in place.
- Sidebar gained **Task view**, same pattern as Plan mode and Physical layer.
- `/tasks` lists cases. `/tasks/[id]` shows the task list and the selected pipeline.

## Why

The stacked case page was hard to scan. The pipeline needs a full page, like the physical execution page.

## Verification

- Browser: missing-shipment and ransomware cases, all eight tabs, mesh task click, pipeline stage switch, human gate on the Duisburg reroute.
- `npx tsc --noEmit` and `npm run build` succeeded. Static export includes `/tasks` and `/tasks/[id]`.
- After that production build, the still-running `next dev` served 404s for CSS/JS. Cleared `.next` and restarted `next dev`; styles returned. Do not run `next build` against a live `next dev` `.next` directory.
