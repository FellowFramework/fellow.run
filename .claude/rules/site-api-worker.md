---
paths:
  - "api/**/*.ts"
  - "worker/**/*.ts"
  - "migrations/**/*.sql"
---

# Worker Proxy & PostgreSQL 19 Fellow API Rules

- `worker/` runs on Cloudflare Workers: zero `bun:*` or `node:*` imports, zero third-party databases or D1.
- `worker/blog-api.ts` proxies `/api/auth/*` and `/api/comments*` same-origin to `env.FELLOW_API_URL` (`redirect: 'manual'`, preserves multi-value `Set-Cookie`, sets `X-Robots-Tag: noindex, nofollow`, degrades cleanly when unset).
- `api/server.ts` runs on Bun with `@fellowframework/core` + PostgreSQL 19 (`NOSUPERUSER NOBYPASSRLS`).
- Never weaken PKCE, `HttpOnly; SameSite=Lax`, CSRF, `safeRedirectPath`, or `x-fellow-proxy-token` checks.
