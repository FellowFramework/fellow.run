import type { APIRoute } from 'astro'
import template from '../../content/index.md?raw'
import { fill, text } from '../lib/site'

// The home page as Markdown.
export const GET: APIRoute = () => text(fill(template), 'text/markdown')
