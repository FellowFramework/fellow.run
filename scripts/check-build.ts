#!/usr/bin/env bun
// Checks the build before it is deployed: every document of the installed @fellowframework/core is an HTML page
// at its own path (docs/vue.html, never docs/vue/index.html) and a Markdown file, with no broken internal link.
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { docsTopics, frameworkVersion } from '@fellowframework/astro/docs'

const root = join(import.meta.dir, '..')
const out = join(root, 'dist')
const problems: string[] = []
const topics = docsTopics(root)
const pages = ['index.html', 'docs.html', ...topics.map((topic) => `docs/${topic.slug}.html`)]

for (const page of pages) {
  const file = join(out, page)
  if (!existsSync(file)) {
    problems.push(`${page}: missing`)
    continue
  }
  const html = readFileSync(file, 'utf8')
  if (!html.includes('<h1')) problems.push(`${page}: no <h1> in the HTML`)
  for (const [, href] of html.matchAll(/href="(\/[^"#?]*)/g)) {
    const path = href!.replace(/\/$/, '')
    const candidates = path === '' ? ['index.html'] : [path, `${path}.html`]
    if (!candidates.some((candidate) => existsSync(join(out, candidate)))) problems.push(`${page}: broken link ${href}`)
  }
}
for (const topic of topics) if (!existsSync(join(out, `docs/${topic.slug}.md`))) problems.push(`docs/${topic.slug}.md: missing`)
const sitemap = readFileSync(join(out, 'sitemap.xml'), 'utf8')
if (sitemap.match(/<loc>/g)?.length !== pages.length) problems.push('sitemap.xml: it must list every HTML page and nothing else')
for (const file of ['llms.txt', 'llms-full.txt', 'index.md', 'sitemap.xml', 'docs.json', 'mcp.json', '_headers', '404.html', 'assets/landing.js']) {
  if (!existsSync(join(out, file))) problems.push(`${file}: missing`)
}
const lost = readFileSync(join(out, '404.html'), 'utf8')
const listed = JSON.parse(/<script type="application\/json" id="fellow-pages">(.*?)<\/script>/s.exec(lost)?.[1] ?? '[]') as { path: string }[]
if (listed.length !== topics.length) problems.push(`404.html: it suggests ${listed.length} documentation pages, not the ${topics.length} there are`)
if (!lost.includes('name="robots" content="noindex"')) problems.push('404.html: it must not be indexed')
if (!readFileSync(join(out, 'docs.html'), 'utf8').includes(frameworkVersion(root))) problems.push('docs.html: the framework version is not shown')

if (problems.length) {
  console.error(`The build is incomplete:\n${[...new Set(problems)].map((problem) => `  ${problem}`).join('\n')}`)
  process.exit(1)
}
console.log(`Build verified: ${pages.length} pages and ${topics.length} Markdown documents from @fellowframework/core@${frameworkVersion(root)}.`)
