# Progress

## 2026-08-13 — Publish SwarmNexus v2 to GitHub Pages

- Stripped watsonx / Watson / IBM from UI copy and comments.
- Rewrote `README.md` as a SwarmNexus v2 product overview.
- Added Next.js `output: 'export'` with `basePath=/swarm-nexus-v2` for production builds.
- Added `scripts/deploy.sh` and `.github/workflows/deploy.yml` (same pattern as swarm-nexus).
- Pointed public `origin` at `nafiul-earth/swarm-nexus-v2`. IBM remote kept as `ibm`.

### Remaining (human)

Repo **Settings → Pages → Deploy from a branch → `gh-pages` / (root)** after the first deploy, if the site 404s.
