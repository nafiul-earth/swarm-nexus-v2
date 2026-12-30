# Progress

## 2026-12-30 — Restore local styles after a production build

- A production `next build` overwrote `.next` while `next dev` was still running, so CSS and JS returned 404 and the UI rendered unstyled.
- Cleared `.next` and restarted the dev server. Dashboard, case tabs, and Task view load with styles again.

---

## 2026-12-30 — Case tabs and task view

- Case detail sections are tabs, one section per tab.
- Task pipelines moved to `/tasks` and `/tasks/[id]`, with a Task view sidebar item.
- Mesh rows open Task view instead of expanding the pipeline inline.

---

## 2026-08-19 — Editorial README (diagram-design template)

- Rewrote `README.md` in the diagram-design gallery layout (hero PNGs + 3-up table).
- Added self-contained diagrams: `docs/diagrams/{architecture,loop,layers}.html`.
- Rasterized SVGs with Playwright (`scripts/export-diagrams.py`) → `docs/screenshots/*.png`.

---

## 2026-08-13 — Publish SwarmNexus v2 to GitHub Pages

- Stripped watsonx / Watson / IBM from UI copy and comments.
- Rewrote `README.md` as a SwarmNexus v2 product overview.
- Added Next.js `output: 'export'` with `basePath=/swarm-nexus-v2` for production builds.
- Added `scripts/deploy.sh` and `.github/workflows/deploy.yml` (same pattern as swarm-nexus).
- Pointed public `origin` at `nafiul-earth/swarm-nexus-v2`. IBM remote kept as `ibm`.

### Remaining (human)

Repo **Settings → Pages → Deploy from a branch → `gh-pages` / (root)** after the first deploy, if the site 404s.
