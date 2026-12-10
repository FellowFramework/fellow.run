# Fellow — Never build alone.

The AI-first engineering platform on Bun, Nitro 3 and PostgreSQL, with Vue 3, Astro or React on the front end. Every command speaks JSON, every change carries evidence, and the risky ones wait for a person.

Version {{version}} · **1.0.0 Stable launches March 13, 2027** (https://github.com/FellowFramework/fellow/blob/main/ROADMAP.md) · MIT · Bun only · npm: `@fellowframework/*` · Docs: https://fellow.run/docs · https://github.com/FellowFramework/fellow

## This page has two readers

You, and the agent working with you. Both get the same facts:

- `/llms.txt` — index for agents
- `/llms-full.txt` — the whole site as one Markdown file
- `/index.md` — this page
- `/mcp` — public, read-only MCP server for the docs (Streamable HTTP)
- `/mcp.json` — MCP client config for the docs server and for `bun fellow mcp`
- WebMCP tools on the page, the same ones `/mcp` serves: `fellow_search_docs`, `fellow_get_doc`, `fellow_get_quickstart`, `fellow_plan_stack`, `fellow_plan_resource`, `fellow_explain_exit_code`, `fellow_get_status` (read-only)

## The cycle

1. **Understand** — `fellow context <terms> --pack`: minimal context with file, line range and hash.
2. **Plan** — `fellow task:new` then `fellow task:check`: a plan that is complete and traceable, or a `FW-TASK-*` diagnostic.
3. **Change** — `fellow make:* --dry-run`, then apply: deterministic, idempotent generators.
4. **Verify** — `fellow check --tests`: architecture, types and tests, failures classified.
5. **Report** — `fellow task:evidence`: an Evidence Report from verifiable facts, never from what the agent says.
6. **Approve** — `fellow approve`: a person, in a terminal. Never over MCP or `--json`.

## Agents propose. People approve.

Exit codes are public API: {{exitCodesInline}}.

The MCP server of an application (`fellow mcp`) offers {{mcpToolCount}} tools. It does not expose {{mcpNeverExposed}}, and logs every call.

## Contracts the pipeline enforces

`defineRoute` declares authentication, permission, tenant, input and output; the pipeline enforces them and Nitro routes. OpenAPI 3.2.1, JSON Schema and the typed client come from the same contract. Tenants are isolated twice: scoped queries and forced row-level security. The Architecture Validator checks {{validatorRuleCount}} rules with stable ids and suggested fixes.

## Status & Roadmap — 1.0.0 Stable on March 13, 2027

**Save the date: Fellow Framework 1.0.0 Stable launches on March 13, 2027!** Every release from {{version}} onward sharpens the contracts, diagnostics and agent workflow for launch day — follow the full countdown in the [Roadmap](https://github.com/FellowFramework/fellow/blob/main/ROADMAP.md).

Works today: contracts, multi-tenancy, modules, operations, the agent toolchain, templates ({{templates}}) with `--frontend vue|react`. Not yet: {{notYetLower}}.

## Start

```bash
{{quickstartShort}}
```

Documentation: https://fellow.run/docs (each page also as Markdown, listed in https://fellow.run/llms.txt)
Full context: https://fellow.run/llms-full.txt
