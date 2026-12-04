// What fellow.run tells agents, written once with @fellowframework/ask: the Worker serves these tools at /mcp
// (worker/mcp.ts) and the pages register them for browser agents through WebMCP (src/scripts/home-agent.ts).
// Plain data and functions, so the same module runs in the Worker and in the browser.
import { defineTool, searchTool, type AgentTool, type Searchable } from '@fellowframework/ask'

export const SITE = 'https://fellow.run'
export const REPOSITORY = 'https://github.com/FellowFramework/fellow'

export const EXIT: Record<number, string> = {
  0: 'Success.',
  1: 'Problems found: diagnostics, failing tests or generator conflicts. Read the diagnostics (FW-* ids) and fix the code.',
  2: 'Invalid usage: a wrong command, argument or option. Check `fellow help <command> --json`.',
  3: 'Environment not ready: variables, database or missing tools. Run `fellow doctor`. Test failures of category environment or infrastructure also exit 3.',
  70: 'Internal error: a bug in Fellow itself. Report it with the command and output.',
}

export const QUICKSTART_AFTER = ['cd my-app', 'bun install', 'cp .env.example .env', 'bun fellow skills:install', 'bun fellow doctor', 'bun fellow migrate', 'bun fellow check --tests', 'bun fellow dev']
export const REQUIREMENTS = ['Bun >= 1.4.4', 'PostgreSQL 16', 'a PostgreSQL role that is not a superuser']
export const PACKAGES = ['@fellowframework/core', '@fellowframework/vue', '@fellowframework/build', '@fellowframework/cli', '@fellowframework/astro', '@fellowframework/ask']
export const NOT_YET = ['SSR of Vue components with hydration', 'React adapter', 'semantic search with embeddings', 'measurement with real agents', 'web operations dashboard', 'hosted public module registry', 'key revocation']
export const TEMPLATES = ['web', 'saas', 'module'] as const

/** `/docs.json`, generated at build time by src/pages/docs.json.ts. */
export interface DocsIndex {
  version: string
  pages: { id: string; title: string; description: string }[]
}

/** Where the tools read the published documentation: the Worker's assets, or `fetch` in the browser. */
export interface DocsSource {
  index(): Promise<DocsIndex>
  /** The Markdown of one page, by id (`routes`, `adr/0019-...`). */
  page(id: string): Promise<string>
  search: Searchable
}

export function status(version: string) {
  return {
    version,
    stage: 'alpha: APIs, diagnostics and CLI output may still change before 1.0.0',
    onNpm: true,
    packages: PACKAGES,
    docs: `${SITE}/docs`,
    requirements: REQUIREMENTS,
    notYet: NOT_YET,
    source: REPOSITORY,
    mcp: { remote: `${SITE}/mcp`, project: 'bun fellow mcp (stdio), declared in .mcp.json of a Fellow application' },
  }
}

export function quickstart(template: unknown = 'saas', name: unknown = 'my-app') {
  const safe = typeof name === 'string' && /^[a-z][a-z0-9-]*$/.test(name) ? name : 'my-app'
  const chosen = TEMPLATES.includes(template as (typeof TEMPLATES)[number]) ? (template as string) : 'saas'
  return { template: chosen, requirements: REQUIREMENTS, commands: [`bunx @fellowframework/cli new ${safe} --template ${chosen}`, ...QUICKSTART_AFTER.map((command) => command.replace('my-app', safe))] }
}

export function explainExitCode(code: unknown): string {
  const known = typeof code === 'number' ? EXIT[code] : undefined
  return known ? `Exit ${code}: ${known}` : `Fellow does not define exit code ${String(code)}. Defined codes: 0, 1, 2, 3, 70.`
}

/** The commands for a vertical slice (`fellow make:resource`), validated like the CLI validates them. */
export function planSlice({ module, entity, fields }: { module?: unknown; entity?: unknown; fields?: unknown }) {
  const id = /^[a-z][a-z0-9-]*$/
  const errors: string[] = []
  const moduleId = String(module ?? '').trim()
  const entityId = String(entity ?? '').trim()
  if (!id.test(moduleId)) errors.push('module must be lower case, starting with a letter (for example records)')
  if (!id.test(entityId)) errors.push('entity must be lower case, starting with a letter (for example document)')
  const list = String(fields ?? '').split(',').map((field) => field.trim()).filter(Boolean)
  if (!list.length) errors.push('add at least one field, as name:type')
  for (const field of list) if (!/^[a-z][a-zA-Z0-9_]*:[a-z][a-z0-9]*\??$/.test(field)) errors.push(`"${field}" is not name:type (add ? for optional)`)
  if (errors.length) return { ok: false as const, errors }
  const target = `${moduleId}.${entityId}`
  const joined = list.join(',')
  return {
    ok: true as const,
    commands: [`fellow make:resource ${target} --fields ${joined} --dry-run`, `fellow make:resource ${target} --fields ${joined}`, 'fellow migrate', 'fellow check --tests'],
    generates: ['entity', 'migration with row-level security', 'service', 'routes', 'permissions', 'tests, including negative authorization and cross-tenant tests'],
    note: `Requires an existing module (fellow make:module ${moduleId}). Run the --dry-run first to see the plan before anything is written.`,
  }
}

const readOnly = { readOnlyHint: true, destructiveHint: false, openWorldHint: false }

export const PLAN_RESOURCE = 'fellow_plan_resource'
export const PLAN_RESOURCE_DESCRIPTION = 'Plans a Fellow vertical slice. Returns the exact fellow make:resource commands (dry run first) and the files it generates. Nothing is written.'

/** The tools of fellow.run, in the order agents see them. */
export function siteTools(source: DocsSource): AgentTool<any>[] {
  return [
    searchTool(source.search, {
      name: 'fellow_search_docs',
      title: 'Search the Fellow docs',
      description: 'Searches the Fellow Framework documentation (the llms-full.txt of fellow.run) and returns the most relevant sections as Markdown, with their titles.',
      source: `${SITE}/llms-full.txt`,
      maxLimit: 5,
    }),
    defineTool<{ topic?: string }>({
      name: 'fellow_get_doc',
      title: 'Read a Fellow docs page',
      description: 'Returns one documentation page as Markdown, for the version published on fellow.run. Without topic, lists the pages with their topics.',
      inputSchema: { type: 'object', properties: { topic: { type: 'string', description: 'The page, as listed: for example "routes", "tenancy" or "adr/0019-standard-schema-compiled-zod".' } } },
      annotations: readOnly,
      async run({ topic }) {
        const { version, pages } = await source.index()
        const wanted = String(topic ?? '').trim().replace(/\.md$/, '')
        if (!wanted) return { version, pages: pages.map(({ id, title, description }) => ({ topic: id, title, description })) }
        const page = pages.find((entry) => entry.id === wanted)
        if (!page) throw new Error(`Unknown topic "${wanted}". Call fellow_get_doc without topic to list the pages.`)
        return source.page(page.id)
      },
    }),
    defineTool<{ template?: string; name?: string }>({
      name: 'fellow_get_quickstart',
      title: 'Get the Fellow quickstart',
      description: 'Returns the exact shell commands to create a new Fellow application from npm (@fellowframework/cli), for the chosen template.',
      inputSchema: {
        type: 'object',
        properties: {
          template: { type: 'string', enum: [...TEMPLATES], description: 'web: Vue application. saas: web plus accounts and per-tenant module activation. module: for module authors.' },
          name: { type: 'string', pattern: '^[a-z][a-z0-9-]*$', description: 'Application directory name, lower case. Default my-app.' },
        },
      },
      annotations: readOnly,
      run: ({ template, name }) => quickstart(template, name),
    }),
    defineTool<{ module: string; entity: string; fields: string }>({
      name: PLAN_RESOURCE,
      title: 'Plan a vertical slice',
      description: PLAN_RESOURCE_DESCRIPTION,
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
      run(args) {
        const plan = planSlice(args)
        if (!plan.ok) throw new Error(`Not a valid slice: ${plan.errors.join('; ')}.`)
        return plan
      },
    }),
    defineTool<{ code: number }>({
      name: 'fellow_explain_exit_code',
      title: 'Explain a Fellow exit code',
      description: 'Explains what a Fellow CLI exit code means and what to do next. Exit codes are public API and never renumbered.',
      inputSchema: { type: 'object', properties: { code: { type: 'integer', description: 'The exit code returned by a fellow command: 0, 1, 2, 3 or 70.' } }, required: ['code'] },
      annotations: readOnly,
      run: ({ code }) => explainExitCode(code),
    }),
    defineTool({
      name: 'fellow_get_status',
      title: 'Get Fellow release status',
      description: 'Returns the current Fellow version, release stage, packages, requirements and the features that are not built yet.',
      inputSchema: { type: 'object', properties: {} },
      annotations: readOnly,
      run: async () => status((await source.index()).version),
    }),
  ]
}
