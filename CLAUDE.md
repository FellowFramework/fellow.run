# fellow.run

The Fellow Framework website, built with Astro and `@fellowframework/astro`. It is also the public reference
example of Fellow with Astro: the guide at https://fellow.run/docs/astro points here, so keep the code something
worth copying.

## Bun only
No Node.js: `bunx --bun astro ...`, `bun run`, `bunx wrangler`. The Fellow packages ship TypeScript and do not
run on Node.

## Where things come from
- `/docs/**` (HTML and `.md`), `llms.txt`, `llms-full.txt`, `sitemap.xml`: generated at build time from
  `node_modules/@fellowframework/core/docs` by the `fellowDocs()` loader. There is no documentation in this
  repository; documentation changes belong in the framework.
- Home page: `content/home.html`; its behaviour (WebMCP tools, Ask, agent view, the eyes) is
  `public/assets/home.js`.
- `{{version}}` in `content/` becomes the installed core version. When what the framework offers changes, align
  `home.html`, `home.js` (the `STATUS` object), `llms-full.md` and `index.md`.

## Moving to a new framework version
Raise `@fellowframework/core` and `@fellowframework/astro` in `package.json`, `bun install`, `bun run build`
(`scripts/check-build.ts` fails on a missing page or a broken link), then look at `/docs` with `bun run preview`.

## Deploying
`bun run deploy` (build, then `wrangler deploy`) publishes the `fellow-run` Worker. Deploy only when the
maintainer asks. Afterwards check that `https://fellow.run/docs/astro` answers 200 without a redirect and that
the version at the top of `/docs` is the new one. Request logs: Workers Logs of the `fellow-run` Worker, one
record per request, written by `worker/index.ts`.

## Traps
- **No `@astrojs/cloudflare`.** The adapter prerenders inside workerd and the build never finishes under Bun.
  The site is fully static; the Worker only serves `dist/` and logs.
- **No trailing slash.** `build.format: 'file'` writes `docs/vue.html`; canonicals, the sitemap and links use
  `/docs/vue`.
- **Cache.** `/assets/*` was once served as immutable for a year. When a file there must not go stale in
  browsers, rename it (that is how `app.js` became `home.js`).
- A leftover `.wrangler/deploy/config.json` from another configuration makes `wrangler dev` fail: delete
  `.wrangler`.
