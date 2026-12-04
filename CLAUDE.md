# fellow.run

The Fellow Framework website, built with Astro and `@fellowframework/astro`. It is also the public reference
example of Fellow with Astro: the guide at https://fellow.run/docs/astro points here, so keep the code something
worth copying.

Bun only: `bunx --bun astro ...`, `bun run`, `bunx wrangler`. The Fellow packages ship TypeScript for Bun.

## Where things come from
- `/docs/**` (HTML and `.md`), `llms.txt`, `llms-full.txt`, `sitemap.xml`: generated at build time from
  `node_modules/@fellowframework/core/docs` by the `fellowDocs()` loader. There is no documentation in this
  repository; documentation changes belong in the framework.
- Home page: `content/home.html`; its behaviour (WebMCP tools, Ask, agent view, the eyes) is
  `public/assets/page.js`. Ask, the WebMCP search and the translation are `<fellow-ask>` from
  `@fellowframework/ask`, wired in `src/scripts/home-ask.ts`.
- `/mcp`: a public, read-only MCP server (Streamable HTTP, stateless JSON) in `worker/mcp.ts`, rate limited by the
  `MCP_LIMITER` binding (`wrangler.jsonc`). Its tools live in `worker/agent-tools.ts`; the home page offers the same
  ones through WebMCP from `page.js`, and `tests/mcp.test.ts` fails if they drift. Version and page list come from
  `/docs.json`, built by `src/pages/docs.json.ts`. Check it after a deploy with the SDK's `StreamableHTTPClientTransport`.
- `{{version}}` in `content/` becomes the installed core version. When what the framework offers changes, align
  `home.html`, `page.js` (the `STATUS` object), `llms-full.md` and `index.md`.

## Moving to a new framework version
Raise `@fellowframework/core`, `@fellowframework/astro` and `@fellowframework/ask` in `package.json`, `bun install`, `bun run build`
(`scripts/check-build.ts` fails on a missing page or a broken link), then look at `/docs` with `bun run preview`. Raise the site's own version too (below).

## Versions and releases
The site has its own semantic version in `package.json`, in alpha while the framework is (`1.0.0-alpha.N`). A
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
  browsers, rename it (that is how `app.js` became `home.js`, then `page.js`).
- `wrangler dev` answers as `localhost` (`dev.host`); without it the Worker redirects every request to
  https://fellow.run, and Chrome remembers that 301 for the port. A leftover `.wrangler/deploy/config.json`
  from another configuration also breaks it: delete `.wrangler`.
