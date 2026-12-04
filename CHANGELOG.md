# Changelog

Versions of the fellow.run site, in semantic versioning. The site stays in alpha for as long as Fellow Framework
does. Every push to `main` with a new version in `package.json` is tagged and released by `.github/workflows/release.yml`.

## 1.0.0-alpha.5 (2026-12-04)

Built with Fellow Framework 1.0.0-alpha.8.

### Changes

- The home page lists `/mcp` among the agent endpoints and the 16 tools of `fellow mcp`.
- The `/mcp` rate limiter uses its own namespace instead of the documentation's example id.

## 1.0.0-alpha.4 (2026-12-04)

Built with Fellow Framework 1.0.0-alpha.8.

### Changes

- `/docs` and the `/mcp` server come from `@fellowframework/core@1.0.0-alpha.8`: `fellow docs agents` lists the 16
  tools of `fellow mcp`, the `.mcp.json` of new applications and this site's public server.
- `llms-full.txt` describes `.mcp.json`, the timeouts and the bounded results of `fellow mcp`.

## 1.0.0-alpha.3 (2026-12-04)

Built with Fellow Framework 1.0.0-alpha.6.

### Features

- **`https://fellow.run/mcp`:** a public, read-only MCP server over Streamable HTTP for agents that are not inside a
  Fellow project yet: `fellow_search_docs`, `fellow_get_doc`, `fellow_get_quickstart`, `fellow_plan_resource`,
  `fellow_explain_exit_code` and `fellow_get_status`. Stateless JSON responses, no sign-in, at most 120 requests a
  minute per address. The version and the page list come from `/docs.json`, generated at build time; a test fails
  if its tools drift from the WebMCP tools of the home page.
- `/mcp.json` declares both servers; `llms.txt`, `llms-full.txt` and `index.md` describe them.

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
