// Serves the static build (dist/) and writes one structured log line per request, which Workers Logs keeps
// (observability in wrangler.jsonc). `_headers` and the 404 page are applied by the assets binding.
// It also keeps the site on one address for search engines: https://fellow.run, never http or www.
import { handleMcp } from './mcp'

interface Env {
  ASSETS: { fetch(request: Request | string): Promise<Response> }
  /** Rate limit of /mcp per client address (wrangler.jsonc, ratelimits). */
  MCP_LIMITER?: { limit(options: { key: string }): Promise<{ success: boolean }> }
}

const HOST = 'fellow.run'

/** The one public address of a request, or null when it already uses it (or is not ours, e.g. local preview). */
export function canonicalUrl(url: URL): string | null {
  const www = url.hostname === `www.${HOST}`
  if (!www && url.hostname !== HOST) return null
  if (!www && url.protocol === 'https:') return null
  return `https://${HOST}${url.pathname}${url.search}`
}

/** The HTML page a Markdown copy belongs to, so search engines index the page and not the copy. */
export function htmlOf(pathname: string): string | null {
  if (pathname === '/index.md') return '/'
  const match = /^(\/docs\/.+)\.md$/.exec(pathname)
  return match ? match[1]! : null
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const started = Date.now()
    const url = new URL(request.url)
    const target = canonicalUrl(url)
    let response: Response
    if (target) {
      response = new Response(null, { status: 301, headers: { location: target } })
    } else if (url.pathname === '/mcp') {
      const key = request.headers.get('cf-connecting-ip') ?? 'unknown'
      const allowed = request.method === 'OPTIONS' || !env.MCP_LIMITER || (await env.MCP_LIMITER.limit({ key })).success
      // The request body is never logged: the log line below has only method, path and status.
      response = allowed ? await handleMcp(request, env) : new Response('Too many requests to /mcp; try again in a minute.\n', { status: 429, headers: { 'retry-after': '60' } })
    } else {
      const asset = await env.ASSETS.fetch(request)
      response = new Response(asset.body, asset)
      if (url.hostname === HOST) response.headers.set('strict-transport-security', 'max-age=31536000')
      const page = htmlOf(url.pathname)
      if (page && asset.ok) response.headers.append('link', `<https://${HOST}${page}>; rel="canonical"`)
    }
    console.log({
      method: request.method,
      host: url.hostname,
      path: url.pathname,
      status: response.status,
      ms: Date.now() - started,
      agent: request.headers.get('user-agent')?.slice(0, 160) ?? null,
      referer: request.headers.get('referer'),
      country: (request as Request & { cf?: { country?: string } }).cf?.country ?? null,
    })
    return response
  },
}
