import { beforeEach, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { EXIT, NOT_YET, PACKAGES, QUICKSTART_AFTER, REQUIREMENTS, planSlice } from '../worker/agent-tools'
import { PROTOCOL_VERSIONS, TOOLS, handleMcp, resetIndexes, type McpEnv } from '../worker/mcp'

// The assets the Worker would serve, in memory.
const files: Record<string, string> = {
  '/docs.json': JSON.stringify({ version: '9.9.9-test', pages: [{ id: 'routes', title: 'Routes', description: 'Contract routes' }, { id: 'adr/0019-standard-schema-compiled-zod', title: 'ADR 0019', description: '' }] }),
  '/llms-full.txt': '# Fellow\n\n## Tenant isolation\n\nRow-level security is forced in PostgreSQL.\n\n## Exit codes\n\nExit code 3 means the environment is not ready.\n',
  '/docs/routes.md': '# Routes\n\nDeclared with defineRoute.\n',
}
const env: McpEnv = {
  ASSETS: { fetch: async (request) => { const path = new URL(typeof request === 'string' ? request : request.url).pathname; return files[path] ? new Response(files[path]) : new Response('not found', { status: 404 }) } },
}
beforeEach(resetIndexes)

const post = (body: unknown, headers: Record<string, string> = {}) =>
  handleMcp(new Request('https://fellow.run/mcp', { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream', ...headers }, body: JSON.stringify(body) }), env)
const rpc = async (method: string, params?: unknown) => (await (await post({ jsonrpc: '2.0', id: 1, method, params })).json()) as { result?: any; error?: { code: number; message: string } }
const call = async (name: string, args: Record<string, unknown> = {}) => (await rpc('tools/call', { name, arguments: args })).result as { content: { text: string }[]; isError?: boolean }

test('initialize negotiates the protocol version and names the server with the published version', async () => {
  const known = await rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 't', version: '1' } })
  expect(known.result).toMatchObject({ protocolVersion: '2025-06-18', serverInfo: { name: 'fellow-docs', version: '9.9.9-test' }, capabilities: { tools: {} } })
  const unknown = await rpc('initialize', { protocolVersion: '1999-01-01' })
  expect(unknown.result.protocolVersion).toBe(PROTOCOL_VERSIONS[0])
})

test('notifications get 202, other verbs 405, bad input a JSON-RPC error', async () => {
  expect((await post({ jsonrpc: '2.0', method: 'notifications/initialized' })).status).toBe(202)
  expect((await handleMcp(new Request('https://fellow.run/mcp'), env)).status).toBe(405)
  expect((await handleMcp(new Request('https://fellow.run/mcp', { method: 'OPTIONS' }), env)).status).toBe(204)
  expect((await post({ jsonrpc: '2.0', id: 1, method: 'ping' }, { 'mcp-protocol-version': '1999-01-01' })).status).toBe(400)
  const parse = await handleMcp(new Request('https://fellow.run/mcp', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{' }), env)
  expect(((await parse.json()) as { error: { code: number } }).error.code).toBe(-32700)
  expect((await rpc('resources/list')).error?.code).toBe(-32601)
  expect((await rpc('tools/call', { name: 'nope' })).error?.code).toBe(-32602)
})

test('tools are listed read-only, and a batch gets one answer per request', async () => {
  const { result } = await rpc('tools/list')
  expect(result.tools.map((tool: { name: string }) => tool.name)).toEqual(TOOLS.map((tool) => tool.name))
  for (const tool of result.tools) expect(tool.annotations.readOnlyHint).toBe(true)
  const batch = (await (await post([{ jsonrpc: '2.0', id: 1, method: 'ping' }, { jsonrpc: '2.0', method: 'notifications/initialized' }, { jsonrpc: '2.0', id: 2, method: 'ping' }])).json()) as { id: number }[]
  expect(batch.map((reply) => reply.id)).toEqual([1, 2])
})

test('search and pages come from the published assets', async () => {
  expect((await call('fellow_search_docs', { query: 'row-level security' })).content[0]!.text).toContain('## Tenant isolation')
  expect((await call('fellow_search_docs', { query: 'x' })).isError).toBe(true)
  const list = JSON.parse((await call('fellow_get_doc')).content[0]!.text)
  expect(list.pages.map((page: { topic: string }) => page.topic)).toContain('routes')
  expect((await call('fellow_get_doc', { topic: 'routes' })).content[0]!.text).toContain('defineRoute')
  expect((await call('fellow_get_doc', { topic: '../../etc/passwd' })).isError).toBe(true)
  expect(JSON.parse((await call('fellow_get_status')).content[0]!.text)).toMatchObject({ version: '9.9.9-test', mcp: { remote: 'https://fellow.run/mcp' } })
})

test('quickstart, slice plan and exit codes', async () => {
  const start = JSON.parse((await call('fellow_get_quickstart', { template: 'web', name: 'shop' })).content[0]!.text)
  expect(start.commands[0]).toBe('bunx @fellowframework/cli new shop --template web')
  expect(JSON.parse((await call('fellow_get_quickstart', { name: 'rm -rf /' })).content[0]!.text).commands[0]).toContain(' my-app ')
  expect((await call('fellow_plan_resource', { module: 'records', entity: 'document', fields: 'title:string' })).content[0]!.text).toContain('make:resource records.document')
  expect((await call('fellow_plan_resource', { module: 'Bad', entity: 'x', fields: '' })).isError).toBe(true)
  expect((await call('fellow_explain_exit_code', { code: 3 })).content[0]!.text).toStartWith('Exit 3:')
})

// The home page offers the same tools to browser agents (public/assets/page.js); they must say the same thing.
test('the WebMCP tools of the home page and the /mcp tools agree', () => {
  const page = readFileSync(join(import.meta.dir, '../public/assets/page.js'), 'utf8')
  const block = (name: string) => {
    const start = page.indexOf(`const ${name} = `)
    if (start === -1) throw new Error(`page.js has no ${name}`)
    let depth = 0
    for (let index = page.indexOf('{', start); index < page.length; index++) {
      if (page[index] === '{') depth++
      if (page[index] === '}' && --depth === 0) return page.slice(page.indexOf('{', start), index + 1)
    }
    throw new Error(`unbalanced ${name}`)
  }
  expect(new Function(`return ${block('EXIT')}`)()).toEqual(EXIT)
  expect(new Function(`return ${block('QUICKSTART')}`)().after).toEqual(QUICKSTART_AFTER)
  const status = new Function('VERSION', 'SITE', 'REPO', `return ${block('STATUS')}`)('v', 'https://fellow.run', 'r')
  expect(status.packages).toEqual(PACKAGES)
  expect(status.requirements).toEqual(REQUIREMENTS)
  expect(status.notYet).toEqual(NOT_YET)
  const browserPlan = new Function(`${page.slice(page.indexOf('function planSlice'), page.indexOf('const slice = '))}; return planSlice`)()
  for (const input of [{ module: 'records', entity: 'document', fields: 'title:string, summary:text?' }, { module: 'X', entity: '', fields: 'bad' }]) expect(browserPlan(input)).toEqual(planSlice(input))
})
