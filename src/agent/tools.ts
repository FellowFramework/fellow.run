// What fellow.run tells agents, written once with @fellowframework/ask: the Worker serves these tools at /mcp
// (worker/mcp.ts) and the pages register them for browser agents through WebMCP (src/scripts/home-agent.ts).
// Plain data and functions, so the same module runs in the Worker and in the browser.
// Framework facts (exit codes, packages, requirements, templates, quickstart, notYet) come from the manifest
// shipped inside @fellowframework/core (embedded in /docs.json at build time).
import { defineTool, searchTool, type AgentTool, type Searchable } from '@fellowframework/ask'
import { FELLOW_MANIFEST, explainExitCode as explainFromManifest, quickstartCommands, type FrameworkManifest } from '@fellowframework/core/manifest'
import {
  STACK_ASSISTANTS,
  STACK_AUTHS,
  STACK_CACHES,
  STACK_DATABASES,
  STACK_DEPLOYS,
  STACK_FRONTENDS,
  STACK_KINDS,
  STACK_KNOWLEDGE_MODES,
  STACK_NOTIFICATION_CHANNELS,
  STACK_OPERATIONS,
  STACK_SCALES,
  STACK_STORAGES,
  STACK_TELEMETRY_MODES,
  STACK_TENANCIES,
  parseStackAnswers,
  planStack,
  type StackAnswers,
} from '@fellowframework/core/stack'

export const SITE = 'https://fellow.run'
export const REPOSITORY = FELLOW_MANIFEST.repository

/** `/docs.json`, generated at build time by @fellowframework/astro. */
export interface DocsIndex {
  version: string
  manifest?: FrameworkManifest
  pages: { id: string; title: string; description: string }[]
}

/** Where the tools read the published documentation: the Worker's assets, or `fetch` in the browser. */
export interface DocsSource {
  index(): Promise<DocsIndex>
  /** The Markdown of one page, by id (`routes`, `adr/0019-...`). */
  page(id: string): Promise<string>
  search: Searchable
}

const manifestOf = (index?: DocsIndex): FrameworkManifest => index?.manifest ?? { ...FELLOW_MANIFEST, version: index?.version || FELLOW_MANIFEST.version }

export function status(index: DocsIndex | string) {
  const resolved = typeof index === 'string' ? { ...FELLOW_MANIFEST, version: index } : manifestOf(index)
  const stableReleaseDate = (resolved as FrameworkManifest & { stableReleaseDate?: string }).stableReleaseDate ?? '2027-03-13'
  return {
    version: resolved.version,
    stage: resolved.stageSummary,
    stableReleaseDate,
    roadmap: `${resolved.repository}/blob/main/ROADMAP.md`,
    onNpm: resolved.onNpm,
    packages: resolved.packages.map((entry) => entry.name),
    docs: `${SITE}/docs`,
    requirements: resolved.requirements.list,
    notYet: resolved.notYet,
    source: resolved.repository,
    mcp: { remote: `${SITE}/mcp`, project: 'bun fellow mcp (stdio), declared in .mcp.json of a Fellow application' },
  }
}

export function quickstart(
  template: unknown = FELLOW_MANIFEST.quickstart.defaultTemplate,
  name: unknown = FELLOW_MANIFEST.quickstart.defaultName,
  manifest: FrameworkManifest = FELLOW_MANIFEST,
  frontend?: unknown,
) {
  const result = quickstartCommands(manifest, template, name, frontend)
  return {
    template: result.template,
    ...(result.frontend ? { frontend: result.frontend } : {}),
    requirements: manifest.requirements.list,
    commands: result.commands,
  }
}

export function explainExitCode(code: unknown, manifest: FrameworkManifest = FELLOW_MANIFEST): string {
  return explainFromManifest(manifest, code)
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

const templateNames = FELLOW_MANIFEST.templates.map((entry) => entry.name)
const templateDescription = FELLOW_MANIFEST.templates.map((entry) => `${entry.name}: ${entry.description}`).join(' ')
const exitCodeList = FELLOW_MANIFEST.exitCodes.map((entry) => entry.code).join(', ')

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
    defineTool<{ template?: string; name?: string; frontend?: string }>({
      name: 'fellow_get_quickstart',
      title: 'Get the Fellow quickstart',
      description: 'Returns the exact shell commands to create a new Fellow application from npm (@fellowframework/cli), for the chosen template and optional front end.',
      inputSchema: {
        type: 'object',
        properties: {
          template: { type: 'string', enum: templateNames, description: templateDescription },
          frontend: { type: 'string', enum: ['vue', 'react'], description: 'Front-end adapter for web, saas and module templates: vue (default) or react.' },
          name: { type: 'string', pattern: '^[a-z][a-z0-9-]*$', description: `Application directory name, lower case. Default ${FELLOW_MANIFEST.quickstart.defaultName}.` },
        },
      },
      annotations: readOnly,
      run: async ({ template, name, frontend }) => quickstart(template, name, manifestOf(await source.index()), frontend),
    }),
    defineTool<{ answers?: Partial<StackAnswers>; useDefaults?: boolean }>({
      name: 'fellow_plan_stack',
      title: 'Plan a Fellow stack',
      description:
        'Interactive Fellow Stack Advisor before creating a project. Pass partial answers about what the user is building to get plain-language follow-up questions (nextQuestions), FW-STACK-* compatibility checks, a complete StackBlueprint (packages, env vars, deploy target, commands, honest limits). Nothing is written.',
      inputSchema: {
        type: 'object',
        properties: {
          answers: {
            type: 'object',
            description: 'Partial answers collected from the user so far (omit or pass {} on the first turn).',
            properties: {
              projectName: { type: 'string', pattern: '^[a-z][a-z0-9-]*$' },
              kind: { type: 'string', enum: [...STACK_KINDS] },
              frontend: { type: 'string', enum: [...STACK_FRONTENDS] },
              database: { type: 'string', enum: [...STACK_DATABASES] },
              tenancy: { type: 'string', enum: [...STACK_TENANCIES] },
              auth: { type: 'string', enum: [...STACK_AUTHS] },
              cache: { type: 'string', enum: [...STACK_CACHES] },
              storage: { type: 'string', enum: [...STACK_STORAGES] },
              notifications: { type: 'array', items: { type: 'string', enum: [...STACK_NOTIFICATION_CHANNELS] } },
              operations: { type: 'array', items: { type: 'string', enum: [...STACK_OPERATIONS] } },
              knowledge: { type: 'string', enum: [...STACK_KNOWLEDGE_MODES] },
              ask: { type: 'boolean' },
              telemetry: { type: 'string', enum: [...STACK_TELEMETRY_MODES] },
              deploy: { type: 'string', enum: [...STACK_DEPLOYS] },
              scale: { type: 'string', enum: [...STACK_SCALES] },
              docker: { type: 'boolean' },
              assistants: { type: 'array', items: { type: 'string', enum: [...STACK_ASSISTANTS] } },
            },
          },
          useDefaults: { type: 'boolean', description: 'Fill unanswered decisions with sensible defaults and finalize the blueprint immediately.' },
        },
      },
      annotations: readOnly,
      run({ answers, useDefaults }) {
        const parsed = parseStackAnswers(answers)
        if (!parsed.ok) throw new Error(`Invalid stack answers: ${parsed.issues.join(' ')}`)
        return planStack({ answers: parsed.value, unknown: parsed.unknown, useDefaults: Boolean(useDefaults) })
      },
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
      inputSchema: { type: 'object', properties: { code: { type: 'integer', description: `The exit code returned by a fellow command: ${exitCodeList}.` } }, required: ['code'] },
      annotations: readOnly,
      run: async ({ code }) => explainExitCode(code, manifestOf(await source.index())),
    }),
    defineTool({
      name: 'fellow_get_status',
      title: 'Get Fellow release status',
      description: 'Returns the current Fellow version, release stage, packages, requirements and the features that are not built yet.',
      inputSchema: { type: 'object', properties: {} },
      annotations: readOnly,
      run: async () => status(await source.index()),
    }),
  ]
}
