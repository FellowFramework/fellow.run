import { beforeEach, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { FELLOW_MANIFEST } from '@fellowframework/core/manifest'
import { PLAN_RESOURCE, PLAN_RESOURCE_DESCRIPTION, explainExitCode, planSlice, siteTools } from '../src/agent/tools'
import { handleMcp, resetIndexes, type McpEnv } from '../worker/mcp'

// The assets the Worker would serve, in memory.
const files: Record<string, string> = {
  '/docs.json': JSON.stringify({ version: '9.9.9-test', manifest: { ...FELLOW_MANIFEST, version: '9.9.9-test' }, pages: [{ id: 'routes', title: 'Routes', description: 'Contract routes' }, { id: 'adr/0019-standard-schema-compiled-zod', title: 'ADR 0019', description: '' }] }),
  '/llms-full.txt': '# Fellow\n\n## Tenant isolation\n\nRow-level security is forced in PostgreSQL.\n\n## Exit codes\n\nExit code 3 means the environment is not ready.\n',
  '/docs/routes.md': '# Routes\n\nDeclared with defineRoute.\n',
}
const env: McpEnv = {
  ASSETS: { fetch: async (request) => { const path = new URL(typeof request === 'string' ? request : request.url).pathname; return files[path] ? new Response(files[path]) : new Response('not found', { status: 404 }) } },
}
beforeEach(resetIndexes)

const url = 'https://fellow.run/mcp'
const post = (body: unknown, headers: Record<string, string> = {}) =>
  handleMcp(new Request(url, { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream', ...headers }, body: JSON.stringify(body) }), env)
/** 2025 clients get each answer as a one-event stream; newer ones as JSON. */
const read = async (response: Response) => {
  const text = await response.text()
  const data = text.startsWith('{') ? text : text.split('\n').find((line) => line.startsWith('data: '))!.slice(6)
  return JSON.parse(data) as { result?: any; error?: { code: number; message: string } }
}
const rpc = async (method: string, params?: unknown) => read(await post({ jsonrpc: '2.0', id: 1, method, params }, { 'mcp-protocol-version': '2025-11-25' }))
const call = async (name: string, args: Record<string, unknown> = {}) => (await rpc('tools/call', { name, arguments: args })).result as { content: { text: string }[]; structuredContent?: any; isError?: boolean }

test('initialize answers each 2025 revision and names the server with the published version', async () => {
  for (const protocolVersion of ['2025-03-26', '2025-06-18', '2025-11-25']) {
    const { result } = await read(await post({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion, capabilities: {}, clientInfo: { name: 't', version: '1' } } }))
    expect(result).toMatchObject({ protocolVersion, serverInfo: { name: 'fellow-docs', title: 'Fellow Framework docs', version: '9.9.9-test' }, capabilities: { tools: {} } })
    expect(result.instructions).toContain('fellow_search_docs')
  }
})

test('GET is refused, browsers get CORS, a large body is refused before it is read', async () => {
  const get = await handleMcp(new Request(url), env)
  expect(get.status).toBe(405)
  expect(get.headers.get('access-control-allow-origin')).toBe('*')
  const preflight = await handleMcp(new Request(url, { method: 'OPTIONS' }), env)
  expect(preflight.status).toBe(204)
  expect(preflight.headers.get('access-control-allow-headers')).toContain('mcp-protocol-version')
  expect((await post({ jsonrpc: '2.0', id: 1, method: 'ping' }, { 'content-type': 'text/plain' })).status).toBe(415)
  expect((await handleMcp(new Request(url, { method: 'POST', headers: { 'content-type': 'application/json', 'content-length': String(65 * 1024) }, body: '{}' }), env)).status).toBe(413)
})

test('the seven tools are listed read-only, in the order of the site module', async () => {
  const { result } = await rpc('tools/list')
  const names = ['fellow_search_docs', 'fellow_get_doc', 'fellow_get_quickstart', 'fellow_plan_stack', 'fellow_plan_resource', 'fellow_explain_exit_code', 'fellow_get_status']
  expect(result.tools.map((tool: { name: string }) => tool.name)).toEqual(names)
  expect(siteTools({ index: async () => ({ version: '', pages: [] }), page: async () => '', search: { search: () => [] } }).map((tool) => tool.name)).toEqual(names)
  for (const tool of result.tools) expect(tool.annotations.readOnlyHint).toBe(true)
})

test('search and pages come from the published assets, with typo tolerance', async () => {
  expect((await call('fellow_search_docs', { query: 'row-level security' })).content[0]!.text).toContain('## Tenant isolation')
  expect((await call('fellow_search_docs', { query: 'tenent isolatoin' })).content[0]!.text).toContain('## Tenant isolation')
  expect((await call('fellow_search_docs', { query: 'x' })).isError).toBe(true)
  const list = await call('fellow_get_doc')
  expect(list.structuredContent.pages.map((page: { topic: string }) => page.topic)).toContain('routes')
  expect((await call('fellow_get_doc', { topic: 'routes' })).content[0]!.text).toContain('defineRoute')
  const outside = await call('fellow_get_doc', { topic: '../../etc/passwd' })
  expect(outside.isError).toBe(true)
  expect(outside.content[0]!.text).toContain('Unknown topic')
  expect((await call('fellow_get_status')).structuredContent).toMatchObject({
    version: '9.9.9-test',
    stableReleaseDate: '2027-03-13',
    roadmap: 'https://github.com/FellowFramework/fellow/blob/main/ROADMAP.md',
    mcp: { remote: 'https://fellow.run/mcp' },
  })
})

test('quickstart, slice plan and exit codes, with arguments checked against each schema', async () => {
  expect((await call('fellow_get_quickstart', { template: 'web', name: 'shop' })).structuredContent.commands[0]).toBe('bunx @fellowframework/cli@latest new shop --template web')
  const saasReact = await call('fellow_get_quickstart', { template: 'saas', frontend: 'react', name: 'studio' })
  expect(saasReact.structuredContent.template).toBe('saas')
  expect(saasReact.structuredContent.frontend).toBe('react')
  expect(saasReact.structuredContent.commands[0]).toBe('bunx @fellowframework/cli@latest new studio --template saas --frontend react')
  expect((await call('fellow_get_quickstart', { frontend: 'svelte' })).isError).toBe(true)
  expect((await call('fellow_get_quickstart', { name: 'rm -rf /' })).isError).toBe(true)
  expect((await call('fellow_get_quickstart', { template: 'mobile' })).isError).toBe(true)
  expect((await call('fellow_plan_resource', { module: 'records', entity: 'document', fields: 'title:string' })).structuredContent).toEqual(planSlice({ module: 'records', entity: 'document', fields: 'title:string' }))
  const bad = await call('fellow_plan_resource', { module: 'Bad', entity: 'x', fields: '' })
  expect(bad.isError).toBe(true)
  expect(bad.content[0]!.text).toContain('module must be lower case')
  expect((await call('fellow_explain_exit_code', { code: 3 })).content[0]!.text).toBe(explainExitCode(3))
  expect((await call('fellow_explain_exit_code', { code: 'three' })).isError).toBe(true)

  // Stack Advisor over /mcp: progressive interview, ready blueprint, and invalid combination diagnostics.
  const start = await call('fellow_plan_stack', {})
  expect(start.isError).toBeFalsy()
  expect(start.structuredContent.status).toBe('needs-input')
  expect(start.structuredContent.nextQuestions[0].id).toBe('kind')

  const astro = await call('fellow_plan_stack', {
    answers: { projectName: 'docs-site', kind: 'site', frontend: 'astro', database: 'none', ask: true, deploy: 'cloudflare-static', assistants: ['claude', 'codex'] },
  })
  expect(astro.structuredContent.status).toBe('ready')
  expect(astro.structuredContent.blueprint.template).toBe('astro')
  expect(astro.structuredContent.blueprint.env).toEqual([])

  const react = await call('fellow_plan_stack', {
    answers: { projectName: 'studio', kind: 'web-app', frontend: 'react', database: 'none', assistants: ['qwen'] },
    useDefaults: true,
  })
  expect(react.structuredContent.status).toBe('ready')
  expect(react.structuredContent.blueprint.template).toBe('web')
  expect(react.structuredContent.blueprint.answers.frontend).toBe('react')
  expect(react.structuredContent.blueprint.answers.assistants).toEqual(['qwen'])

  const invalid = await call('fellow_plan_stack', {
    answers: { kind: 'saas', tenancy: 'multi', database: 'none' },
    useDefaults: true,
  })
  expect(invalid.structuredContent.status).toBe('invalid')
  expect(invalid.structuredContent.diagnostics.map((d: { id: string }) => d.id)).toContain('FW-STACK-001')

  const badEnum = await call('fellow_plan_stack', { answers: { kind: 'mobile' } })
  expect(badEnum.isError).toBe(true)
})

// The home page declares the slice planner on its form (declarative WebMCP): it must say what the tool says.
test('the declarative form of the home page matches the plan tool', () => {
  const home = readFileSync(join(import.meta.dir, '../content/home.html'), 'utf8')
  expect(home).toContain(`toolname="${PLAN_RESOURCE}" tooldescription="${PLAN_RESOURCE_DESCRIPTION}"`)
})
