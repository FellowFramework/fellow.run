<p align="center">
  <a href="https://fellow.run">
    <img src="https://raw.githubusercontent.com/FellowFramework/.github/main/assets/fellow-banner.webp" alt="Fellow Framework: never build alone. The Explorer (cyan) and the Builder (amber)." width="100%">
  </a>
</p>

<h1 align="center">fellow.run</h1>

<p align="center">
  <a href="https://fellow.run"><img src="https://img.shields.io/website?url=https%3A%2F%2Ffellow.run&style=flat-square&label=fellow.run&up_color=01B9E0" alt="fellow.run status"></a>
  <a href="https://github.com/FellowFramework/fellow.run/releases"><img src="https://img.shields.io/github/v/release/FellowFramework/fellow.run?include_prereleases&style=flat-square&color=FEA800" alt="Latest release"></a>
  <img src="https://img.shields.io/badge/built%20with-Astro%20%2B%20%40fellowframework%2Fastro-00A3D7?style=flat-square" alt="Built with Astro and @fellowframework/astro">
  <img src="https://img.shields.io/badge/hosted%20on-Cloudflare%20Workers-FE682D?style=flat-square" alt="Cloudflare Workers">
  <img src="https://img.shields.io/badge/runtime-Bun-101827?style=flat-square&logo=bun&logoColor=F5F7FA" alt="Bun">
</p>

The website of [Fellow Framework](https://fellow.run), and the reference example of **Fellow with Astro**: an
[Astro](https://astro.build) site that uses [`@fellowframework/astro`](https://www.npmjs.com/package/@fellowframework/astro)
to render the documentation shipped inside `@fellowframework/core`. Everything runs on Bun; there is no Node.js
step.

```bash
bun install
bun run dev        # bunx --bun astro dev
bun run build      # static build into dist/, then scripts/check-build.ts verifies it
bun run preview    # the Worker and dist/ locally, as Cloudflare serves them
```

## What to copy from here

| You want | Look at |
|---|---|
| The Fellow docs as an Astro content collection | `src/content.config.ts` (`fellowDocs()`), `src/pages/docs/[...slug].astro` |
| Navigation in reading order, previous and next | `src/lib/site.ts`, `src/layouts/Docs.astro` |
| The framework version in a page | `virtual:fellow`, added by the integration in `astro.config.ts` |
| Every page also as Markdown, `llms.txt`, `llms-full.txt` | `src/pages/docs/[...slug].md.ts`, `src/pages/llms.txt.ts`, `src/pages/llms-full.txt.ts` |
| Ask on the user's device, search for browser agents (WebMCP), page translation | `<fellow-ask>` in `content/home.html`, `src/scripts/home-ask.ts` (`@fellowframework/ask`) |
| Tools for agents written once: WebMCP on the pages and an MCP server at `/mcp` | `src/agent/tools.ts` (`defineTool`), `src/scripts/home-agent.ts` (`registerTools`), `worker/mcp.ts` (`createMcpEndpoint` from `@fellowframework/ask/mcp`) |
| A 404 page that suggests the closest documentation pages | `src/pages/404.astro`, `src/scripts/lost.js` |
| A static Astro site on Cloudflare Workers with request logs | `worker/index.ts`, `wrangler.jsonc` |

The documentation is not in this repository. Upgrading `@fellowframework/core` and `@fellowframework/astro` in
`package.json` is what updates https://fellow.run/docs; a new document in the framework appears here without any
change. The guide for the integration is https://fellow.run/docs/astro.

## Layout

| Path | Contents |
|---|---|
| `src/pages` | The home page, `/docs`, and the endpoints for agents |
| `src/layouts` | `Base.astro` (head, meta tags) and `Docs.astro` (sidebar, table of contents, filter) |
| `content/` | The home page as HTML and the templates of `llms.txt`, `llms-full.txt` and `index.md` (`{{version}}` is the installed framework) |
| `src/agent/` | The site's tools for agents, shared by the pages and the Worker |
| `public/` | Files served as they are: images, `landing.js` (agent view, capability probe, the eyes), `site.css`, `_headers` |
| `worker/` | The Cloudflare Worker that serves `dist/`, answers `/mcp` and logs each request |

## FAQ

### How does the site stay in sync with the framework?
It does not keep a copy of the documentation. `fellowDocs()` from `@fellowframework/astro` reads the `docs/` folder of the installed `@fellowframework/core` at build time, so upgrading the dependency is what updates https://fellow.run/docs, and a new guide in the framework appears without any change here.

### Why is every page also available as Markdown?
Agents read Markdown better than HTML. Every docs page has a `.md` twin (for example https://fellow.run/docs/routes.md), `/llms.txt` is the index and `/llms-full.txt` is the whole documentation in one file. The Markdown copies send `Link: rel="canonical"` to their HTML page, so search engines index one URL per page.

### How does "Ask" answer without a server?
It is `<fellow-ask>` from `@fellowframework/ask`: a search over the sections of `/llms-full.txt` runs in the browser, and the browser's built-in model (Chrome's Prompt API) writes the answer on the user's device. Without a built-in model, the matching sections are shown word for word. The same search is offered to browser agents through WebMCP.

### How is it versioned?
Semantic versioning, in alpha for as long as the framework is (`1.0.0-alpha.N`). Each new version in `package.json` with its `CHANGELOG.md` section is tagged and released by GitHub Actions.

## License

MIT, like Fellow Framework. The Fellow name, logo and characters are trademarks of the project.
