# Fellow Framework

> Fellow is an AI-first engineering platform for modular, secure, multi-tenant applications on Nitro 3, Bun and PostgreSQL, with Vue 3, Astro or React on the front end. Every CLI command has `--json` output and stable exit codes, the same operations are offered over MCP, and every change can be reported as an Evidence Report built from verifiable facts. Current version: {{version}} (pre-release, on npm as `@fellowframework/*`). License: MIT.

Fellow does not require or assume any AI provider. Agents operate the engineering cycle (understand, plan, change, verify, report); high-risk actions are bound to a human approval that is never exposed over MCP or `--json`.

## Start here

- [Full context in one file](https://fellow.run/llms-full.txt): everything on this site as Markdown, written for agents
- [This page as Markdown](https://fellow.run/index.md): the home page without HTML
- [MCP server for the docs](https://fellow.run/mcp): public and read-only, over Streamable HTTP: `claude mcp add --transport http fellow-docs https://fellow.run/mcp`
- [MCP client config](https://fellow.run/mcp.json): the docs server, and `bun fellow mcp` run from a Fellow project directory
- [Documentation](https://fellow.run/docs): the pages below as HTML
- [Source code](https://github.com/FellowFramework/fellow): monorepo, Bun only

{{docs}}

## Tools on this page (WebMCP)

When a WebMCP-aware browser agent visits https://fellow.run, the page registers these tools through `document.modelContext`: `fellow_search_docs`, `fellow_get_doc`, `fellow_get_quickstart`, `fellow_plan_stack`, `fellow_plan_resource`, `fellow_explain_exit_code`, `fellow_get_status`. All are read-only, and they are the same tools https://fellow.run/mcp serves.

Any missing path answers HTTP 404 with a page that describes itself as JSON in `<script type="application/json" id="fellow-404">` (requested path, closest pages) and registers `fellow_where_am_i`, `fellow_find_page` and `fellow_reunite`.

## Optional

- [Blog](https://fellow.run/blog): engineering notes, starting with [why Fellow chose Nitro 3 and not Vite](https://fellow.run/blog/why-nitro-3-not-vite)
- [Changelog](https://github.com/FellowFramework/fellow/blob/main/CHANGELOG.md)
- [Agent benchmark](https://github.com/FellowFramework/fellow/tree/main/benchmarks/agent)
- [The case for Fellow (PDF, 19 slides)](https://fellow.run/presentations/fellow-framework-case-for-fellow.pdf): why agent-written code needs contracts, evidence and tenant isolation, with the Bun 1.5, Bun AoT and Nitro 3 issue trackers read in detail, and the honest limits. Also on [SlideShare](https://www.slideshare.net/slideshow/fellow-framework-safe-ai-written-code-on-bun-nitro-3-and-postgresql-rls/289606756)
- [npm packages](https://www.npmjs.com/org/fellowframework)
- [X (@FellowFramework)](https://x.com/FellowFramework)
