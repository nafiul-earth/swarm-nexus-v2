# Principles

1. Publish the **app**, not a docs site.
2. Keep vendor names (Watson, watsonx, IBM) out of user-facing copy.
3. Do not rewrite product logic to make a page deployable — only `basePath` / static export.
4. GitHub Pages is a static export. The Fastify server is not part of the Pages bundle.
5. Public GitHub uses the `nafiul-earth` identity and `github.com-nafiul` SSH host.
6. README diagrams are editorial HTML + SVG in the [diagram-design](https://github.com/cathrynlavery/diagram-design) template. PNGs are Playwright captures of the SVG — no Mermaid, no shadows.
