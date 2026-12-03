import type { APIRoute } from 'astro'
import template from '../../content/llms.md?raw'
import { SITE, docs, fill, grouped, text } from '../lib/site'

// Index for agents: content/llms.md plus one link per documentation page, as Markdown.
export const GET: APIRoute = async () => {
  const index = grouped(await docs())
    .map((group) => `## Documentation: ${group.label}\n\n${group.entries.map((entry) => `- [${entry.data.title}](${SITE}/docs/${entry.id}.md)${entry.data.description ? `: ${entry.data.description}` : ''}`).join('\n')}`)
    .join('\n\n')
  return text(fill(template).replace('{{docs}}', index), 'text/plain')
}
