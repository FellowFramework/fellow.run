---
trigger: always_on
description: "Core invariants for the fellow.run documentation site and laboratory."
---

# fellow.run Core Rules

- Runtime is **Bun only** (`bun install`, `bun test`, `bun run build`, `bun run check`, `bunx wrangler deploy`). Never use Node.js or `npm`.
- All public pages, docs, blog posts, comments, and commits in this repository must be in **English**.
- Derive framework version, packages, CLI commands, templates, and docs from `virtual:fellow` (`@fellowframework/astro`) and `FELLOW_MANIFEST` — never hardcode them.
- Keep fonts 100% self-hosted under `public/assets/fonts/` (zero external Google Fonts requests).
- Never add third-party databases or Cloudflare D1: dynamic features use Fellow's native stack (`@fellowframework/core` + Bun + PostgreSQL 19).
- Before Fellow 1.0, `/blog` and `/blog/*` must stay `noindex, nofollow` (HTML meta + `X-Robots-Tag` + excluded from `sitemap.xml`), while `/` and `/docs*` stay indexable.
- Never commit secrets, personal names, or internal server hostnames/IPs.
