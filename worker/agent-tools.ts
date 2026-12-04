// What the site tells agents, shared by the remote MCP server (/mcp). The home page offers the same tools to
// browser agents through WebMCP from public/assets/page.js; tests/mcp.test.ts fails if the two drift apart.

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
