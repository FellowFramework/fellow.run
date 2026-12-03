// Serves the static build (dist/) and writes one structured log line per request, which Workers Logs keeps
// (observability in wrangler.jsonc). `_headers` and the 404 page are applied by the assets binding.
// It also keeps the site on one address for search engines: https://fellow.run, never http or www.
interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> }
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
