#!/usr/bin/env bun
// Generates what the site derives from the installed @fellowframework/core, into public/ (all git-ignored):
//   docs/<topic>.md      every documentation page as Markdown (the HTML pages are rendered by modules/docs)
//   llms.txt             index for agents, listing those Markdown pages
//   llms-full.txt        content/llms-full.md plus the whole documentation, one section per heading
//   index.md             the home page as Markdown
//   sitemap.xml
// Runs before dev, build and check (see package.json). Nothing here is edited by hand.
import { cpSync, mkdirSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { SITE, frameworkVersion, listTopics, markdownPath, navigation, readMarkdown, topicPath } from '../modules/docs/services/topics'

const root = join(import.meta.dir, '..')
const out = join(root, 'public')
const version = frameworkVersion()
const today = new Date().toISOString().slice(0, 10)
const template = async (name: string) => (await Bun.file(join(root, 'content', name)).text()).replaceAll('{{version}}', version)

rmSync(join(out, 'docs'), { recursive: true, force: true })
mkdirSync(join(out, 'docs'), { recursive: true })
cpSync(join(root, 'node_modules/@fellowframework/core/docs'), join(out, 'docs'), { recursive: true })

const index = navigation()
  .map((group) => `## Documentation: ${group.label}\n\n${group.topics.map((topic) => `- [${topic.title}](${SITE}${markdownPath(topic.slug)})${topic.description ? `: ${topic.description}` : ''}`).join('\n')}`)
  .join('\n\n')
await Bun.write(join(out, 'llms.txt'), (await template('llms.md')).replace('{{docs}}', index))

// In llms-full.txt every `## ` heading is one searchable section ("Ask the Fellows" and the WebMCP search split on
// it), so each document's headings are prefixed with its title to stay unique: "## Routes — Middleware".
const documentation = listTopics()
  .map((topic) => {
    const body = readMarkdown(topic.slug)!
      .replace(/^# .+\n/, '')
      .replace(/^## (.+)$/gm, (_, heading: string) => `## ${topic.title} — ${heading}`)
    return `## ${topic.title}\n\nSource: ${SITE}${topicPath(topic.slug)}\n${body.trimEnd()}`
  })
  .join('\n\n')
await Bun.write(join(out, 'llms-full.txt'), `${(await template('llms-full.md')).trimEnd()}\n\n${documentation}\n`)
await Bun.write(join(out, 'index.md'), await template('index.md'))

const urls = ['/', '/docs', ...listTopics().map((topic) => topicPath(topic.slug)), '/index.md', '/llms.txt', '/llms-full.txt']
await Bun.write(
  join(out, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((url) => `  <url><loc>${SITE}${url}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`,
)
console.log(`Synced ${listTopics().length} documentation pages from @fellowframework/core@${version}.`)
