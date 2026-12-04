# Changelog

Versions of the fellow.run site, in semantic versioning. The site stays in alpha for as long as Fellow Framework
does. Every push to `main` with a new version in `package.json` is tagged and released by `.github/workflows/release.yml`.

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
