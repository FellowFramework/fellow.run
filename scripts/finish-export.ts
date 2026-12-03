#!/usr/bin/env bun
// Checks the static export before it is deployed: every documentation page of the installed
// @fellowframework/core exists as HTML with its text in the document (not only in the page JSON).
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { listTopics } from '../modules/docs/services/topics'

const out = join(import.meta.dir, '../.output/public')
const problems: string[] = []
// `/docs/vue` must be `docs/vue.html`: a `docs/vue/index.html` would make the host redirect to `/docs/vue/`.
const page = (path: string) => [join(out, path ? `${path}.html` : 'index.html')].find(existsSync)

for (const path of ['', 'docs', ...listTopics().map((topic) => `docs/${topic.slug}`)]) {
  const file = page(path)
  if (!file) problems.push(`/${path}: no HTML file`)
  else if (!/<div id="app"><div>\s*<(div|a) class=/.test(readFileSync(file, 'utf8'))) problems.push(`/${path}: the content is not in the HTML`)
}
for (const file of ['llms.txt', 'llms-full.txt', 'index.md', 'sitemap.xml', '_headers', 'docs/routes.md', 'assets/home.js']) {
  if (!existsSync(join(out, file))) problems.push(`/${file}: missing`)
}
if (problems.length) {
  console.error(`The export is incomplete:\n${problems.map((problem) => `  ${problem}`).join('\n')}`)
  process.exit(1)
}
console.log(`Export verified: ${listTopics().length + 2} pages in .output/public.`)
