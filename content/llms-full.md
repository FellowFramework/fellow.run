# Fellow Framework — full context for agents

> Never build alone. Fellow is an AI-first engineering platform for modular, secure, multi-tenant applications on Nitro 3, Bun and PostgreSQL, with Vue 3, Astro or React on the front end. Site: https://fellow.run. Source: https://github.com/FellowFramework/fellow. License: MIT. Copyright 2026 Softagon Sistemas and Fellow Framework contributors.

This file is the single Markdown source of the fellow.run site. Section titles are stable so you can cite them.

## What Fellow is

Source: https://fellow.run/docs

Fellow turns Nitro and Bun into a development platform for applications built with Fellow. It is not a rewrite of either: Nitro still does the routing, Bun runs everything, PostgreSQL stores the data, and the front end is Vue 3 pages (`@fellowframework/vue`), React 19 pages (`@fellowframework/react`) or an Astro site (`@fellowframework/astro`).

Fellow treats an agent as an operator of the engineering cycle: understand, plan, change, verify, report. Every step is a CLI command with JSON output and stable exit codes, and the same operations are offered over MCP. No AI provider is required or assumed.

## Version and status

Source: https://fellow.run/docs/versioning

- Current version: {{version}}, a pre-release of Fellow 1.0.
- Stage: {{stageSummary}}.
- Published on npm as {{packages}} (dist-tag `{{stage}}`). Packages ship as TypeScript and run on Bun only.
- **Save the date — Fellow Framework 1.0.0 Stable launches on March 13, 2027 (2027-03-13)!** What is in the public contract keeps working from here to launch day, and what is new is marked *Preview*. Follow the full roadmap: https://github.com/FellowFramework/fellow/blob/main/ROADMAP.md
- Requirements & supported versions: **Bun {{bunVersion}}** (no Node.js, no Vite), **PostgreSQL {{postgresVersion}}** (`postgres:19-alpine` or `pgvector/pgvector:pg19` with **`pgvector` 0.8+** for AI-native vector embeddings and HNSW search under forced RLS), `nitro@{{nitroVersion}}` (pinned), Vue 3 / React 19.3 (Inertia v3, opt-in SSR), Astro 7+ (`@fellowframework/astro`), Zod 4, and a PostgreSQL role that is not a superuser (`NOSUPERUSER NOBYPASSRLS`). Earlier PostgreSQL versions with `FORCE ROW LEVEL SECURITY` also work.

Works today: optional hybrid semantic context search (`fellow context --semantic`, opt-in embeddings with lexical fallback) and pgvector `vectorSearch()` under forced RLS.

Not there yet: {{notYetLower}}.

## The engineering cycle

Source: https://fellow.run/docs/agents#the-cycle

| Step | Command | What it guarantees |
|---|---|---|
| Understand | `fellow context <terms> --pack` | The files a request is about, in 11 languages, and the places in them that matter (file, lines, hash), within a token budget. On 115 real changes kept apart for the test, 6,000 tokens showed 74% of the files the change touched; a plain search for the words showed 37%, and the pack until 1.0.0-beta.6 12%. It finds the files and does not replace reading them (ADR 0055) |
| Plan | `fellow task:new "<request>"` then `fellow task:check <id>` | A baseline is recorded; the plan is complete, traceable and consistent with the project |
| Change | `fellow make:*` (with `--dry-run` first), `fellow fix`, `fellow rename` | Deterministic, idempotent generators; mechanical fixes only, with the import that is missing; a new name in every file that uses the old one, `.vue` too, written only when the types still hold (*Preview*, ADR 0065) |
| Verify | `fellow check --tests`, `fellow test --affected` | Architecture, types, mistakes that compile, written secrets, the linter when `bunfig.toml` asks for it, every query against the database (when one is reachable), and tests; failures classified as code, environment or infrastructure |
| Report | `fellow task:evidence <id>` | Evidence Report built from verifiable facts |
| Approve | `fellow approve <action> <target>` (a person) | High-risk actions are bound to a human decision |

The workflows are written down as versioned skills: `fellow skills`, `fellow skills <name>`, `fellow skills:install --target .claude/skills`, or provisioned together with scoped rules, isolated subagents and deterministic lifecycle hooks via `fellow agent:setup` and `fellow agent:check`.

## Layered agent architecture (Antigravity and Claude Code)

Source: https://fellow.run/docs/agents#layered-agent-architecture-why-one-agentsmd-is-not-enough

A single `AGENTS.md` or `CLAUDE.md` file dilutes context and cannot deterministically prevent mistakes. `fellow new` and `fellow agent:setup [--claude]` generate a 5-layer customization layout validated by `fellow agent:check` (`FW-AGENT-001`..`FW-AGENT-006`, ADR 0027):

- **Scoped modular rules:** `.agents/rules/*.md` (Antigravity `always_on`/`glob`/`model_decision`) and `.claude/rules/*.md` (Claude Code `paths:`).
- **Progressive skills:** 8 official workflows (`fellow-architect`, `fellow-feature`, `fellow-fix`, `fellow-migration`, `fellow-page`, `fellow-review`, `fellow-docs`, `fellow-security`) with negative triggers.
- **Deterministic lifecycle hooks:** `.agents/hooks.json` and `.claude/settings.json` powered by `fellow hook <pre-tool|stop|session-start>` (Bun-only guard, human-approval protection, migration immutability, secret-key guard, and a `Stop` gate that runs the check of the project, with the tests of what changed, before the turn of the agent ends (`fellow hook stop --check`, ADR 0060); never exposed over MCP).
- **Isolated custom subagents:** read-only `fellow-verifier` and `fellow-security-auditor`, plus `fellow-docs-steward` in `.agents/agents/` and `.claude/agents/`.

## Task plans

Source: https://fellow.run/docs/agents#task-plan

After `fellow task:new`, the agent writes `.fellow/tasks/<id>/plan.json` with requirements, ambiguities and their resolutions, scope, steps, risks and acceptance criteria. `fellow task:check` rejects plans with empty requirements (FW-TASK-001), unresolved ambiguities (FW-TASK-002), requirements without acceptance criteria (FW-TASK-003), criteria without tests (FW-TASK-004), references to elements that do not exist (FW-TASK-005) or to unknown modules (FW-TASK-006). It also predicts the approvals the change will need.

## Evidence Report

Source: https://fellow.run/docs/agents#evidence-report

`fellow task:evidence <id>` writes `.fellow/tasks/<id>/evidence.json` and `evidence.md`. It never relies on what the agent says. It lists files created, modified and deleted since the baseline (and those outside the planned scope), contracts added, changed or removed, migrations and whether they are destructive, verification results (plan, Architecture Validator, type checker, tests), acceptance (a criterion is verified only when every test it names exists and passes), risks, required approvals and what was not verified.

Status is `complete` only when everything passes, every criterion is verified and every approval is recorded; `awaiting-approval` when only approvals are missing; `incomplete` otherwise (exit code 1).

## Human approval

Source: https://fellow.run/docs/agents#human-approval

Actions that need a person: {{approvals}}. Approvals are recorded in `.fellow/approvals.json` with the approver, the time, the reason and a digest of what was approved; editing an approved migration invalidates the approval.

With `approvals: ['auth.change']` in `app.ts`, which new applications have, `fellow build` refuses code that gives more access than a person approved: a role that gains a permission, a route that opens, a check that leaves its module, a login that changes. Less access never waits. What was approved is in `.fellow/access.json`. `fellow deploy` puts a commit in production with the command `operations.deploy.run` declares, after a person reads what came after the last one, and `fellow deploy --check` says whether a commit is approved, for a script or a job of CI. *Preview* (ADR 0054).

`fellow approve` records approvals interactively in a terminal and never through MCP or `--json` (zero arguments walks through all pending approvals with `[y/N]`; `fellow approve <task>` resolves a task prefix and infers its pending approvals; `fellow approve <action> <target>` approves explicitly). List pending or recorded approvals with `fellow approvals --pending`, `fellow approvals --all` or `fellow approve list [--pending]`. It is a process control and an audit trail, not a security boundary against someone with shell access.

## MCP server

Source: https://fellow.run/docs/agents#mcp

Two servers. Public docs & Stack Advisor server: `https://fellow.run/mcp` (MCP over Streamable HTTP, read-only, no sign-in). Add it with `claude mcp add --transport http fellow-docs https://fellow.run/mcp`. Tools: `fellow_search_docs`, `fellow_get_doc`, `fellow_get_quickstart`, `fellow_plan_stack`, `fellow_plan_resource`, `fellow_explain_exit_code`, `fellow_get_status`.

Inside an application, `fellow mcp` starts a Model Context Protocol server on stdio (official SDK) returning compact JSON (~45% fewer tokens). New applications declare it in `.mcp.json`, which Claude Code and other clients read (`fellow upgrade` adds it to older ones); by hand, configure the command `bun fellow mcp` in the project directory. A call past `FELLOW_MCP_TIMEOUT_MS` or cancelled is stopped with what it started (`FW-MCP-001`), and a long result comes back as JSON with a preview (`FELLOW_MCP_MAX_CHARS`).

Tools ({{mcpToolCount}}): {{mcpTools}}. The skills are offered as prompts.

Not exposed over MCP: {{mcpNeverExposed}}. Every MCP call is logged to `{{mcpLogFile}}`; every CLI command to `.fellow/logs/cli.jsonl` (`FELLOW_NO_LOG=1` disables it).

## CLI for people and agents

Source: https://fellow.run/docs/cli

- `--json` on every command, `--dry-run` where it changes files, idempotent generators that show the plan before writing.
- `fellow help [command] --json` lists commands, arguments and options in machine-readable form.
- Diagnostic ids (`FW-*`) and exit codes are public API and are never renumbered.

Exit codes:

{{exitCodes}}

Test failures are classified: `code` (exit 1), `environment` (could not run, exit 3), `infrastructure` (a service failed during the run, exit 3).

## Contracts

Source: https://fellow.run/docs/routes

Routes are declared with `defineRoute` (JSON by default, or raw XML/text/binary via `contentType`) and `defineApp({ trailingSlash })`. Authentication (session cookies with configurable `SameSite`/`Partitioned`, HS256 tokens, tenant-scoped `apiKeyBearer` service keys, `jwksBearer`, and hardened `userinfoBearer` with negative caching and per-IP failure caps), pre-auth IP rate limiting, post-input middleware (`phase: 'after-input'`), permission, tenant, input and output validation are enforced by the pipeline; Nitro still does the routing. The typed client, JSON Schema and OpenAPI 3.2.1 (`fellow openapi` and opt-in `/__fellow/openapi.json`) are generated from the same contracts, with no second source of truth. Schemas are Zod by default, compiled on the server with `z.compile`; contracts also accept any Standard Schema (ArkType, Valibot). ADR 0019 says why Zod stays the default: performance in the route and in the type checker, and compatibility with AI tooling.

`fellow make:contracts <module>` writes a test (`app.checkContracts()`, *Preview*) that calls every route of the module with values nobody chose, taken from its own schemas: each field at its limits, then drawn combinations. Input the contract accepts never gives 5xx and the answer matches `output`; input it refuses gives 4xx and the handler does not run. `fellow test` says how many routes were verified to the end, and what each of the others needs: a route that refused every case it received is not taken for one that passed. A broken contract is an error in the file of the route, with the smallest input that shows it, the cause and the text that repeats only that case (https://fellow.run/docs/testing).

```ts
import { defineRoute } from '@fellowframework/core'
import { documentInputSchema, documentSchema } from '../entities/document'
import { createDocument } from '../services/documents'

export default defineRoute({
  id: 'records.documents.create',
  method: 'POST',
  path: '/api/records/documents',
  summary: 'Create a document',
  input: { body: documentInputSchema },
  output: documentSchema,
  status: 201,
  access: { permission: 'records.document.create' },
  tenant: 'required',
  handler: ({ input }) => createDocument(input.body),
})
```

## Multi-tenancy

Source: https://fellow.run/docs/tenancy

Two-layer isolation: explicit scoping in queries and row-level security forced in PostgreSQL. The tenant and the query leave together, so the isolation costs no extra trip on the network (ADR 0064). The tenant comes only from the verified identity. Also included: tenant registry (status, domain), RLS verified against the catalog by `fellow doctor`, references that carry the tenant (PostgreSQL looks up a foreign key without row-level security, so `fellow check` points out one that may lead to another tenant, also before the migration runs, and `fellow fix --id FW-SQL-008` mends it in its file, or writes new migrations when that one already ran, ADR 0063), a cross-tenant isolation suite (`fellow make:isolation`), an append-only hash-chained audit log, contextual authorization, atomic quotas, feature flags with rollout, retention, per-tenant export with approval, `safeFetch` against SSRF, secret rotation and structured logs with redaction.

In new projects the locks hold while the application runs (*Preview*, ADR 0058). `session.current` asks what a person may do on every request, so a role that is taken away is gone at the next one. `atomic: true` in a route saves what the handler writes and the audit row that says who did it together, or neither. The tables belong to a database role that only `fellow migrate` knows (`FELLOW_MIGRATE_DATABASE_URL`): the application reads and writes rows, and cannot switch off row-level security. `recentSignIn(seconds)` asks for a new sign-in before a sensitive action, and `apiKeyBearer({ permissionsOnly: true })` keeps a key to the routes whose permission it has. Nothing of the first steps asks for a value that nobody has: `fellow dev` makes the secret of this computer, `docker compose up -d --wait` ends when the roles of the database exist, and `make:resource` creates the module it needs (ADR 0059). What is new never turns itself on in an application that exists: `fellow upgrade` ends with the checks and locks that a new project has on and this one does not, with what turns on each.

## Architecture Validator

Source: https://fellow.run/docs/diagnostics

{{validatorRuleCount}} rules with stable ids, file, line and a suggested fix, including agent-first code shape rules (`fellow docs principles`). Static SQL rules read text, so dynamically built SQL can slip through; row-level security is the final guarantee.

## Declared intent

Source: https://fellow.run/docs/database

*Preview.* A module says what it wants and Fellow writes the how. `search: ['title', 'summary']` in `defineEntity`, with `fellow make:search`, gives a search without accents or capital letters, by words or by the beginning, that uses an index under forced row-level security and needs no extension. `work: 'delivery' | 'collection' | 'once'` in `defineJob` decides the attempts, the waits and the timeout. ADR 0052 has the reasons and the limits.

## Generators

Source: https://fellow.run/docs/cli#generators

`fellow make:resource <module>.<entity> --fields ...` creates a vertical slice: the entity, a migration with RLS, a service, routes, permissions and tests, including negative authorization and cross-tenant tests. Other generators: `make:module`, `make:migration`, `make:route`, `make:page`, `make:job`, `make:auth`, `make:isolation`, `make:contracts`, `make:search`, `make:ci`. Run with `--dry-run` first to see the plan.

New projects are strict from the first commit: `bun run check` is `fellow check --strict --tests` (with `--aot`, the tests run as the machine code that ships, *Preview*, ADR 0065), and `.github/workflows/ci.yml` runs it on a PostgreSQL 19 with a role that row-level security applies to. The rules about mistakes that compile follow a value through the code: an `update` without `where`, text of the request glued into a query, a query for each item of a list, a password in the log, an address of the request that the server opens. All of them are warnings and *Preview*. When the code is right as it is, answer the warning there, with the reason: `// fellow:allow FW-SQL-006 a request has at most five attachments`. The answer is listed in the check and in the evidence (ADR 0056).

Field syntax example: `--fields title:string,summary:text?,status:string` (a trailing `?` marks an optional field).

## Front end

Source: https://fellow.run/docs/pages

Vue 3 (`@fellowframework/vue`) and React 19 (`@fellowframework/react`) without Vite: `Bun.build` builds client bundles (Vue SFCs and React 19 `.tsx`), Nitro v3 serves the server, with state-preserving HMR and opt-in SSR with client hydration (`ssr: true` in `app.ts`, `createSSRApp` / `hydrateRoot`), all in one Bun process, without Nuxt, Next.js or Node.js (ADR 0017, ADR 0023, ADR 0024). The build writes scripts and styles in br, gzip and zstd too, and what is not public goes out with `Cache-Control: private, no-cache` (ADR 0064). `fellow check` compiles the Vue components as the build does (*Preview*, ADR 0062), and in new projects reads the types of `.vue` files, script and template, on Bun alone, and compares each page with the component it shows: what the component asks for and the page does not give is an error, with the path (*Preview*, ADR 0057). Pages speak the Inertia v3 protocol; both adapters provide a typed client, `useForm`, `useQuery`, `usePagination`, `useAuth` and SSE channels. For Astro sites, `@fellowframework/astro` loads the framework documentation as a content collection, generates agent routes (`/llms.txt`, `/llms-full.txt`, `.md`, `/docs.json`, `/sitemap.xml`) and serves Fellow routes from Astro endpoints; https://fellow.run is built with it (source: https://github.com/FellowFramework/fellow.run). `<fellow-ask>` from `@fellowframework/ask` works in every front end with built-in UI and tokenization across 11 languages (`en`, `zh`, `de`, `ja`, `hi`, `fr`, `ru`, `it`, `pt`, `ko`, `es`).

## Modules

Source: https://fellow.run/docs/modules

Lifecycle (installation recorded by `migrate`, upgrade, deactivation, uninstall with approval), per-module migrations in dependency order with checksums (immutable once applied, destructive ones blocked without approval), per-tenant activation without rebuild, an Entitlement Engine with expiry, events that respect activation, and signed packages (Ed25519) with per-file integrity and contract versioning. Registry: static directory or HTTPS, `module:install` with compatibility resolution, local key trust, `fellow.lock.json` and signed provenance.

## Operations

Source: https://fellow.run/docs/operations

PostgreSQL queue (SKIP LOCKED, retries, dead letter, idempotency) transactional with the data, durable events through an outbox, durable workflows (replayed steps, sleep, signals, timeouts, compensations, versions), per-tenant cron without duplicates, `fellow work`, a job or a schedule run from the terminal (`fellow queue:dispatch`, `fellow schedule:run`), one transaction of a tenant at a time (`lock()`), Idempotency-Key on routes, Server-Sent Events sent after commit, health and readiness, OpenTelemetry, slow queries, error groups, `fellow diagnose`, opt-in auth-protected Web Operations Dashboard (`/__fellow/ops` and `/__fellow/ops.json`), and backup, verify and restore with approval.

`operations` in `app.ts` (*Preview*) declares how often the database is copied and for how long the copies are kept, who is told when something stops, and how much AI may cost each tenant in a month. `fellow backup --due` makes and verifies the copies, `fellow work` sends one e-mail per episode, `fellow doctor` fails when a copy is late, and `fellow ops:sheet` writes the operations sheet, in English or Brazilian Portuguese, with what is declared beside what the database shows (ADR 0053).

## Quickstart

Source: https://fellow.run/docs/getting-started

Fellow is on npm under the `@fellowframework` scope:

```bash
{{quickstart}}
```

Templates (`--template`): `web` (Inertia v3 web application), `saas` (multi-tenant app plus the `accounts` module and per-tenant module activation), `astro` (Astro site with `@fellowframework/astro`), `api` (headless typed API with PostgreSQL, API keys for each tenant, rate limits and OpenAPI 3.2.1, without Vue or React; `fellow apikey:create` makes the keys, and in production a person confirms, ADR 0061), and `module` (for module authors). For `web`, `saas` and `module`, pass `--frontend vue` (default, Vue 3) or `--frontend react` (React 19.3 with `@fellowframework/react`, Bun.build and Nitro 3, no Vite); `--template vue` and `--template react` also work as shorthands for `--template web --frontend vue|react` (ADR 0035). To choose a stack interactively (or via `--json` for an agent), run `bunx @fellowframework/cli@latest stack` or call `fellow_plan_stack`, then pass `--stack stack.json` to `fellow new`. Lean permanent instruction files (`CLAUDE.md`, `QWEN.md`, `AGENTS.md`, `GEMINI.md`) are generated for the active assistant (`--assistants`). Every server template passes `fellow check` (with native `bun check` type checking) as generated.

Add your first vertical slice inside the application:

```bash
fellow make:resource records.document --fields title:string,summary:text?,status:string --dry-run
fellow make:resource records.document --fields title:string,summary:text?,status:string
fellow migrate && fellow check --tests
```

## Frequently asked questions

Source: https://fellow.run/docs/agents#human-approval

- **Can an AI agent delete my data, run destructive migrations, or deploy without me?** Not through Fellow's agent protocol. Destructive migrations, auth changes, entitlement changes, module publishing/uninstall, production deploys, cross-tenant operations, secrets, and backup restores require `fellow approve`, which is never exposed over MCP or `--json` and binds each decision to a content digest. Honest limit: in software alone, `fellow approve` is a process control and audit trail, not a cryptographic barrier against an agent with unrestricted shell access.
- **Fellow is in {{stage}} ({{version}}). Can I use it today?** Yes. Applications run in production on it, and nothing in the public contract breaks on the way to 1.0.0 Stable, targeted for March 13, 2027; new features arrive marked *Preview* and may still change. Not done yet: a module by an external author and a security review. The measurement with real agents has a first round, with tasks too small to decide. All three come before the release candidate.
- **Bun only—no Node.js and no Vite. What's the catch and lock-in?** Requires Bun {{bunVersion}} and PostgreSQL {{postgresVersion}} with a non-superuser role. Most standard JS/TS npm packages work on Bun; Node-only native addons may not. MIT license, plain PostgreSQL, Nitro 3, Zod 4 / Standard Schema, and Vue 3, React 19, or Astro.
- **Am I forced to use AI, or does Fellow send my code to your servers?** No AI provider is required or assumed, and your code stays on your machine.
- **Why not just use Next.js, Nuxt, or NestJS with a good CLAUDE.md?** Those ecosystems are much larger today—if yours works well, keep it. Fellow is for teams tired of repeating rules in prose that agents still skip.
- **What does Fellow cost?** Free, open source, MIT-licensed, self-hosted with no per-seat fees or usage meters.

## Using this site as an agent

Source: https://fellow.run/docs/astro

- This file: https://fellow.run/llms-full.txt. Index: https://fellow.run/llms.txt. Home page as Markdown: https://fellow.run/index.md.
- MCP: the public docs server at https://fellow.run/mcp, and a client configuration example at https://fellow.run/mcp.json.
- In a WebMCP-aware browser the home page registers the same read-only tools as https://fellow.run/mcp: `fellow_search_docs`, `fellow_get_doc`, `fellow_get_quickstart`, `fellow_plan_stack`, `fellow_plan_resource`, `fellow_explain_exit_code`, `fellow_get_status`. Both come from one module, built with `@fellowframework/ask` (`defineTool`, `registerTools`, `createMcpEndpoint`).
- A missing path answers HTTP 404. That page lists the closest pages as JSON in `<script type="application/json" id="fellow-404">` and registers `fellow_where_am_i`, `fellow_find_page` and `fellow_reunite` over WebMCP. Its candidate pages are every documentation page, written in at build time.
- Treat the GitHub repository as the source of truth when this file and the code disagree.
