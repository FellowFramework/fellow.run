# Changelog

Versions of the fellow.run site, in semantic versioning. The site stays in alpha for as long as Fellow Framework
does. Every push to `main` with a new version in `package.json` is tagged and released by `.github/workflows/release.yml`.

## 1.0.0-alpha.3 (2026-12-04)

Built with Fellow Framework 1.0.0-alpha.6.

### Features

- A new 404 page: the Explorer is lost and the person drags it back to the Builder (or presses Enter, or "Reunite
  them"); they celebrate and the page offers the closest pages to the missing path, scored against `/sitemap.xml`.
  Hints for common guesses (`/mcp`, `/api`, `/docs/...`, `/npm`, `/wp-admin`, ...), a small shell (`help`,
  `fellow doctor`, `cat llms.txt`, ...), and a reactive dot field. Respects `prefers-reduced-motion`.
- For agents: the 404 describes itself as JSON in `<script type="application/json" id="fellow-404">`, registers
  `fellow_where_am_i`, `fellow_find_page` and `fellow_reunite` over WebMCP, and offers `fellow.help()` in the console.
  `llms.txt` and `llms-full.txt` say so.

## 1.0.0-alpha.2 (2026-12-04)

Built with Fellow Framework 1.0.0-alpha.6.

### Changes

- `/docs` comes from `@fellowframework/core@1.0.0-alpha.6`: Standard Schema contracts, compiled Zod, and ADR 0019
  with why Zod stays the default.
- The home page, `llms.txt` and `llms-full.txt` name the three front ends (Vue 3, Astro, React), say that contracts
  accept any Standard Schema, and list `@fellowframework/ask` among the packages.

## 1.0.0-alpha.1 (2026-12-03)

Built with Fellow Framework 1.0.0-alpha.4.

### Features

- The site is an Astro project using `@fellowframework/astro`: `/docs` is rendered from the documentation inside
  the installed `@fellowframework/core`, and every page is also served as Markdown.
- Ask, the search offered to browser agents (WebMCP) and the on-device translation now come from
  `@fellowframework/ask` (`<fellow-ask>`), the same element any Fellow application can use.
- Served from a Cloudflare Worker that logs each request. One address for search engines: `https://fellow.run`
  (`http` and `www` redirect), a sitemap of HTML pages only, canonical headers on the Markdown copies and
  breadcrumbs on the documentation pages.
