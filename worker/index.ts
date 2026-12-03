// Serves the static build (dist/) and writes one structured log line per request, which Workers Logs keeps
// (observability in wrangler.jsonc). `_headers` and the 404 page are applied by the assets binding.
interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const started = Date.now()
    const response = await env.ASSETS.fetch(request)
    const url = new URL(request.url)
    console.log({
      method: request.method,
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
