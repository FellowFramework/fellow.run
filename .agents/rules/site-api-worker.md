---
trigger: glob
globs: "api/**/*.ts, worker/**/*.ts, migrations/**/*.sql"
description: "Cloudflare Worker proxy and PostgreSQL 19 Fellow API security and compatibility rules."
---

# Worker Proxy & Fellow API Rules

- `worker/` runs on Cloudflare Workers: zero `bun:*` or `node:*` imports.
- `worker/blog-api.ts` proxies `/api/auth/*` and `/api/comments*` same-origin to `env.FELLOW_API_URL` with `redirect: 'manual'`, preserving all `Set-Cookie` headers, enforcing `X-Robots-Tag: noindex, nofollow`, and degrading cleanly when `FELLOW_API_URL` is unset.
- `api/server.ts` runs on Bun with `@fellowframework/core` (`createEdgeAuth`, `createCommentsHandler`, `createPostgresCommentStore`, `healthHandler`, `readinessHandler`) connected to PostgreSQL 19 using a `NOSUPERUSER NOBYPASSRLS` role.
- Never bypass `x-fellow-proxy-token` when `FELLOW_API_PROXY_SECRET` is configured, and never weaken PKCE (`S256`), `HttpOnly; SameSite=Lax`, `safeRedirectPath`, or CSRF checks.
- Applied SQL migrations in `migrations/` are immutable; create a new numbered file for schema changes.
