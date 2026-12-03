import type { APIRoute } from 'astro'
import template from '../../content/llms-full.md?raw'
import { SITE, docs, fill, text } from '../lib/site'

// The site and the whole documentation in one file. Every `## ` heading is one searchable section ("Ask the
// Fellows" and the WebMCP search split on it), so a document's headings carry its title: "## Routes — Middleware".
export const GET: APIRoute = async () => {
  const documentation = (await docs())
    .map((entry) => {
      const body = (entry.body ?? '').replace(/^# .+\n/, '').replace(/^## (.+)$/gm, (_, heading: string) => `## ${entry.data.title} — ${heading}`)
      return `## ${entry.data.title}\n\nSource: ${SITE}/docs/${entry.id}\n${body.trimEnd()}`
    })
    .join('\n\n')
  return text(`${fill(template).trimEnd()}\n\n${documentation}\n`, 'text/plain')
}
