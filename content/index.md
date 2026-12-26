# Fellow — Your AI writes code fast. Fellow keeps it safe.

AI coding agents drift into messy patterns, burn tokens scanning whole repos, and take shortcuts with your database. Fellow gives you and your agent one clear structure—so you ship real apps without losing control.

- **Fewer tokens & retries:** one file shape per concept and compact context packs instead of guesswork.
- **Safe by construction:** automated checks and database-enforced tenant isolation catch bugs before review.
- **You approve risky changes:** destructive migrations, auth edits, secrets, and deploys stop for a person.

Version {{version}} · **1.0.0 Stable launches March 13, 2027** (https://github.com/FellowFramework/fellow/blob/main/ROADMAP.md) · MIT · Bun only · npm: `@fellowframework/*` · Docs: https://fellow.run/docs · GitHub: https://github.com/FellowFramework/fellow · X: https://x.com/FellowFramework

## Up and running in 3 steps

1. **Copy the setup prompt** and paste it into Claude Code, Cursor, Codex, Gemini CLI, or ChatGPT. No signup, no API key required on our site.
2. **Answer 2–4 plain questions** as your agent runs `fellow_plan_stack` (or `bunx @fellowframework/cli@latest stack`), explains trade-offs and limits, and waits for your OK before creating files.
3. **Review proof, approve risk:** Fellow verifies architecture, types, database queries, and tests and writes an Evidence Report. High-risk actions stop for a human.

## Before vs. After

- **Context & token bills:** Before: one bloated `AGENTS.md` and agents scanning dozens of files per edit. After: short scoped rules, one shape per concept, and `fellow context <terms> --pack` (plus compact MCP JSON, ~45% fewer tokens).
- **Correction loops & drift:** Before: mixing ORMs, decorators, DI containers, and half-wired routes. After: {{validatorRuleCount}} architecture rules pinpoint file, line, and fix; `fellow check --tests` classifies code vs. environment failures.
- **Multi-tenant leaks:** Before: one forgotten `WHERE tenant_id` exposes customer data. After: explicit query scoping plus PostgreSQL `FORCE ROW LEVEL SECURITY` on a non-superuser role, with cross-tenant tests.
- **Heavy glue & sprawl:** Before: Node, Vite, meta-framework, queue service, cron daemon, and custom auth stitched together. After: one Bun process (`Bun.build` + Nitro 3 + HMR) with PostgreSQL queues, workflows, auth, OpenAPI 3.2.1, and live ops built in.

## Starting points

- `--template saas`: Multi-tenant B2B SaaS (auth, roles, isolated tenants, queues, durable workflows, audit hash chain, live ops dashboard)
- `--template api`: Typed Headless API (Nitro 3 + Zod 4 contracts, OpenAPI 3.2.1, API keys, rate limits)
- `--template web`: Full-stack Web App (Vue 3 or React 19 over Inertia v3 with opt-in SSR)
- `--template astro`: Version-locked Docs & Agent Site (`/llms.txt`, `/docs.json`, optional `/mcp`)

## Under the hood

### The cycle

1. **Understand** — `fellow context <terms> --pack`: minimal context with file, line range and hash.
2. **Plan** — `fellow task:new` then `fellow task:check`: a plan that is complete and traceable, or a `FW-TASK-*` diagnostic.
3. **Change** — `fellow make:* --dry-run`, then apply: deterministic, idempotent generators.
4. **Verify** — `fellow check --tests`: architecture, types, queries against the database, and tests, failures classified.
5. **Report** — `fellow task:evidence`: an Evidence Report from verifiable facts, never from what the agent says.
6. **Approve** — `fellow approve`: a person, in a terminal. Never over MCP or `--json`.

### Protocol & contracts

Exit codes are public API: {{exitCodesInline}}.

The MCP server of an application (`fellow mcp`) offers {{mcpToolCount}} tools. It does not expose {{mcpNeverExposed}}, and logs every call.

`defineRoute` declares authentication, permission, tenant, input and output; the pipeline enforces them and Nitro routes. OpenAPI 3.2.1, JSON Schema and the typed client come from the same contract, and a test written by `fellow make:contracts` calls every route with values nobody chose to see that it keeps it. Tenants are isolated twice: scoped queries and forced row-level security. The Architecture Validator checks {{validatorRuleCount}} rules with stable ids and suggested fixes.

### Two readers on this site

- `/llms.txt` — index for agents
- `/llms-full.txt` — the whole site as one Markdown file
- `/index.md` — this page
- `/mcp` — public, read-only MCP server for the docs (Streamable HTTP)
- `/mcp.json` — MCP client config for the docs server and for `bun fellow mcp`
- WebMCP tools on the page, the same ones `/mcp` serves: `fellow_search_docs`, `fellow_get_doc`, `fellow_get_quickstart`, `fellow_plan_stack`, `fellow_plan_resource`, `fellow_explain_exit_code`, `fellow_get_status` (read-only)

### Status & Roadmap — 1.0.0 Stable on March 13, 2027

**Save the date: Fellow Framework 1.0.0 Stable launches on March 13, 2027!** Fellow is in {{stage}} ({{version}}): what is in the [public contract](/docs/versioning) keeps working from here to launch day, and what is new is marked *Preview* — follow the full countdown in the [Roadmap](https://github.com/FellowFramework/fellow/blob/main/ROADMAP.md).

Works today: contracts, multi-tenancy, modules (which declare search and what kind of work a job does, as a *Preview*), operations (with backup, alerts and the cost of AI declared in `app.ts`, as a *Preview*), the agent toolchain, Vue 3, React 19 and Astro (`@fellowframework/astro`), templates ({{templates}}) with `--frontend vue|react`, and optional hybrid semantic context search (`fellow context --semantic`, opt-in embeddings with lexical fallback) and pgvector `vectorSearch()` under forced RLS. Not yet: {{notYetLower}}.

## Frequently asked questions

**Can an AI agent delete my data, run destructive migrations, or deploy without me?**
Not through Fellow's agent protocol. High-risk actions wait for `fellow approve` (never exposed over MCP or `--json`), bound to a content digest. Honest limit: in software alone, `fellow approve` is a process control and audit trail, not a cryptographic barrier against an agent with unrestricted shell access.

**Fellow is in {{stage}} ({{version}}). Can I use it today, and what is missing?**
Yes. Applications run in production on it, and nothing in the public contract breaks on the way to 1.0.0 Stable, targeted for March 13, 2027; new features arrive marked *Preview* and may still change. Not done yet: a module by an external author and a security review. The measurement with real agents has a first round, with tasks too small to decide. All three come before the release candidate, and everything that is not there yet is listed above.

**Bun only—no Node.js and no Vite. What's the catch and lock-in?**
Requires Bun {{bunMinVersion}}+ and PostgreSQL {{postgresVersion}} with a non-superuser role. Most standard npm JS/TS packages work; Node-only native addons may not. MIT license, plain PostgreSQL, Nitro 3, Zod 4 / Standard Schema, and Vue 3, React 19, or Astro.

**Am I forced to use AI, or does Fellow send my code to your servers?**
No. No AI provider is required or assumed, and your code stays on your machine.

**Why not just use Next.js, Nuxt, or NestJS with a good CLAUDE.md?**
Those ecosystems are much larger today—if yours works well, keep it. Fellow is for teams tired of repeating rules in prose that agents still skip.

**What does Fellow cost?**
Nothing. Free, open source, MIT-licensed, self-hosted with no per-seat fees or usage meters.

## Start

```bash
{{quickstartShort}}
```

Documentation: https://fellow.run/docs (each page also as Markdown, listed in https://fellow.run/llms.txt)
Full context: https://fellow.run/llms-full.txt
