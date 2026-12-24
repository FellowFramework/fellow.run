# fellow.run

The Fellow Framework website, built with Astro and `@fellowframework/astro`. It is also the public reference
example of Fellow with Astro: the guide at https://fellow.run/docs/astro points here, so keep the code something
worth copying.

Bun only: `bunx --bun astro ...`, `bun run`, `bunx wrangler`. The Fellow packages ship TypeScript for Bun.

## Where things come from
- `/docs/**` (HTML and `.md`), `llms.txt`, `llms-full.txt`, `index.md`, `docs.json`, `sitemap.xml` and Markdown `Link`
  headers: generated from `node_modules/@fellowframework/core` (`docs/` and `manifest.json`) by `fellow()` and
  `fellowDocs()` from `@fellowframework/astro`. There is no documentation in this repository; documentation and
  manifest changes belong in the framework.
- **Fellow first.** This site is the reference example of Fellow with Astro: what it does for people or agents goes
  through a Fellow package (`@fellowframework/astro`, `@fellowframework/ask`, `@fellowframework/core/manifest`), never a
  third-party library or a hand-written copy of what Fellow offers. When Fellow lacks something the site needs, add it
  to the framework first (with docs), release it, then use it here.
- Tools for agents: written once in `src/agent/tools.ts` with `defineTool`, reading exit codes, packages, requirements,
  templates, quickstart and `notYet` from the framework manifest (`/docs.json` + `@fellowframework/core/manifest`). The
  home page registers them through WebMCP (`src/scripts/home-agent.ts`, `registerTools`), which also probes browser
  capabilities through `capabilities()` from `@fellowframework/ask`. The slice planner is declared by its form, and a
  test checks the form says what the tool says. `/mcp` serves the same list with `createMcpEndpoint` from
  `@fellowframework/ask/mcp` (`worker/mcp.ts`, official MCP SDK v2, stateless; 2025 clients get one-event SSE
  answers), rate limited by the `MCP_LIMITER` binding (`wrangler.jsonc`). Check it after a deploy with the SDK's
  `StreamableHTTPClientTransport`.
- Home page: `content/home.html`; Ask and the translation are `<fellow-ask>` (`src/scripts/home-ask.ts`, with
  `tools="off"`: the search tool comes from the site's list); the agent view, the capability chip rendering and the
  eyes are `public/assets/landing.js`, which reads `window.fellowAgent` (tools + `capabilities()`) from `home-agent.ts`.
  Fonts are self-hosted in `public/assets/fonts/`.
- 404: `src/pages/404.astro` (in the `Base` layout, `noindex`), behaviour in `src/scripts/lost.js`. Its candidate
  pages come from the docs collection at build time and are ranked with typo-tolerant `createIndex` from
  `@fellowframework/ask`.
- Placeholders like `{{version}}`, `{{exitCodes}}`, `{{mcpToolCount}}`, `{{notYet}}` in `content/` expand from the
  installed `@fellowframework/core` manifest via `fill()` from `virtual:fellow`. `scripts/check-build.ts` also runs
  `fellow docs:check` on the built site pages to catch drifted commands, options, diagnostic ids or imports.
- Agent customizations live in `.agents/` (Antigravity) and `.claude/` (Claude Code): scoped rules, `site-verifier`,
  and deterministic `fellow hook` gates, verified by `bunx fellow agent:check --strict`.

## Moving to a new framework version
Raise `@fellowframework/core`, `@fellowframework/astro` and `@fellowframework/ask` in `package.json`, `bun install`, `bun run build`
(`scripts/check-build.ts` fails on a missing page or a broken link), then look at `/docs` with `bun run preview`. Raise the site's own version too (below).

`api/` (blog sign-in and comments) has its own `package.json` and is deployed apart from the Worker, so it does not follow
the site: raise `@fellowframework/core` there too, keep the Bun image in `api/Dockerfile` on the version Fellow requires,
and deploy it. `bun test` runs `api/server.ts` against the root's Fellow, not the one in `api/package.json`; build the image
(`docker build -f api/Dockerfile .`) to test the pair that goes to production. The image compiles it ahead of time
(`bun build --compile --aot`) and has no Bun at run time, so nothing in it may depend on `bun` or on files next to the server.

## Versions and releases
The site has its own semantic version in `package.json`, in the same stage as the framework (`1.0.0-beta.N` now). A
change that goes to production raises it and adds a section to `CHANGELOG.md`, in the same commit. On push to
`main`, `.github/workflows/release.yml` tests and builds on Bun, then creates the tag `v<version>` and the GitHub
(pre-)release from that section. Never tag by hand. A push without a new version is verified and not released.

## Deploying
`bun run deploy` (build, then `wrangler deploy`) publishes the `fellow-run` Worker. Afterwards check that `https://fellow.run/docs/astro` answers 200 without a redirect and that
the version at the top of `/docs` is the new one. Request logs: Workers Logs of the `fellow-run` Worker, one
record per request, written by `worker/index.ts`.

## Traps
- **No `@astrojs/cloudflare`.** The adapter prerenders inside workerd and the build never finishes under Bun.
  The site is fully static; the Worker only serves `dist/` and logs.
- **No trailing slash.** `build.format: 'file'` writes `docs/vue.html`; canonicals, the sitemap and links use
  `/docs/vue`.
- **Cache.** `/assets/*` was once served as immutable for a year. When a file there must not go stale in
  browsers, rename it (that is how `app.js` became `home.js`, then `page.js`, then `landing.js`). Scripts bundled
  from `src/scripts` get hashed names and do not have this problem.
- `wrangler dev` answers as `localhost` (`dev.host`); without it the Worker redirects every request to
  https://fellow.run, and Chrome remembers that 301 for the port. A leftover `.wrangler/deploy/config.json`
  from another configuration also breaks it: delete `.wrangler`.
