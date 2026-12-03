import type { APIRoute } from 'astro'
import { SITE, docs, text } from '../lib/site'

export const GET: APIRoute = async () => {
  const today = new Date().toISOString().slice(0, 10)
  const paths = ['/', '/docs', ...(await docs()).map((entry) => `/docs/${entry.id}`), '/index.md', '/llms.txt', '/llms-full.txt']
  const urls = paths.map((path) => `  <url><loc>${SITE}${path}</loc><lastmod>${today}</lastmod></url>`).join('\n')
  return text(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, 'application/xml')
}
