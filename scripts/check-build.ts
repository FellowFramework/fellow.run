#!/usr/bin/env bun
// Checks the build before it is deployed: every document of the installed @fellowframework/core is an HTML page
// at its own path (docs/vue.html, never docs/vue/index.html) and a Markdown file, with no broken internal link,
// no unexpanded manifest placeholder, no external Google Fonts request, and every CLI/diagnostic/import reference
// verified by `fellow docs:check`.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseSections } from '@fellowframework/ask'
import { docsTopics, frameworkManifest, frameworkVersion } from '@fellowframework/astro/docs'

const root = join(import.meta.dir, '..')
const out = join(root, 'dist')
const problems: string[] = []
const topics = docsTopics(root)
const manifest = frameworkManifest(root)
const pages = ['index.html', 'docs.html', ...topics.map((topic) => `docs/${topic.slug}.html`)]

for (const page of pages) {
  const file = join(out, page)
  if (!existsSync(file)) {
    problems.push(`${page}: missing`)
    continue
  }
  const html = readFileSync(file, 'utf8')
  if (!html.includes('<h1')) problems.push(`${page}: no <h1> in the HTML`)
  if (/fonts\.(googleapis|gstatic)\.com/.test(html)) problems.push(`${page}: still references external Google Fonts`)
  for (const [, href] of html.matchAll(/href="(\/[^"#?]*)/g)) {
    const path = href!.replace(/\/$/, '')
    const candidates = path === '' ? ['index.html'] : [path, `${path}.html`]
    if (!candidates.some((candidate) => existsSync(join(out, candidate)))) problems.push(`${page}: broken link ${href}`)
  }
}
for (const topic of topics) if (!existsSync(join(out, `docs/${topic.slug}.md`))) problems.push(`docs/${topic.slug}.md: missing`)
const sitemap = readFileSync(join(out, 'sitemap.xml'), 'utf8')
for (const file of ['llms.txt', 'llms-full.txt', 'index.md', 'sitemap.xml', 'docs.json', 'mcp.json', '_headers', '404.html', 'assets/landing.js', 'assets/fonts/fonts.css']) {
  if (!existsSync(join(out, file))) problems.push(`${file}: missing`)
}
if (existsSync(join(out, 'assets/fonts/fonts.css'))) {
  const fontsCss = readFileSync(join(out, 'assets/fonts/fonts.css'), 'utf8')
  for (const [, fontPath] of fontsCss.matchAll(/url\("(\/assets\/fonts\/[^"]+)"\)/g)) {
    if (!existsSync(join(out, fontPath!.slice(1)))) problems.push(`assets/fonts/fonts.css: missing ${fontPath}`)
  }
}
const docsJson = JSON.parse(readFileSync(join(out, 'docs.json'), 'utf8')) as { version?: string; manifest?: { mcp?: { tools?: string[] } }; pages?: unknown[] }
if (docsJson.version !== manifest.version) problems.push(`docs.json: version is ${docsJson.version}, expected ${manifest.version}`)
if (docsJson.manifest?.mcp?.tools?.length !== manifest.mcp.tools.length) problems.push('docs.json: manifest.mcp.tools missing or mismatched')
if (docsJson.pages?.length !== topics.length) problems.push(`docs.json: lists ${docsJson.pages?.length ?? 0} pages, expected ${topics.length}`)

for (const file of ['index.html', 'index.md', 'llms.txt', 'llms-full.txt']) {
  const content = readFileSync(join(out, file), 'utf8')
  const leftover = content.match(/(?<!`)\{\{(?:version|stage|stageSummary|packages|requirements|exitCodes\w*|mcp\w*|validatorRuleCount|templates\w*|notYet\w*|quickstart\w*|approvals|docs)\}\}(?!`)/)
  if (leftover) problems.push(`${file}: unexpanded placeholder ${leftover[0]}`)
}

const lost = readFileSync(join(out, '404.html'), 'utf8')
const listed = JSON.parse(/<script type="application\/json" id="fellow-pages">(.*?)<\/script>/s.exec(lost)?.[1] ?? '[]') as { path: string }[]
if (listed.length !== topics.length) problems.push(`404.html: it suggests ${listed.length} documentation pages, not the ${topics.length} there are`)
if (!lost.includes('name="robots" content="noindex')) problems.push('404.html: it must not be indexed')
if (!readFileSync(join(out, 'docs.html'), 'utf8').includes(frameworkVersion(root))) problems.push('docs.html: the framework version is not shown')

// The blog is public and indexed: every post in content/blog is a page with its own canonical and a sitemap entry.
// Nothing from content/drafts may reach the build.
const slugsIn = (dir: string) => (existsSync(join(root, dir)) ? readdirSync(join(root, dir)) : []).map((name) => name.replace(/\.md$/, ''))
const posts = slugsIn('content/blog')
for (const page of ['blog', ...posts.map((slug) => `blog/${slug}`)]) {
  const file = join(out, `${page}.html`)
  if (!existsSync(file)) {
    problems.push(`${page}.html: missing`)
    continue
  }
  const html = readFileSync(file, 'utf8')
  if (!html.includes('<h1')) problems.push(`${page}.html: no <h1> in the HTML`)
  if (html.includes('name="robots" content="noindex')) problems.push(`${page}.html: must be indexable (found noindex)`)
  if (!html.includes(`<link rel="canonical" href="https://fellow.run/${page}">`)) problems.push(`${page}.html: missing its own rel="canonical"`)
  if (!sitemap.includes(`<loc>https://fellow.run/${page}</loc>`)) problems.push(`sitemap.xml: /${page} is not listed`)
  if (page !== 'blog' && !html.includes('<fellow-comments')) problems.push(`${page}.html: missing <fellow-comments> element`)
  for (const [, src] of html.matchAll(/<img[^>]*\ssrc="(\/[^"?]*)/g)) if (!existsSync(join(out, src!))) problems.push(`${page}.html: missing image ${src}`)
  for (const [, href] of html.matchAll(/href="(\/[^"#?]*)/g)) {
    const path = href!.replace(/\/$/, '')
    const candidates = path === '' ? ['index.html'] : [path, `${path}.html`]
    if (!candidates.some((candidate) => existsSync(join(out, candidate)))) problems.push(`${page}.html: broken link ${href}`)
  }
}
const blogIndex = readFileSync(join(out, 'blog.html'), 'utf8')
for (const slug of slugsIn('content/drafts')) {
  if (existsSync(join(out, `blog/${slug}.html`)) || blogIndex.includes(slug) || sitemap.includes(slug)) problems.push(`blog/${slug}: it is a draft and must not be published`)
}
if (sitemap.match(/<loc>/g)?.length !== pages.length + 1 + posts.length) problems.push('sitemap.xml: it must list every HTML page and nothing else')
for (const indexed of ['index.html', 'docs.html']) {
  if (readFileSync(join(out, indexed), 'utf8').includes('name="robots" content="noindex')) {
    problems.push(`${indexed}: must remain indexable (found noindex)`)
  }
}

// Verify every section in llms-full.txt has a clickable fellow.run documentation URL.
const llmsSections = parseSections(readFileSync(join(out, 'llms-full.txt'), 'utf8'))
const unlinked = llmsSections.filter((section) => !section.url?.startsWith('https://fellow.run/docs'))
if (unlinked.length > 0) {
  problems.push(`llms-full.txt: ${unlinked.length} section(s) missing a documentation link (e.g. ${unlinked.slice(0, 3).map((s) => s.title).join(', ')})`)
}

// Verify commands, options, FW-* diagnostic ids and @fellowframework/* imports in the built site content.
const docsCheck = Bun.spawnSync(['bunx', 'fellow', 'docs:check', 'dist/index.html', 'dist/index.md', 'dist/llms.txt', 'dist/llms-full.txt'], {
  cwd: root,
  stdout: 'pipe',
  stderr: 'pipe',
})
if (docsCheck.exitCode !== 0) {
  const detail = [docsCheck.stdout.toString().trim(), docsCheck.stderr.toString().trim()].filter(Boolean).join('\n')
  problems.push(`fellow docs:check failed (exit ${docsCheck.exitCode}):\n${detail}`)
}

if (problems.length) {
  console.error(`The build is incomplete:\n${[...new Set(problems)].map((problem) => `  ${problem}`).join('\n')}`)
  process.exit(1)
}
console.log(`Build verified: ${pages.length} pages, ${topics.length} Markdown documents and docs:check clean for @fellowframework/core@${frameworkVersion(root)}.`)
