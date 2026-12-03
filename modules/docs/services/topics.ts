import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join, posix } from 'node:path'
import { escapeHtml } from '@fellowframework/core'

// The documentation is not copied into this repository: it is read from the installed @fellowframework/core,
// so upgrading that dependency is what updates https://fellow.run/docs.
const corePackage = () => join(process.cwd(), 'node_modules/@fellowframework/core')
const docsDir = () => join(corePackage(), 'docs')

export const SITE = 'https://fellow.run'
export const REPOSITORY = 'https://github.com/FellowFramework/fellow'

export interface Topic {
  /** `routes`, `adr/0017-bun-nitro-without-vite`. */
  slug: string
  title: string
  description: string
}

export interface Heading {
  id: string
  text: string
}

export interface RenderedTopic extends Topic {
  html: string
  headings: Heading[]
  previous: Topic | null
  next: Topic | null
}

export interface NavGroup {
  label: string
  topics: Topic[]
}

/** Reading order. A topic that is not listed here still appears, under "More": new docs need no change here. */
const GROUPS: [label: string, slugs: string[]][] = [
  ['Start', ['getting-started', 'conventions', 'principles']],
  ['Build', ['modules', 'routes', 'pages', 'database', 'services', 'auth', 'tenancy', 'testing']],
  ['Front ends', ['vue', 'react', 'astro']],
  ['Agents and CLI', ['agents', 'cli', 'diagnostics']],
  ['Operate', ['operations', 'deployment', 'dependencies']],
  ['Ecosystem', ['publishing', 'versioning', 'upgrading']],
]

let version: string | undefined
export function frameworkVersion(): string {
  version ??= (JSON.parse(readFileSync(join(corePackage(), 'package.json'), 'utf8')) as { version: string }).version
  return version
}

export const topicPath = (slug: string) => `/docs/${slug}`
export const markdownPath = (slug: string) => `/docs/${slug}.md`

export function readMarkdown(slug: string): string | null {
  if (!/^(adr\/)?[a-z0-9-]+$/.test(slug)) return null
  const file = join(docsDir(), `${slug}.md`)
  return existsSync(file) ? readFileSync(file, 'utf8') : null
}

const plain = (markdown: string) => markdown.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*_`]/g, '').replace(/\s+/g, ' ').trim()

function describe(slug: string, markdown: string): Topic {
  const title = /^#\s+(.+)$/m.exec(markdown)?.[1]?.trim() ?? slug
  const paragraph = markdown
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .find((block) => block && !/^(#|```|\||[-*] |\d+\. |>)/.test(block))
  const text = plain(paragraph ?? '')
  return { slug, title: plain(title), description: text.length > 180 ? `${text.slice(0, 177).replace(/\s+\S*$/, '')}…` : text }
}

let cache: { topics: Topic[]; groups: NavGroup[] } | undefined

function load(): { topics: Topic[]; groups: NavGroup[] } {
  if (cache) return cache
  const slugsIn = (dir: string, prefix: string) =>
    readdirSync(dir).filter((name) => name.endsWith('.md')).sort().map((name) => `${prefix}${name.slice(0, -3)}`)
  const bySlug = new Map([...slugsIn(docsDir(), ''), ...slugsIn(join(docsDir(), 'adr'), 'adr/')].map((slug) => [slug, describe(slug, readMarkdown(slug)!)]))
  const guides = [...bySlug.keys()].filter((slug) => !slug.startsWith('adr/'))
  const listed = new Set(GROUPS.flatMap(([, slugs]) => slugs))
  const groups: NavGroup[] = GROUPS.map(([label, slugs]) => ({ label, topics: slugs.filter((slug) => bySlug.has(slug)).map((slug) => bySlug.get(slug)!) }))
  const more = guides.filter((slug) => !listed.has(slug)).map((slug) => bySlug.get(slug)!)
  if (more.length) groups.push({ label: 'More', topics: more })
  groups.push({ label: 'Decisions', topics: [...bySlug.keys()].filter((slug) => slug.startsWith('adr/')).map((slug) => bySlug.get(slug)!) })
  cache = { topics: groups.flatMap((group) => group.topics), groups: groups.filter((group) => group.topics.length) }
  return cache
}

export const listTopics = (): Topic[] => load().topics
export const navigation = (): NavGroup[] => load().groups

/** Renders one topic. Links between documents and `fellow docs <topic>` mentions become links to /docs pages. */
export function renderTopic(slug: string): RenderedTopic | null {
  const markdown = readMarkdown(slug)
  if (markdown === null) return null
  const topics = listTopics()
  const known = new Set(topics.map((topic) => topic.slug))
  const directory = posix.dirname(slug)

  let html = Bun.markdown.html(markdown, { tables: true, headings: { ids: true } })
  html = html.replace(/href="([^"]+)"/g, (whole, href: string) => {
    if (/^(https?:|mailto:|#|\/)/.test(href)) return /^https?:/.test(href) ? `${whole} rel="noopener"` : whole
    const [path, hash] = href.split('#') as [string, string | undefined]
    const target = posix.normalize(posix.join(directory, path))
    if (path.endsWith('.md') && known.has(target.slice(0, -3))) return `href="${topicPath(target.slice(0, -3))}${hash ? `#${hash}` : ''}"`
    // A file outside docs/ (source code, the changelog): link to it in the repository.
    return `href="${REPOSITORY}/blob/main/${posix.normalize(posix.join('packages/core/docs', directory, path))}" rel="noopener"`
  })
  html = html.replace(/<code>fellow docs ([a-z0-9/-]+)<\/code>/g, (whole, topic: string) =>
    known.has(topic) && topic !== slug ? `<a class="doc-ref" href="${topicPath(topic)}">${whole}</a>` : whole,
  )
  const headings: Heading[] = [...html.matchAll(/<h2 id="([^"]+)">([\s\S]*?)<\/h2>/g)].map((match) => ({ id: match[1]!, text: match[2]!.replace(/<[^>]+>/g, '') }))
  html = html.replace(/<(h[23]) id="([^"]+)">([\s\S]*?)<\/\1>/g, (_, tag: string, id: string, text: string) => `<${tag} id="${id}"><a class="anchor" href="#${id}">${text}</a></${tag}>`)

  const index = topics.findIndex((topic) => topic.slug === slug)
  return { ...topics[index]!, html, headings, previous: topics[index - 1] ?? null, next: topics[index + 1] ?? null }
}

export { escapeHtml }
