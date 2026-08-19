# Session — editorial README

Rebuilt the SwarmNexus v2 README to match [cathrynlavery/diagram-design](https://github.com/cathrynlavery/diagram-design): editorial HTML/SVG diagrams and Playwright PNG screenshots.

## Why

The previous README was a product table with no visual. The diagram-design README is a template: hero figures, a 3-up screenshot gallery, then install/run copy.

## What changed

- `docs/diagrams/architecture.html` — Architecture, focal Decision Mesh, doc-inline `960×500`.
- `docs/diagrams/loop.html` — Loop, focal Decide (human gate), canonical loop geometry.
- `docs/diagrams/layers.html` — Layer stack, focal Mesh.
- `scripts/export-diagrams.py` — Playwright screenshot of the first `svg` at 2×, transparent background.
- `README.md` — hero images, HTML gallery table, method copy retained.

## Style

Shipped diagram-design defaults (white-smoke paper, jet-black ink, atomic-tangerine accent). No brand onboarding this pass.

Tracked locally in `.governance` only — no IBM GitHub ticket. Graphify `global-graph.json` was not present under `built-it-here`.
