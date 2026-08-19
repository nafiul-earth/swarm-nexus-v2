# Editorial README (diagram-design template)

**Status:** done  
**Date:** 2026-08-19  
**Ticket:** local only — not filed on IBM GitHub

## Intent

Rebuild `README.md` in the [cathrynlavery/diagram-design](https://github.com/cathrynlavery/diagram-design) README template: editorial HTML/SVG diagrams, Playwright PNG exports, screenshot gallery.

## Deliverables

- Self-contained diagrams in `docs/diagrams/`
- PNG screenshots in `docs/screenshots/` (Playwright, SVG bounding box, 2×)
- README hero + gallery matching the diagram-design layout
- Governance wiki + progress notes

## Diagram plan

| File | Type | Size | Focal |
| --- | --- | --- | --- |
| `architecture.html` | Architecture | doc-inline `960×600` | Decision Mesh |
| `loop.html` | Loop | canonical `1040×680` | Decide (human gate) |
| `layers.html` | Layer stack | `1000×500` | Mesh |

Style: shipped diagram-design defaults (white-smoke + atomic-tangerine). User pointed at that template; no brand onboarding this pass.
