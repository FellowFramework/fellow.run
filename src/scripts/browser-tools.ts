// The site's tools (src/agent/tools.ts) as a browser page offers them: the published files are read with fetch,
// and the search uses @fellowframework/ask over /llms-full.txt, the same text the /mcp server searches.
import { createAsk, type Searchable } from '@fellowframework/ask'
import { siteTools, type DocsIndex } from '../agent/tools'

const get = async (path: string) => {
  const response = await fetch(path)
  if (!response.ok) throw new Error(`${path} answered ${response.status}`)
  return response
}

let docs: Promise<DocsIndex> | null = null

/** The site's tools for this page. `search` defaults to a new index of /llms-full.txt. */
export function browserTools(search: Searchable = createAsk({ source: '/llms-full.txt' })) {
  return siteTools({
    index: () => (docs ??= get('/docs.json').then((response) => response.json() as Promise<DocsIndex>)),
    page: async (id) => (await get(`/docs/${id}.md`)).text(),
    search,
  })
}

/** Tells the page (public/assets/landing.js shows a toast) that an agent used a tool. */
export const announceUse = (name: string) => document.dispatchEvent(new CustomEvent('fellow-agent-tool', { detail: { name } }))
