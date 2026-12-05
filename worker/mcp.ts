// https://fellow.run/mcp: a public, read-only MCP server for agents that are not inside a Fellow project yet. It is
// `createMcpEndpoint` from @fellowframework/ask/mcp serving the site's tools (src/agent/tools.ts), the same ones
// the pages register through WebMCP. A Fellow application has its own server: `bun fellow mcp` (stdio).
import { createIndex, type SectionIndex } from '@fellowframework/ask'
import { createMcpEndpoint, type McpEndpoint } from '@fellowframework/ask/mcp'
import { SITE, siteTools, type DocsIndex } from '../src/agent/tools'

export interface McpEnv {
  ASSETS: { fetch(request: Request | string): Promise<Response> }
}

const INSTRUCTIONS =
  'Documentation and Stack Advisor of Fellow Framework, an AI-first TypeScript framework on Bun, Nitro 3 and PostgreSQL. ' +
  'When helping someone start a new project, call fellow_plan_stack first to interview them in plain language and assemble a validated StackBlueprint. ' +
  'Search the docs with fellow_search_docs, read a page with fellow_get_doc, and get quickstart commands with fellow_get_quickstart. ' +
  'Inside a Fellow application, use its own MCP server instead: `bun fellow mcp`, declared in the project .mcp.json.'

// One index per Worker instance: the assets only change with a deploy, which starts new instances.
let docsIndex: Promise<DocsIndex> | null = null
let searchIndex: Promise<SectionIndex> | null = null
const endpoints = new WeakMap<McpEnv, McpEndpoint>()

const asset = async (env: McpEnv, path: string) => {
  const response = await env.ASSETS.fetch(new Request(`${SITE}${path}`))
  if (!response.ok) throw new Error(`${path} answered ${response.status}`)
  return response
}
const loadDocs = (env: McpEnv) => (docsIndex ??= asset(env, '/docs.json').then((response) => response.json() as Promise<DocsIndex>))
const loadSearch = (env: McpEnv) => (searchIndex ??= asset(env, '/llms-full.txt').then(async (response) => createIndex(await response.text())))

/** For tests: forget what was loaded from the assets. */
export function resetIndexes(): void {
  docsIndex = null
  searchIndex = null
}

function endpointFor(env: McpEnv): McpEndpoint {
  let endpoint = endpoints.get(env)
  if (!endpoint) {
    const tools = siteTools({
      index: () => loadDocs(env),
      page: async (id) => (await asset(env, `/docs/${id}.md`)).text(),
      search: { search: async (query, limit) => (await loadSearch(env)).search(query, limit) },
    })
    endpoint = createMcpEndpoint({ name: 'fellow-docs', title: 'Fellow Framework docs', version: async () => (await loadDocs(env)).version, instructions: INSTRUCTIONS, tools })
    endpoints.set(env, endpoint)
  }
  return endpoint
}

/** Requests above this size are refused before they are read. */
export const MAX_BODY = 64 * 1024

export function handleMcp(request: Request, env: McpEnv): Promise<Response> {
  if (Number(request.headers.get('content-length') ?? 0) > MAX_BODY) return Promise.resolve(new Response('Request too large.\n', { status: 413 }))
  return endpointFor(env).fetch(request)
}
