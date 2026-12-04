import type { APIRoute } from 'astro'
import { docs, text, version } from '../lib/site'

// The documentation index as data: the installed Fellow version and every page. The /mcp server reads it,
// so the Worker never hard-codes a version or a page list.
export const GET: APIRoute = async () =>
  text(
    `${JSON.stringify({ version, pages: (await docs()).map((entry) => ({ id: entry.id, title: entry.data.title, description: entry.data.description ?? '' })) }, null, 2)}\n`,
    'application/json',
  )
