import type { APIRoute } from 'astro'
import { SITE, docs, text } from '../lib/site'

// Only the HTML pages: the Markdown copies name their page as canonical (worker/index.ts).
export const GET: APIRoute = async () => {
  const paths = ['/', '/docs', ...(await docs()).map((entry) => `/docs/${entry.id}`)]
  const urls = paths.map((path) => `  <url><loc>${SITE}${path}</loc></url>`).join('\n')
  return text(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, 'application/xml')
}
