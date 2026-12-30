# GitHub Pages — SwarmNexus v2 app

The Next.js demo is statically exported and published to `gh-pages`.

| Item | Value |
| --- | --- |
| Source | `app/`, `components/`, `lib/` |
| Config | `next.config.js` (`output: 'export'`, `basePath: /swarm-nexus-v2` in production) |
| Dev | `npm run dev` → `http://localhost:3000` (no basePath) |
| Build | `npm run build` → `out/` |
| Deploy | `npm run deploy` → `scripts/deploy.sh` |
| Workflow | `.github/workflows/deploy.yml` |
| Branch | `gh-pages` |
| URL | https://nafiul-earth.github.io/swarm-nexus-v2/ |

Dynamic routes (`/cases/[id]`, `/processes/[id]`, `/plan/[id]`, `/replay/[id]`, `/policy-packs/[id]`, `/tasks/[id]`) are pre-rendered from `lib/staticIds.ts`.
