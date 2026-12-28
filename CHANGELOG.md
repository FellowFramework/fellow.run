# Changelog

Versions of the fellow.run site, in semantic versioning. The site is in the same stage as Fellow Framework: beta since
`1.0.0-beta.1`. Every push to `main` with a new version in `package.json` is tagged and released by `.github/workflows/release.yml`.

## 1.0.0-beta.22 (2026-12-28)

Built with Fellow Framework 1.0.0-beta.22.

### Changes

- The documentation covers Fellow 1.0.0-beta.22: `fellow fix --id FW-SQL-011` generates one `NNNN_foreign_key_indexes.sql` migration per owning module for unindexed foreign keys.

## 1.0.0-beta.21 (2026-12-28)

Built with Fellow Framework 1.0.0-beta.21.

### Changes

- The documentation covers Fellow 1.0.0-beta.21: `FW-SQL-011` flags unindexed foreign keys before parent deletes trigger sequential scans, AI tools support optional `witness` state binding with `approvedDigests` to prevent TOCTOU races (`409 ai.approval_state_changed`), and `assertReadOnlyQuery()` reuses the shared PostgreSQL lexical scanner.

## 1.0.0-beta.20 (2026-12-27)

Built with Fellow Framework 1.0.0-beta.20.

### Changes

- The documentation covers Fellow 1.0.0-beta.20: `FW-SECRET-001` scans application files before git is initialized, `FW-ROUTE-020` warns when a `tenant: 'required'` route accepts `tenant_id` or `tenantId` in `input.body`, and `FW-ROUTE-021` warns when a JSON route `output` exposes credential fields.

## 1.0.0-beta.19.1 (2026-12-26)

### Changes

- The version at the top of the home page opens the changelog of Fellow Framework.

## 1.0.0-beta.19 (2026-12-26)

Built with Fellow Framework 1.0.0-beta.19.

### Changes

- The documentation covers Fellow 1.0.0-beta.19: a reference that may point to a row of another tenant is found in the text of the migration, before it runs and without a database (ADR 0063).
- The reference for agents says that `fellow fix` mends it in the same file while the migration did not run.

## 1.0.0-beta.18 (2026-12-26)

Built with Fellow Framework 1.0.0-beta.18.

### Changes

- The documentation covers Fellow 1.0.0-beta.18: tests run as what ships, and the compiler makes the edits that an agent made one by one (ADR 0065).
- The reference for agents has `fellow rename`, and says that `fellow fix` writes the imports that are missing.

## 1.0.0-beta.17 (2026-12-26)

Built with Fellow Framework 1.0.0-beta.17.

### Changes

- The documentation covers Fellow 1.0.0-beta.17: a query of a tenant crosses the network once, and nothing answers beside the framework (ADR 0064).
- The reference for agents says what goes out with `Cache-Control: private`, and that the build compresses scripts and styles.

## 1.0.0-beta.16 (2026-12-26)

Built with Fellow Framework 1.0.0-beta.16.

### Changes

- The documentation covers Fellow 1.0.0-beta.16: PostgreSQL 19 is the minimum, and a reference between two tables stays in the tenant (ADR 0063).
- The reference for agents says that a foreign key goes around row-level security, and which command writes the migrations.

## 1.0.0-beta.15 (2026-12-26)

Built with Fellow Framework 1.0.0-beta.15.

### Changes

- The documentation covers Fellow 1.0.0-beta.15: the check compiles the screens, a component may take its props from a type of another file, and what applications did by hand has a function or a command (ADR 0062).
- The reference for agents says how to run a job or a schedule from the terminal, and how to let one transaction of a tenant at a time go on.

## 1.0.0-beta.14 (2026-12-26)

Built with Fellow Framework 1.0.0-beta.14.

### Changes

- The documentation covers Fellow 1.0.0-beta.14: what an agent leaves is checked before its turn ends (ADR 0060), and an API begins with keys and limits (ADR 0061).
- The commands that make an application say `@latest`, so the steps on this site run the version that they describe.
- The setup prompt no longer asks for `fellow skills:install`: `fellow new` already writes the skills.

## 1.0.0-beta.13 (2026-12-26)

Built with Fellow Framework 1.0.0-beta.13.

### Changes

- The documentation covers Fellow 1.0.0-beta.13: the first steps work as they are written (ADR 0059).
- The quickstart on this site and in `fellow_get_quickstart` has the steps of each template, and starts the database where there is one.
- `fellow_plan_stack` says when an answer has a name it does not know, where it was left out in silence.

## 1.0.0-beta.12 (2026-12-26)

Built with Fellow Framework 1.0.0-beta.12.

### Changes

- The documentation covers Fellow 1.0.0-beta.12: a run of the tests says what it did not see, and an upgrade says what the project has off.
- The reference for agents says that a contract test counts the routes it verified, and names what the others need.

## 1.0.0-beta.10 (2026-12-26)

Built with Fellow Framework 1.0.0-beta.10.

### Changes

- The documentation covers Fellow 1.0.0-beta.10: locks that hold while the application runs (ADR 0058).
- The reference for agents says how a role is taken away at once, how a change and its record are saved together, and why the tables belong to another role.

## 1.0.0-beta.9 (2026-12-25)

Built with Fellow Framework 1.0.0-beta.9.

### Changes

- The documentation covers Fellow 1.0.0-beta.9: the check goes on to the screen (ADR 0057).
- The reference for agents says that `.vue` files are type checked, and that each page is compared with the component it shows.

## 1.0.0-beta.8 (2026-12-25)

Built with Fellow Framework 1.0.0-beta.8.

### Changes

- The documentation covers Fellow 1.0.0-beta.8: mistakes that compile are said before they are merged (ADR 0056).
- The reference for agents says what the check reads now, and how a warning about code that is right is answered.

## 1.0.0-beta.7 (2026-12-25)

Built with Fellow Framework 1.0.0-beta.7.

### Changes

- The documentation covers Fellow 1.0.0-beta.7: the context of a request is read from the content of the project (ADR 0055).
- The reference for agents says what a context pack has and how it was measured.

## 1.0.0-beta.6 (2026-12-25)

Built with Fellow Framework 1.0.0-beta.6.

### Changes

- The documentation covers Fellow 1.0.0-beta.6: who gets in, what goes to production and what a tenant has wait for a person (ADR 0054).
- The reference for agents says which commands wait, and how a commit is approved for production.

## 1.0.0-beta.5 (2026-12-25)

Built with Fellow Framework 1.0.0-beta.5.

### Changes

- The documentation covers Fellow 1.0.0-beta.5: backup, alerts and the cost of AI declared in `app.ts`, and the operations sheet (ADR 0053).
- The pages say how an application declares its own operation.

## 1.0.0-beta.4 (2026-12-25)

Built with Fellow Framework 1.0.0-beta.4.

### Changes

- The documentation covers Fellow 1.0.0-beta.4: declared search and what kind of work a job does (ADR 0052).
- The pages list what an application may declare instead of writing, and say that the measurement with real agents has a first round.

## 1.0.0-beta.3 (2026-12-25)

Built with Fellow Framework 1.0.0-beta.3.

### Changes

- The documentation covers Fellow 1.0.0-beta.3: contracts checked with drawn values, and ids with a type of their own (ADR 0051).
- The pages say that a test written by `fellow make:contracts` calls the routes with values nobody chose.

## 1.0.0-beta.2 (2026-12-24)

Built with Fellow Framework 1.0.0-beta.2.

### Changes

- The documentation covers Fellow 1.0.0-beta.2: `fellow check` compares the queries, row types, routes and queue of an application with its database (ADR 0050).
- The pages say that the check reads the database too.

## 1.0.0-beta.1 (2026-12-24)

Built with Fellow Framework 1.0.0-beta.1.

### Changes

- The documentation covers Fellow 1.0.0-beta.1: Nitro 3 stable, what the beta promises, opening `fellow dev` on another device, and ADR 0049.
- The pages say what the beta means and what has not been validated yet, and take the stage from the framework manifest instead of repeating it.
- The article on Nitro 3 and Vite is updated: Nitro 3 is stable.
- The API behind the blog's sign-in and comments runs on Fellow 1.0.0-beta.1.

## 1.0.0-alpha.63 (2026-12-24)

Built with Fellow Framework 1.0.0-alpha.60.

### Changes

- The API behind the blog's sign-in and comments is compiled ahead of time with Bun, Fellow's default way to deliver an application. Its image carries the executable alone (137 MB instead of 261 MB), and the process starts with 8 MB of memory instead of 21 MB.

## 1.0.0-alpha.62 (2026-12-24)

Built with Fellow Framework 1.0.0-alpha.60.

### Changes

- The API behind the blog's sign-in and comments runs on Fellow 1.0.0-alpha.60 and Bun 1.5. It was still on 1.0.0-alpha.18 and Bun 1.4. Existing comments and sessions keep working.

## 1.0.0-alpha.61 (2026-12-23)

Built with Fellow Framework 1.0.0-alpha.60.

### Changes

- The documentation covers Fellow 1.0.0-alpha.60: `fellow build` works in projects that declare `contentMappers` in `tsconfig.json`.

## 1.0.0-alpha.60 (2026-12-23)

Built with Fellow Framework 1.0.0-alpha.59.

### Changes

- The documentation covers Fellow 1.0.0-alpha.59: single sign-on bound to the browser that started it, limits for forms, streaming from routes, HSTS and a Content-Security-Policy, tests in parallel, and ADRs 0047 and 0048.

## 1.0.0-alpha.59 (2026-12-22)

Built with Fellow Framework 1.0.0-alpha.58.

### Fixed

- The blog has a Menu button on narrow screens (up to 820px wide), where its links to the documentation, `llms.txt` and GitHub were hidden.
- The Menu of the documentation on narrow screens includes the links of its top bar: Blog, `llms.txt`, npm and GitHub.
- The top bar of the documentation fits phones: it was wider than the screen and cut the Menu button off.
- The closed agent view no longer casts a shadow on the right edge of the home page.

## 1.0.0-alpha.58 (2026-12-22)

Built with Fellow Framework 1.0.0-alpha.58.

### Changes

- The home page has a Menu button on phones and tablets (up to 1060px wide) that opens the section links, Docs and Blog, which were hidden there.

## 1.0.0-alpha.57 (2026-12-22)

Built with Fellow Framework 1.0.0-alpha.58.

### Changes

- The top navigation of the home page and of the documentation links to the [blog](https://fellow.run/blog), which was only reachable from the footer of the home page.

## 1.0.0-alpha.56 (2026-12-22)

Built with Fellow Framework 1.0.0-alpha.58.

### Changes

- Illustrated [Why Fellow Chose Nitro 3 and Not Vite](https://fellow.run/blog/why-nitro-3-not-vite) with five scenes of the Explorer and the Builder: one process, what happens inside it, AoT size, one database and a stack an agent can read. The first is also the card and the link preview.
- Fixed the blog card image, which was stretched and cropped.
- Posts accept `imageCaption` and `socialImage`, and the build check fails on a missing blog image.

## 1.0.0-alpha.55 (2026-12-22)

Built with Fellow Framework 1.0.0-alpha.58.

### Changes

- The blog is open: `/blog` and its posts are now indexable (own canonical, listed in `sitemap.xml`, no `X-Robots-Tag: noindex`) and linked from `llms.txt`.
- First post: [Why Fellow Chose Nitro 3 and Not Vite](https://fellow.run/blog/why-nitro-3-not-vite).
- The earlier concept post is no longer published. Unpublished posts now live in `content/drafts/`, and the build check fails if one is published.

## 1.0.0-alpha.54 (2026-12-22)

Built with Fellow Framework 1.0.0-alpha.58.

### Fixed

- The home page, `/index.md` and `/llms-full.txt` listed semantic search as not built, although it has shipped since Fellow 1.0.0-alpha.54. They now list it as working today: optional hybrid semantic context search (`fellow context --semantic`, opt-in embeddings with lexical fallback) and pgvector `vectorSearch()` under forced RLS. The "Not yet" list comes from the framework manifest, corrected in 1.0.0-alpha.58.
- Upgraded `@fellowframework/core`, `@fellowframework/astro`, `@fellowframework/ask`, and `@fellowframework/cli` to `1.0.0-alpha.58`.

## 1.0.0-alpha.53 (2026-12-20)

Built with Fellow Framework 1.0.0-alpha.57.

### Changes

- Upgraded `@fellowframework/core`, `@fellowframework/astro`, `@fellowframework/ask`, and `@fellowframework/cli` to `1.0.0-alpha.57`: docs now reflect Bun AoT as the default delivery profile (`fellow build`, Stack Advisor `aot-binary`, updated `deployment.md`, `operations.md`, `services.md`, `cli.md`, `upgrading.md`, and new [ADR 0046](/docs/adr/0046-bun-aot-default-delivery)).

## 1.0.0-alpha.52 (2026-12-20)

Built with Fellow Framework 1.0.0-alpha.56.

### Changes

- Registered the official X account (`https://x.com/FellowFramework`) across the footer (`rel="me noopener"`), `content/index.md`, `content/llms.md`, and structured data (`sameAs` on `Organization` and `SoftwareSourceCode`).
- Added full X/Open Graph metadata (`og:site_name`, `twitter:site`, `twitter:creator`, `twitter:title`, `twitter:description`, `twitter:image:alt`) and sharpened the home page title, meta description, and JSON-LD `keywords` for AI-agent-first framework search intent.

## 1.0.0-alpha.51 (2026-12-19)

Built with Fellow Framework 1.0.0-alpha.56.

### Changes

- Moved the hero kicker and `<h1>` back across the full top row (`grid-column: 1 / -1`) so the Fellows rise right up beside the body copy with no empty void above them, and fixed the split CTA button (`Copy setup prompt ▾`) CSS specificity so it renders as one seamless pill (`?v=1.0.0-alpha.51`).

## 1.0.0-alpha.50 (2026-12-19)

Built with Fellow Framework 1.0.0-alpha.56.

### Changes

- Restored the Explorer and Builder companions (`.duo`) in the hero back to their previous full size (`50/50` grid, `max-width: 600px` desktop / `440px` mobile, original hero padding and bottom alignment) with balanced headline sizing and bumped the `site.css` cache-buster (`?v=1.0.0-alpha.50`).

## 1.0.0-alpha.49 (2026-12-19)

Built with Fellow Framework 1.0.0-alpha.56.

### Changes

- Refactored the `fellow.run` home page around two audiences and clearer conversion for undecided visitors:
  - **Pain-first hero above the fold:** replaced the abstract slogan and tech-heavy kicker with *"Your AI writes code fast. Fellow keeps it safe."* and 3 concise human-readable benefits, plus a 1-line copyable CLI command for immediate syntax proof.
  - **Single primary dropdown CTA (`Copy setup prompt ▾`)** with tailored prompts for Any agent, Claude Code, Cursor / Codex, Gemini CLI / Antigravity, ChatGPT / Web agent, and direct `/llms.txt` / `/mcp` URLs, plus a **collapsed-by-default prompt preview** (`<details>`) so visitors can inspect what they copy.
  - **Progressive disclosure:** added a 3-step quick path (`#start-steps`) and moved `Two readers` / browser AI probe, protocol details, route contracts, and metrics below a clear **Under the hood** divider (`#hood`).
  - **Before vs. After + honest comparison + 4 starting points (`#compare`):** contrasts bloated context, correction loops, tenant leaks, and toolchain sprawl, names pre-1.0 ecosystem trade-offs honestly, and links `saas`, `api`, `web`, and `astro`.
  - **Objection-first FAQ (`#faq`) + `FAQPage` JSON-LD:** opens with `fellow approve` and its honest software-only shell limit, alpha maturity, Bun lock-in, AI/privacy stance, framework comparison, and MIT cost.
  - Added Astro explicitly to the `Works today` bullet in Status & Roadmap and synced `content/index.md`, `content/llms-full.md`, and `src/scripts/lost.js`.
  - Added cache-busting query strings (`?v=1.0.0-alpha.49`) to `site.css` and `landing.js`.

## 1.0.0-alpha.48 (2026-12-18)

Built with Fellow Framework 1.0.0-alpha.56.

### Changes

- Redesigned `/docs` overview to state the obvious up front: what Fellow is, the 4 concrete pillars of why it is
  AI-agent-first (fewer tokens, fewer retries, security enforced mechanically, AI inside your product), 4 project-type
  scenarios (`saas`, `api`, `web` Vue/React, `astro`), a 2-minute quickstart, and a 5-step reading path for newcomers.
- Updated to Fellow Framework `1.0.0-alpha.56`: `ai` moved out of **More** into **Build**, identifier underscores are
  preserved in doc cards and `/llms.txt` (`FELLOW_CACHE`, `fellow_jobs`), `getting-started` and `auth` open with
  plain-language intros, `ai.md` / `ADR 0045` use `fellow_audit_log`, and `vue` / `react` / `agents` link to
  `useAiStream`, `fellow simulate`, `db:explain`, `db:query`, and `context --semantic`.
- Added a beginner-friendly suggestion (`Why is Fellow AI-agent-first?`) to the Ask docs modal.

## 1.0.0-alpha.47 (2026-12-18)

Built with Fellow Framework 1.0.0-alpha.55 (includes 1.0.0-alpha.53, 1.0.0-alpha.54, and 1.0.0-alpha.55).

### Changes

- Updated to Fellow Framework `1.0.0-alpha.55`:
  - **Phase 1 (`alpha.53`)**: `/docs/ai` covers streaming AI (`agent.stream()`, `toSseResponse()`, Vue/React
    `useAiStream`), `/docs/cli` covers `fellow db:query` (112 commands + 24 MCP tools with `fellow_db_query`), and
    `ADR 0043` reflects `oven-sh/bun#51179` intentional typed-array wire behavior.
  - **Phase 2 (`alpha.54`)**: contract-graph expansion in `fellow context --pack`, optional `bun:sqlite` RRF hybrid
    embeddings (`fellow context --semantic`), and RLS-safe `vectorSearch()` / `buildVectorSearchSql()` (`pgvector#1089`).
  - **Phase 3 (`alpha.55`)**: `/docs/operations` documents the live interactive Operations Dashboard with bounded
    in-process metrics ring buffers (`node:diagnostics_channel`), inline SVG sparklines, `GET /__fellow/ops/stream`
    SSE, CSRF-protected `POST /__fellow/ops/action`, CSP script nonces, and tenant-scoped `ai.run` token aggregation
    from `fellow_audit_log`.

## 1.0.0-alpha.46 (2026-12-18)

Built with Fellow Framework 1.0.0-alpha.52.

### Changes

- Updated to Fellow Framework `1.0.0-alpha.52`: `/docs/ai` and `/docs/upgrading` document tool JSON Schema
  forwarding, atomic approval replay locks (`409 ai.approval_already_used`), `404` model failover, `usage.cost` /
  `usage.raw` + `AiRunError` partial usage, and structured `output` validation.

## 1.0.0-alpha.45 (2026-12-18)

Built with Fellow Framework 1.0.0-alpha.51 (includes 1.0.0-alpha.50 changes).

### Changes

- Updated to Fellow Framework `1.0.0-alpha.51`: publishes `/docs/ai` (`@fellowframework/core/ai`),
  `/docs/adr/0045-five-bets-to-surpass-laravel-ai-first`, `/docs/cli` (111 commands including `simulate`, `db:explain`,
  `ops:queries`, `ops:cancel`), `/docs/routes` (`openapi.include`/`exclude`), `/docs/vue` & `/docs/react`
  (`form.errorCode`), and `/docs/upgrading` (`alpha.50` and `alpha.51`).
- Manifest updated to 23 MCP tools (`fellow_simulate`, `fellow_db_explain`).

## 1.0.0-alpha.44 (2026-12-18)

Built with Fellow Framework 1.0.0-alpha.49.

### Changes

- Updated to Fellow Framework `1.0.0-alpha.49`: `/docs/conventions` documents `FELLOW_DB_QUERY_TIMEOUT_MS` and
  `query.cancel()` 503 timeouts, `/docs/services` covers atomic Redis `increx` with Lua fallback, `/docs/auth` notes
  that `make:auth --oidc` never derives `tenantId` directly from a token claim, `/docs/cli` includes
  `fellow check --tests --parallel`, and `/docs/upgrading` records the release.

## 1.0.0-alpha.43 (2026-12-18)

Built with Fellow Framework 1.0.0-alpha.48.

### Changes

- Updated to Fellow Framework `1.0.0-alpha.48`: `/docs/deployment` describes the ahead-of-time build profile and
  `--trim`, `/docs/upgrading` and `/docs/astro` say `fellow check` runs `bun check`, and
  `/docs/adr/0044-bun-check-default-and-aot-profile` records both decisions.

## 1.0.0-alpha.42 (2026-12-18)

Built with Fellow Framework 1.0.0-alpha.47, on Bun 1.5.

### Changes

- Updated to Fellow Framework `1.0.0-alpha.47`, which requires Bun 1.5: `/docs/upgrading`, `/docs/getting-started`,
  `/docs/deployment`, `/docs/diagnostics` (`FW-ENV-009`) and the new `/docs/adr/0043-bun-1-5-minimum`.
- The site itself now requires Bun 1.5 (`engines.bun`) and is built and checked on Bun 1.5.0 in CI.

## 1.0.0-alpha.41 (2026-12-18)

Built with Fellow Framework 1.0.0-alpha.46.

### Changes

- Updated to Fellow Framework `1.0.0-alpha.46`: `/docs/upgrading`, `/docs/database`, `/docs/operations`, `/docs/pages`
  and `/docs/diagnostics` describe the fixes to migration analysis, approvals, the typed client and page errors.

## 1.0.0-alpha.40 (2026-12-17)

Built with Fellow Framework 1.0.0-alpha.45.

### Changes

- Updated to Fellow Framework `1.0.0-alpha.45`: `/docs/agents` describes `fellow inspect` and the MCP tool
  `fellow_types`, `/docs/astro` and `/docs/vue` say what TypeScript 7.1 checks in each front-end, and ADR 0042 records
  the decision and the measurements.
- The site is type checked with the stable TypeScript 7.1.2 (it was the release candidate).

## 1.0.0-alpha.39 (2026-12-17)

Built with Fellow Framework 1.0.0-alpha.44.

### Changes

- Updated to Fellow Framework `1.0.0-alpha.44`: `/docs/services`, `/docs/operations` and `/docs/deployment` explain the
  cache, the rate limits and the real-time channels that several processes share through PostgreSQL, with Redis, Valkey
  or KiviDB as options, and ADR 0041 records why.

## 1.0.0-alpha.38 (2026-12-17)

Built with Fellow Framework 1.0.0-alpha.43.

### Changes

- Updated to Fellow Framework `1.0.0-alpha.43`: `/docs/deployment` explains the shutdown of the web process and
  `server.idleTimeout`, `/docs/operations` says that idempotency keys belong to a tenant, and ADR 0039 records why.

## 1.0.0-alpha.37 (2026-12-15)

Built with Fellow Framework 1.0.0-alpha.42.

### Changes

- Added "The case for Fellow", a 19-slide presentation, as a crawlable PDF at
  `/presentations/fellow-framework-case-for-fellow.pdf` (served inline), linked from the home page footer and
  from `llms.txt`, together with its SlideShare copy.

## 1.0.0-alpha.36 (2026-12-13)

Built with Fellow Framework 1.0.0-alpha.42.

### Changes

- Updated to Fellow Framework `1.0.0-alpha.42`: `/docs/agents` ("Context budget") and ADR 0038 qualify the MCP
  context cost with a first real-agent benchmark run (Claude Code defers MCP tool definitions).

## 1.0.0-alpha.35 (2026-12-13)

Built with Fellow Framework 1.0.0-alpha.41.

### Changes

- Updated to Fellow Framework `1.0.0-alpha.41`: the `PreToolUse` hook reads commands with a shell reader; ADR 0038's
  amendment and `/docs/upgrading` describe the fix.

## 1.0.0-alpha.34 (2026-12-13)

Built with Fellow Framework 1.0.0-alpha.40.

### Changes

- Updated to Fellow Framework `1.0.0-alpha.40`: `/docs/agents` says the `PreToolUse` hook also catches the shell
  forms of the actions it gates and that hooks are defense in depth, not a boundary; ADR 0038 gains its amendment;
  `/docs/upgrading` has the 1.0.0-alpha.40 notes.

## 1.0.0-alpha.33 (2026-12-13)

Built with Fellow Framework 1.0.0-alpha.39.

### Changes

- Updated to Fellow Framework `1.0.0-alpha.39`: `/docs/agents` gains "Context budget" (`fellow agent:budget`) and the
  shell-only harness note on approvals, `/docs/cli` lists `fellow agent:budget`, `/docs/diagnostics` adds
  `FW-RUNTIME-001`, and ADR 0038 (harness-independent guarantees and measured agent context) is published under
  `/docs/adr`. `/docs.json`, `/llms-full.txt` and `/mcp` follow.

## 1.0.0-alpha.32 (2026-12-12)

Built with Fellow Framework 1.0.0-alpha.38.

### Changes

- Updated to Fellow Framework `1.0.0-alpha.38` with Nitro bumped to `3.0.261211-rc` across `/docs/getting-started`,
  `/docs/dependencies`, `/docs/upgrading`, `/docs.json`, `/llms-full.txt`, and `/mcp`.

## 1.0.0-alpha.31 (2026-12-10)

Built with Fellow Framework 1.0.0-alpha.37.

### Changes

- Updated to Fellow Framework `1.0.0-alpha.37`.
- **Clickable documentation links in Ask docs (`<fellow-ask>`):** search results in both the `/docs` modal and the home
  page now link directly to the matching `/docs/<topic>#<section>` page and anchor (both in fallback passages and in
  on-device model citations), closing the docs dialog automatically on navigation.
- Added `Source:` links to every overview section in `llms-full.md` and verified in `scripts/check-build.ts` that every
  section in `/llms-full.txt` carries a valid documentation URL.
- **Complete CLI command & option reference:** `/docs/cli` now documents all 105 CLI commands (plus `help` and
  `version`) with full usage signatures and every option, alongside `/docs/agents`, `/docs/knowledge` and
  `/docs/upgrading` updates for `fellow approve` (zero-arg batch review, `<task>` shorthand, `approve list`) and
  `fellow approvals --pending` / `--all`.

## 1.0.0-alpha.30 (2026-12-09)

Built with Fellow Framework 1.0.0-alpha.36.

### Changes

- Updated to Fellow Framework `1.0.0-alpha.36` (55 validator rules including `FW-MIG-006`, 60 Markdown docs including ADR 0037).
- Updated `llms-full.txt` to list `make:migration`, `defineRoute({ contentType })`, `after-input` middleware and `trailingSlash`.
- Changed documentation: `/docs/routes`, `/docs/pages`, `/docs/conventions`, `/docs/modules`, `/docs/database`,
  `/docs/deployment`, `/docs/testing`, `/docs/cli`, `/docs/diagnostics`, `/docs/agents`, `/docs/upgrading` and new ADR 0037.

## 1.0.0-alpha.29 (2026-12-09)

Built with Fellow Framework 1.0.0-alpha.35.

### Changes

- Updated to Fellow Framework `1.0.0-alpha.35`.
- Changed documentation: `/docs/agents` and `/docs/upgrading` now document the `[y/N]` interactive confirmation in
  `fellow approve` and `fellow registry:trust` and canonical task prefix resolution (`0037` / `37`).

## 1.0.0-alpha.28 (2026-12-09)

Built with Fellow Framework 1.0.0-alpha.34.

### Changes

- Updated to Fellow Framework `1.0.0-alpha.34` and updated `llms-full.txt` to document pre-auth IP rate limiting,
  hardened `userinfoBearer`, built-in `apiKeyBearer`, `/__fellow/openapi.json` and `SameSite`/`Partitioned` sessions.
- Changed documentation: `/docs/auth` (`userinfoBearer` negative cache & per-IP `failureLimit`, `apiKeyBearer` /
  `createApiKey` / `revokeApiKey` / `rotateApiKey`, `session` cookie options), `/docs/routes` (pre-auth `rateLimit`
  phase, `security.frameAncestors`, production `/__fellow/openapi.json`), `/docs/testing` (`make:isolation` without
  factories and `checkIsolation({ module })`), `/docs/tenancy`, `/docs/agents`, `/docs/upgrading` and new ADR 0036.

## 1.0.0-alpha.27 (2026-12-09)

Built with Fellow Framework 1.0.0-alpha.33.

### Changes

- Updated to Fellow Framework `1.0.0-alpha.33`.
- Updated site copy, `llms-full.txt`, `index.md`, and 404 hints from OpenAPI 3.1 to OpenAPI 3.2.1 and from six
  templates to five canonical templates (`web`, `saas`, `astro`, `api`, `module`) with `--frontend vue|react`.
- Added optional `frontend` (`vue` | `react`) argument to `fellow_get_quickstart` over `/mcp` and WebMCP.
- Changed documentation: `/docs/vue`, `/docs/react`, `/docs/astro`, `/docs/getting-started`, `/docs/cli`,
  `/docs/routes`, `/docs/diagnostics` (`FW-ENV-006`, `FW-ENV-007`, `FW-CLI-070`), `/docs/upgrading`, ADR 0003,
  ADR 0022, ADR 0023 and new ADR 0035.

## 1.0.0-alpha.26 (2026-12-09)

Built with Fellow Framework 1.0.0-alpha.32.

### Changes

- Updated to Fellow Framework `1.0.0-alpha.32`. Changed documentation: `/docs/auth` adds external Bearer
  authenticators (`bearer` in `app.ts`, `jwksBearer`, `userinfoBearer`); `/docs/routes` clarifies `bearer` vs
  `signature: 'external'`; `/docs/testing` notes `app.call()` header auth; `/docs/agents` documents code-level
  `auth.change` approval triggers; ADR 0034 added; `/docs/upgrading` has the `1.0.0-alpha.32` notes.

## 1.0.0-alpha.25 (2026-12-08)

Built with Fellow Framework 1.0.0-alpha.31.

### Changes

- Updated to Fellow Framework `1.0.0-alpha.31`. Changed documentation: `/docs/services` says `smtpChannel` sends to
  `Name <address>` when the recipient has a name; `/docs/upgrading` has the `1.0.0-alpha.31` notes.

## 1.0.0-alpha.24 (2026-12-08)

Built with Fellow Framework 1.0.0-alpha.30.

### Changes

- Updated to Fellow Framework `1.0.0-alpha.30`. Changed documentation: `/docs/agents` (small changes with
  `task:new --module --test`, plans judged against the start of the task, `verifiedBy` files, the compact baseline);
  `/docs/diagnostics` (FW-TASK-005 reworded, FW-TASK-007); `/docs/cli` (field types table with `strings`, `uuids` and
  `json`, `make:route --permission`, `make:page` names, `task:new` options); `/docs/services` (`temporaryUrl` with
  `cache: false`, mail `replyTo`, `from`, `headers` and attachments); `/docs/testing` (`testIdentity` name, tenants
  left by tests); `/docs/routes`, `/docs/vue`, `/docs/react`; ADR 0031 amended and ADR 0033 added; `/docs/upgrading`
  has the `1.0.0-alpha.30` notes.

## 1.0.0-alpha.23 (2026-12-08)

Built with Fellow Framework 1.0.0-alpha.29.

### Changes

- Updated to Fellow Framework `1.0.0-alpha.29`. Changed documentation: `/docs/operations` explains that a schedule's
  payload is checked against the job's schema when the file loads, and what `make:schedule` refuses; `/docs/cli`
  says so in the `make:schedule` row; `/docs/upgrading` has the `1.0.0-alpha.29` notes.

## 1.0.0-alpha.22 (2026-12-08)

Built with Fellow Framework 1.0.0-alpha.28.

### Changes

- Updated to Fellow Framework `1.0.0-alpha.28`. New and changed documentation: `/docs/services` explains how a stored
  file reaches the browser with `storage.temporaryUrl` on every disk (headers, caching, limits); `/docs/routes` has
  public routes (`make:route --public`) and why files are not route responses; `/docs/operations` and
  `/docs/tenancy` describe the daily retention in `fellow work`; `/docs/cli` lists `--public`, `--tenants`
  and `--table`; ADRs 0031 and 0032; `/docs/upgrading` has the `1.0.0-alpha.28` notes, starting with the retention
  warning.

## 1.0.0-alpha.21 (2026-12-08)

Built with Fellow Framework 1.0.0-alpha.27.

### Changes

- Updated to Fellow Framework `1.0.0-alpha.27`. `/docs/upgrading` now has the `1.0.0-alpha.27` notes: `fellow task:new`
  numbers a task after the highest one, so numbers are never repeated.

## 1.0.0-alpha.20 (2026-12-08)

Built with Fellow Framework 1.0.0-alpha.26.

### Changes

- Updated to Fellow Framework `1.0.0-alpha.26`. `/docs/upgrading` now has the `1.0.0-alpha.26` notes: page tests
  written by `fellow make:page` pass when `app.ts` sets `loginPath`.

## 1.0.0-alpha.19 (2026-12-07)

Built with Fellow Framework 1.0.0-alpha.25.

### Changes

- Updated to Fellow Framework `1.0.0-alpha.25`. `/docs` now covers stylesheet fonts written as hashed files instead
  of inlined `data:` URLs and what `fellow dev` serves (`/docs/conventions`), the one-year immutable cache for
  `/_fellow/*` (`/docs/deployment`, ADR 0030) and the `1.0.0-alpha.25` upgrade notes.

## 1.0.0-alpha.18 (2026-12-07)

Built with Fellow Framework 1.0.0-alpha.24.

### Changes

- Updated to Fellow Framework `1.0.0-alpha.24`. `/docs` now covers the client IP read from the right of
  `X-Forwarded-For` with `FELLOW_TRUST_PROXY` counting proxies (`/docs/routes`, `/docs/deployment`, ADR 0029), the
  5-second event stream pulse (`/docs/operations`), root-relative stylesheet URLs for files in `public/`
  (`/docs/conventions`), `FW-BUILD-001` (`/docs/diagnostics`), task evidence ignoring build output (`/docs/agents`)
  and the `1.0.0-alpha.24` upgrade notes.

## 1.0.0-alpha.17 (2026-12-07)

Built with Fellow Framework 1.0.0-alpha.23.

### Changes

- Updated to Fellow Framework `1.0.0-alpha.23`. `/docs` now covers `fellow make:auth --oidc` adding the OIDC variables
  to `.env.example` (`/docs/auth`), `fellow dev` regenerating `src/fellow.gen.ts` for new page components
  (`/docs/vue`, `/docs/react`) and the `1.0.0-alpha.23` upgrade notes.

## 1.0.0-alpha.16 (2026-12-07)

Built with Fellow Framework 1.0.0-alpha.22.

### Changes

- Updated to Fellow Framework `1.0.0-alpha.22` (through `1.0.0-alpha.19`, `1.0.0-alpha.20` and `1.0.0-alpha.21`). `/docs`
  now covers `fellow doctor` validating each module's `config.ts`, the HTML 404 page and `errorPage` in `app.ts`
  (`/docs/pages`, ADR 0028), `config.reset()` in tests (`/docs/testing`), repeated `fellow token` flags,
  `FW-UPG-003` and the `1.0.0-alpha.22` upgrade notes.

## 1.0.0-alpha.15 (2026-12-07)

Built with Fellow Framework 1.0.0-alpha.18.

### Changes

- Updated to Fellow Framework `1.0.0-alpha.18`:
  - Built-in cross-lingual query expansion in `@fellowframework/ask` (Portuguese, Spanish, French, German, Italian, Russian, Chinese, Japanese, and Korean → English technical terms) and default retrieval limit of 5 sections so questions like "Qual é a versão suportada do postgresql?" accurately retrieve version, PostgreSQL 19, and `pgvector` sections.
  - Explicit supported versions and AI-native `pgvector` (`pgvector/pgvector:pg19` + forced RLS + HNSW) documentation in `/docs/database`, `/docs/getting-started`, `/docs/dependencies`, and `/llms-full.txt`.
- Added on-device `<fellow-ask>` directly inside `/docs` (`Ask docs` / `⌘K` modal + sidebar inline trigger) and upgraded the `/docs` sidebar filter to match titles, descriptions, headings, and body terms (such as `postgresql 19` and `pgvector`).
- Fixed `src/scripts/home-ask.ts` to use `extraStopWords` instead of overriding `@fellowframework/ask`'s multilingual stop-word list.

## 1.0.0-alpha.14 (2026-12-06)

Built with Fellow Framework 1.0.0-alpha.17.

### Changes

- Updated to Fellow Framework `1.0.0-alpha.17`:
  - 5-layer AI-agent architecture for Antigravity and Claude Code (`.agents/` + `.claude/` scoped rules, 8 official skills with negative triggers, deterministic `fellow hook` `PreToolUse`/`Stop` gates, isolated verifier/security/docs subagents, `fellow agent:setup`, `fellow agent:check`, and `fellow_agent_check` — 20 MCP tools total, ADR 0027).
  - Compact 1-line JSON by default across CLI `--json`, stdio `fellow mcp`, `/mcp` (`createMcpEndpoint`), and WebMCP.
  - `@fellowframework/core/edge` (Google OIDC + GitHub OAuth 2.0 PKCE + CSRF), PostgreSQL 19 `createPostgresCommentStore` + `ensureCommentsSchema`, `<fellow-comments>` (`@fellowframework/ask/comments`), and `noindexPrefixes` in `@fellowframework/astro/headers` (ADR 0026).
  - Zero-install semantic search roadmap (ADR 0025).
- Launched the pre-1.0 engineering blog (`/blog`, strictly `noindex, nofollow` and excluded from `sitemap.xml` while `/` and `/docs*` stay indexable) with the first concept article (`/blog/fellow-key-concept`, SEO/AEO/GEO structured with JSON-LD `TechArticle`, `BreadcrumbList`, and `FAQPage`, self-hosted WebP imagery, and `<fellow-comments>`).
- Added native Bun + `@fellowframework/core` + PostgreSQL 19 blog API backend (`api/server.ts`, `api/Dockerfile`, `migrations/0001_blog_comments.sql`) behind the same-origin Cloudflare Worker proxy (`worker/blog-api.ts`, degrading cleanly when `FELLOW_API_URL` is not configured).
- Dogfooded layered `.agents/` and `.claude/` rules, `site-verifier`, and deterministic `fellow hook` gates in this repository.

## 1.0.0-alpha.13 (2026-12-05)

Built with Fellow Framework 1.0.0-alpha.16.

### Changes

- Updated to Fellow Framework `1.0.0-alpha.16`: opt-in SSR with hydration for both React 19.3 (`@fellowframework/react/ssr`)
  and Vue 3 (`@fellowframework/vue/ssr`), 11-language + 1-hop AST `fellow context` and `<fellow-ask>`, auth-protected
  Web Operations Dashboard (`/__fellow/ops`, `/__fellow/ops.json`), compact-JSON `fellow mcp`, automatic TypeScript 7.1
  `contentMappers` detection in `fellow check`, ADR 0024, and refreshed framework documentation across `/docs/*`.
- Upgraded site type checking to TypeScript 7.1 RC (`typescript@7.1.1-rc`) with `@astrojs/ts-content-mapper`
  (`bun run check` runs `astro sync` + Go-native `tsc --noEmit --runExternalCode`).
- Updated `content/home.html`, `content/llms-full.md`, `src/pages/docs/index.astro` and `README.md` to match
  `1.0.0-alpha.16` (removing stale pre-SSR parenthetical and obsolete route file references).

## 1.0.0-alpha.12 (2026-12-05)

Built with Fellow Framework 1.0.0-alpha.15.

### Changes

- Updated to Fellow Framework `1.0.0-alpha.15`: first-class `@fellowframework/react` Inertia v3 adapter, native `bun check`
  type checking, live `fellow dev:status` / `fellow_dev_status`, read-only PostgreSQL 19 `fellow schema` / `fellow_schema`,
  updated `/docs/react`, `/docs/pages`, `/docs/cli`, `/docs/agents`, `/docs/adr/0023-react-inertia-native-typecheck-and-runtime-mcp`
  and `llms-full.txt`.
- Updated the React card on `/docs` to reflect first-class Inertia v3 support.

## 1.0.0-alpha.11 (2026-12-05)

Built with Fellow Framework 1.0.0-alpha.14.

### Changes

- Updated to Fellow Framework `1.0.0-alpha.14` (validated React 19.3 `^19.3.1` support in `fellow dev` and `fellow build`,
  updated `/docs/react`, `/docs/pages`, `/docs/getting-started`, ADR 0022 and `llms-full.txt`).

## 1.0.0-alpha.10 (2026-12-05)

Built with Fellow Framework 1.0.0-alpha.13.

### Changes

- Added `fellow_plan_stack` to `/mcp` and WebMCP (7 read-only tools total), backed by `@fellowframework/core/stack`.
- Updated the "Hand it to your agent" prompt so coding agents interview the user with `fellow_plan_stack` / `fellow stack`
  before scaffolding with `fellow new --stack`.
- Upgraded default database references across the site and docs to PostgreSQL 19 (from `FELLOW_MANIFEST`) and added
  `astro`, `react` and `api` template coverage plus assistant-aware instruction files (`CLAUDE.md`, `QWEN.md`, `AGENTS.md`,
  `GEMINI.md`).

## 1.0.0-alpha.9 (2026-12-04)

Built with Fellow Framework 1.0.0-alpha.12.

### Changes

- Updated to Fellow Framework `1.0.0-alpha.12` (`/docs/pages` is now titled "Pages" with a Front ends overview for
  Vue 3, Astro and React).

## 1.0.0-alpha.8 (2026-12-04)

Built with Fellow Framework 1.0.0-alpha.11.

### Changes

- Removed the standalone "Vue 3" highlight from the home page hero kicker (`MIT · Bun · Nitro 3 · PostgreSQL`), since
  Fellow works with Vue, Astro and React.

## 1.0.0-alpha.7 (2026-12-04)

Built with Fellow Framework 1.0.0-alpha.11.

### Changes

- **Zero hand-copied framework facts:** exit codes, packages, requirements, templates, quickstart commands, `fellow mcp`
  tools, Architecture Validator rule count, approval actions and the "not yet" list now come from the manifest shipped
  inside `@fellowframework/core` (`virtual:fellow` and `/docs.json`), replacing the hardcoded copies in
  `src/agent/tools.ts`, `content/home.html`, `content/llms-full.md`, `content/index.md` and `src/pages/docs/index.astro`.
- **Generated agent routes and Markdown `Link` headers:** `fellow()` from `@fellowframework/astro` now generates
  `/llms.txt`, `/llms-full.txt`, `/docs/[...slug].md`, `/docs.json`, `/sitemap.xml` and `/index.md`, removing those
  six hand-written route files from `src/pages/`. `worker/index.ts` uses `applyAgentHeaders` from
  `@fellowframework/astro/headers` so every `/docs/*` HTML page also sends `Link: </docs/...md>; rel="alternate"`.
- **Browser capability probe via `@fellowframework/ask`:** `src/scripts/home-agent.ts` calls `capabilities()` from
  `@fellowframework/ask` and `public/assets/landing.js` only renders the chips, without touching `LanguageModel`,
  `Translator`, `Summarizer` or `LanguageDetector` directly.
- **Typo-tolerant 404 search via `@fellowframework/ask`:** `src/scripts/lost.js` uses `createIndex` from
  `@fellowframework/ask` instead of its own Levenshtein implementation.
- **Automated content verification in the build:** `scripts/check-build.ts` runs `fellow docs:check` against the built
  site pages (`dist/index.html`, `dist/index.md`, `dist/llms.txt`, `dist/llms-full.txt`), verifies no unexpanded
  placeholders remain and checks that no external Google Fonts requests exist.
- **Self-hosted fonts:** Inter, JetBrains Mono and Plus Jakarta Sans variable `.woff2` files are served from
  `public/assets/fonts/` with immutable caching, removing all requests to `fonts.googleapis.com` and `fonts.gstatic.com`.

## 1.0.0-alpha.6 (2026-12-04)

Built with Fellow Framework 1.0.0-alpha.10.

### Features

- **A new 404 page:** the Explorer is lost and the person drags it back to the Builder (or presses Enter, or
  "Reunite them"); they celebrate and the page offers the closest pages to the missing path. Every documentation
  page is a candidate, written in at build time from the docs collection. Hints for common guesses (`/mcp/...`,
  `/api`, `/docs/...`, `/npm`, `/wp-admin`, ...), a small shell (`help`, `fellow doctor`, `fellow mcp`, `cat
  llms.txt`, ...) and a reactive dot field. Respects `prefers-reduced-motion`.
- For agents, the 404 describes itself as JSON in `<script type="application/json" id="fellow-404">`, registers
  `fellow_where_am_i`, `fellow_find_page` and `fellow_reunite` through `@fellowframework/ask`, and offers
  `fellow.help()` in the console.
- The home page also offers `fellow_get_doc` to browser agents: six tools, the same ones `/mcp` serves.

### Changes

- **Built with Fellow, end to end.** The site's tools for agents are written once (`src/agent/tools.ts`, with
  `defineTool`), registered on the pages with `registerTools` and served at `/mcp` with `createMcpEndpoint` from
  `@fellowframework/ask/mcp` (official MCP SDK v2), replacing the hand-written JSON-RPC server and the second copy of
  the tools in the home page script. The 404 page is an Astro page in the site layout, not a static file.
- `/mcp` validates arguments against each tool's schema and refuses what does not match (it used to adjust them);
  objects come back also as `structuredContent`; clients of the 2025 protocol revisions get one-event SSE answers.
- `public/assets/page.js` is now `landing.js` (agent view, capability probe, the eyes), so browsers do not keep the
  old script with its own tools.
- The home page counts 16 MCP tools in `fellow mcp`, and its "copy for your agent" prompt starts from npm.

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
