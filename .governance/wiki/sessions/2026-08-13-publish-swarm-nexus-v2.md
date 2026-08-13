# Session — publish SwarmNexus v2

Published `decision-mesh-app` to https://github.com/nafiul-earth/swarm-nexus-v2 as the SwarmNexus v2 demo.

## Why

Same path as SwarmNexus v1 (`goalnexus-app` → `swarm-nexus`): public GitHub + GitHub Pages for the **app**, not a docs site. IBM GitHub is not used for issues, projects, or Pages.

## What changed

- User-facing watsonx / Watson / IBM strings removed (architecture, sidebar, titles, trust spine, partners).
- README rewritten as a product overview (process → case → mesh → intelligence → evidence).
- Static export + `gh-pages` deploy script and Action.
- Local git identity `nafiul-earth`; remote `git@github.com-nafiul:nafiul-earth/swarm-nexus-v2.git`.

## Not published

- `server/` (local `node_modules` only in this checkout; not part of Pages).
