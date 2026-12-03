import type { APIRoute } from 'astro'
import { docs, text, type Doc } from '../../lib/site'

// Every documentation page is also served as Markdown, for agents: /docs/routes.md
export async function getStaticPaths() {
  return (await docs()).map((entry) => ({ params: { slug: entry.id }, props: { entry } }))
}

export const GET: APIRoute = ({ props }) => text((props as { entry: Doc }).entry.body ?? '', 'text/markdown')
