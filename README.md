# fellow.run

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
| `public/` | Files served as they are: images, `page.js` (WebMCP tools, agent view), `site.css`, `_headers`, `404.html` |
| `worker/` | The Cloudflare Worker that serves `dist/` and logs each request |

## License

MIT, like Fellow Framework. The Fellow name, logo and characters are trademarks of the project.
