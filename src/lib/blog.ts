import { getCollection, type CollectionEntry } from 'astro:content'

/**
 * Keep `/blog` and `/blog/*` out of search indexes until Fellow 1.0 launches.
 * Flip to `true` (and add `/blog` routes to sitemap + remove `_headers`/`noindexPrefixes`) at 1.0 GA.
 */
export const BLOG_INDEXABLE = false

export type BlogEntry = CollectionEntry<'blog'>

export async function blogPosts(): Promise<BlogEntry[]> {
  const entries = await getCollection('blog')
  return entries.sort((a, b) => b.data.publishedAt.localeCompare(a.data.publishedAt))
}

export function readingMinutes(body: string | undefined): number {
  const words = (body ?? '').trim().split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / 220))
}

export function formatPostDate(iso: string): string {
  const date = new Date(iso.includes('T') ? iso : `${iso}T00:00:00Z`)
  if (Number.isNaN(date.getTime())) return iso
  return new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }).format(date)
}
