// https://fellow.run/mcp: a public, read-only MCP server over Streamable HTTP for agents that are not inside a
// Fellow project yet. Stateless: every POST carries one JSON-RPC message (or a batch) and gets JSON back; there
// is no session and no server-sent stream. A Fellow application has its own server: `bun fellow mcp` (stdio).
import { createIndex, type SectionIndex } from '@fellowframework/ask'
import { SITE, explainExitCode, planSlice, quickstart, status } from './agent-tools'

export interface McpEnv {
  ASSETS: { fetch(request: Request | string): Promise<Response> }
}

/** Newest first. A client asking for another version gets the newest, as the protocol says. */
export const PROTOCOL_VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26']
const MAX_BODY = 64 * 1024

const INSTRUCTIONS =
  'Documentation of Fellow Framework, an AI-first TypeScript framework on Bun, Nitro 3 and PostgreSQL. ' +
  'Search the docs with fellow_search_docs, read a page with fellow_get_doc, and get the exact commands to start with fellow_get_quickstart. ' +
  'Inside a Fellow application, use its own MCP server instead: `bun fellow mcp`, declared in the project .mcp.json.'

interface DocsIndex {
  version: string
  pages: { id: string; title: string; description: string }[]
}

type Json = Record<string, unknown>
interface Message {
  jsonrpc?: unknown
  id?: unknown
  method?: unknown
  params?: Json
}

const readOnly = { readOnlyHint: true, destructiveHint: false, openWorldHint: false }

export const TOOLS = [
  {
    name: 'fellow_search_docs',
    title: 'Search the Fellow docs',
    description: 'Searches the Fellow Framework documentation (the llms-full.txt of fellow.run) and returns the most relevant sections as Markdown, with their titles.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', minLength: 2, description: 'What to look for, in plain words. Example: "tenant isolation" or "exit code 3".' },
        limit: { type: 'integer', minimum: 1, maximum: 5, description: 'How many sections to return. Default 3.' },
      },
      required: ['query'],
    },
    annotations: readOnly,
  },
  {
    name: 'fellow_get_doc',
    title: 'Read a Fellow docs page',
    description: 'Returns one documentation page as Markdown, for the version published on fellow.run. Without topic, lists the pages with their topics.',
    inputSchema: {
      type: 'object',
      properties: { topic: { type: 'string', description: 'The page, as listed: for example "routes", "tenancy" or "adr/0019-standard-schema-compiled-zod".' } },
    },
    annotations: readOnly,
  },
  {
    name: 'fellow_get_quickstart',
    title: 'Get the Fellow quickstart',
    description: 'Returns the exact shell commands to create a new Fellow application from npm (@fellowframework/cli), for the chosen template.',
    inputSchema: {
      type: 'object',
      properties: {
        template: { type: 'string', enum: ['web', 'saas', 'module'], description: 'web: Vue application. saas: web plus accounts and per-tenant module activation. module: for module authors.' },
        name: { type: 'string', description: 'Application directory name. Default my-app.' },
      },
    },
    annotations: readOnly,
  },
  {
    name: 'fellow_plan_resource',
    title: 'Plan a vertical slice',
    description: 'Plans a Fellow vertical slice. Returns the exact fellow make:resource commands (dry run first) and the files it generates. Nothing is written.',
    inputSchema: {
      type: 'object',
      properties: {
        module: { type: 'string', description: 'Module id in lower case, for example records.' },
        entity: { type: 'string', description: 'Entity name in lower case, singular, for example document.' },
        fields: { type: 'string', description: 'Comma-separated name:type pairs. A trailing ? marks an optional field.' },
      },
      required: ['module', 'entity', 'fields'],
    },
    annotations: readOnly,
  },
  {
    name: 'fellow_explain_exit_code',
    title: 'Explain a Fellow exit code',
    description: 'Explains what a Fellow CLI exit code means and what to do next. Exit codes are public API and never renumbered.',
    inputSchema: { type: 'object', properties: { code: { type: 'integer', description: 'The exit code returned by a fellow command: 0, 1, 2, 3 or 70.' } }, required: ['code'] },
    annotations: readOnly,
  },
  {
    name: 'fellow_get_status',
    title: 'Get Fellow release status',
    description: 'Returns the current Fellow version, release stage, packages, requirements and the features that are not built yet.',
    inputSchema: { type: 'object', properties: {} },
    annotations: readOnly,
  },
]

// One index per Worker instance: the assets only change with a deploy, which starts new instances.
let docsIndex: Promise<DocsIndex> | null = null
let searchIndex: Promise<SectionIndex> | null = null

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

const textResult = (text: string, isError = false) => ({ content: [{ type: 'text', text }], ...(isError ? { isError: true } : {}) })

async function callTool(env: McpEnv, name: unknown, args: Json): Promise<Json> {
  switch (name) {
    case 'fellow_search_docs': {
      const query = typeof args.query === 'string' ? args.query.trim() : ''
      if (query.length < 2) return textResult('query must have at least 2 characters.', true)
      const limit = Number.isInteger(args.limit) ? Math.min(5, Math.max(1, args.limit as number)) : 3
      const hits = (await loadSearch(env)).search(query, limit)
      if (!hits.length) return textResult(`No section of the Fellow docs matches "${query}". Try other words, or list the pages with fellow_get_doc.`)
      return textResult(hits.map((hit) => `## ${hit.title}\n\n${hit.body}`).join('\n\n'))
    }
    case 'fellow_get_doc': {
      const { version, pages } = await loadDocs(env)
      const topic = typeof args.topic === 'string' ? args.topic.trim().replace(/\.md$/, '') : ''
      if (!topic) return textResult(JSON.stringify({ version, pages: pages.map(({ id, title, description }) => ({ topic: id, title, description })) }, null, 2))
      const page = pages.find((entry) => entry.id === topic)
      if (!page) return textResult(`Unknown topic "${topic}". Call fellow_get_doc without topic to list the pages.`, true)
      return textResult(await (await asset(env, `/docs/${page.id}.md`)).text())
    }
    case 'fellow_get_quickstart':
      return textResult(JSON.stringify(quickstart(args.template, args.name), null, 2))
    case 'fellow_plan_resource': {
      const plan = planSlice(args)
      return textResult(JSON.stringify(plan, null, 2), !plan.ok)
    }
    case 'fellow_explain_exit_code':
      return textResult(explainExitCode(args.code))
    case 'fellow_get_status':
      return textResult(JSON.stringify(status((await loadDocs(env)).version), null, 2))
    default:
      throw new RpcError(-32602, `Unknown tool: ${String(name)}`)
  }
}

class RpcError extends Error {
  constructor(
    readonly code: number,
    message: string,
  ) {
    super(message)
  }
}

async function answer(env: McpEnv, message: Message): Promise<Json | null> {
  const isRequest = message.id !== undefined && message.id !== null
  const id = isRequest ? message.id : null
  if (message.jsonrpc !== '2.0' || typeof message.method !== 'string') {
    return { jsonrpc: '2.0', id, error: { code: -32600, message: 'Invalid JSON-RPC message.' } }
  }
  // Notifications (initialized, cancelled) need no answer.
  if (!isRequest) return null
  const params = (message.params && typeof message.params === 'object' ? message.params : {}) as Json
  try {
    let result: Json
    switch (message.method) {
      case 'initialize': {
        const asked = typeof params.protocolVersion === 'string' ? params.protocolVersion : ''
        result = {
          protocolVersion: PROTOCOL_VERSIONS.includes(asked) ? asked : PROTOCOL_VERSIONS[0],
          capabilities: { tools: { listChanged: false } },
          serverInfo: { name: 'fellow-docs', title: 'Fellow Framework docs', version: (await loadDocs(env)).version },
          instructions: INSTRUCTIONS,
        }
        break
      }
      case 'ping':
        result = {}
        break
      case 'tools/list':
        result = { tools: TOOLS }
        break
      case 'tools/call':
        result = await callTool(env, params.name, (params.arguments && typeof params.arguments === 'object' ? params.arguments : {}) as Json)
        break
      default:
        throw new RpcError(-32601, `Method not found: ${message.method}`)
    }
    return { jsonrpc: '2.0', id, result }
  } catch (cause) {
    const error = cause instanceof RpcError ? { code: cause.code, message: cause.message } : { code: -32603, message: 'Internal error.' }
    return { jsonrpc: '2.0', id, error }
  }
}

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'POST, OPTIONS',
  'access-control-allow-headers': 'content-type, accept, mcp-protocol-version, mcp-session-id, last-event-id',
  'access-control-expose-headers': 'mcp-session-id',
}

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', ...CORS } })
const rpcError = (status: number, code: number, message: string) => json({ jsonrpc: '2.0', id: null, error: { code, message } }, status)

export async function handleMcp(request: Request, env: McpEnv): Promise<Response> {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS })
  // No server-sent stream and no session to delete: only POST.
  if (request.method !== 'POST') return new Response('This MCP server accepts POST (Streamable HTTP, JSON responses).\n', { status: 405, headers: { allow: 'POST, OPTIONS', ...CORS } })
  const version = request.headers.get('mcp-protocol-version')
  if (version && !PROTOCOL_VERSIONS.includes(version)) return rpcError(400, -32600, `Unsupported MCP-Protocol-Version: ${version}. Supported: ${PROTOCOL_VERSIONS.join(', ')}.`)
  if (!(request.headers.get('content-type') ?? '').includes('application/json')) return rpcError(415, -32700, 'Send application/json.')
  const raw = await request.text()
  if (raw.length > MAX_BODY) return rpcError(413, -32600, 'Request too large.')
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return rpcError(400, -32700, 'Parse error.')
  }
  const messages = Array.isArray(parsed) ? parsed : [parsed]
  if (messages.length === 0 || messages.length > 20) return rpcError(400, -32600, 'Send between 1 and 20 messages.')
  const answers = (await Promise.all(messages.map((message) => answer(env, (message ?? {}) as Message)))).filter((reply): reply is Json => reply !== null)
  if (answers.length === 0) return new Response(null, { status: 202, headers: CORS })
  return json(Array.isArray(parsed) ? answers : answers[0])
}
