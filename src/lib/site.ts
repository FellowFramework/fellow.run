import { getCollection, type CollectionEntry } from 'astro:content'
import { version } from 'virtual:fellow'

export const SITE = 'https://fellow.run'
export const REPOSITORY = 'https://github.com/FellowFramework/fellow'
export { version }

export type Doc = CollectionEntry<'docs'>

/** Every documentation page, in reading order. */
export async function docs(): Promise<Doc[]> {
  return (await getCollection('docs')).sort((a, b) => a.data.order - b.data.order)
}

export function grouped(entries: Doc[]): { label: string; entries: Doc[] }[] {
  const groups: { label: string; entries: Doc[] }[] = []
  for (const entry of entries) {
    const last = groups.at(-1)
    if (last?.label === entry.data.group) last.entries.push(entry)
    else groups.push({ label: entry.data.group, entries: [entry] })
  }
  return groups
}

/** Decisions are listed by number and subject: "0017 · Bun and Nitro without Vite". */
export const navLabel = (entry: Doc) => entry.data.title.replace(/^ADR (\d+)\s*[—-]\s*/, '$1 · ')

/** Files in content/ are templates: `{{version}}` is the installed @fellowframework/core. */
export const fill = (template: string) => template.replaceAll('{{version}}', version)

export const text = (body: string, type: string) => new Response(body, { headers: { 'content-type': `${type}; charset=utf-8` } })
