// Same-origin reverse proxy for /api/auth/* and /api/comments* on fellow.run.
// Forwards requests to the standalone Bun + @fellowframework/core + PostgreSQL 19 Fellow API
// (configured via env.FELLOW_API_URL), preserving OAuth 302 redirects, multi-value Set-Cookie
// headers, CSRF tokens and X-Robots-Tag: noindex, nofollow. Zero third-party databases.

export interface BlogApiEnv {
  /** Base URL of the Fellow API backend (Bun + @fellowframework/core + PostgreSQL 19). */
  FELLOW_API_URL?: string
  /** Optional shared token sent as `x-fellow-proxy-token` to authenticate requests from this Worker. */
  FELLOW_API_PROXY_SECRET?: string
  /** Cloudflare Workers rate limit binding for mutating endpoints. */
  MCP_LIMITER?: { limit(options: { key: string }): Promise<{ success: boolean }> }
  /** Test-only upstream fetch override (e.g. in-process createBlogApiApp). */
  __apiFetch?: (request: Request) => Promise<Response>
}

const FORWARDED_REQUEST_HEADERS = [
  'accept',
  'content-type',
  'cookie',
  'origin',
  'referer',
  'user-agent',
  'x-csrf-token',
] as const

const json = (body: unknown, status = 200, extra?: Record<string, string>) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'private, no-store',
      'x-content-type-options': 'nosniff',
      'x-robots-tag': 'noindex, nofollow',
      ...extra,
    },
  })

export async function handleBlogApi(request: Request, env: BlogApiEnv): Promise<Response> {
  const url = new URL(request.url)

  // Degrade cleanly when the Fellow API backend URL has not been configured yet.
  if (!env.FELLOW_API_URL && !env.__apiFetch) {
    if (url.pathname === '/api/auth/session' && request.method === 'GET') {
      return json({ authenticated: false, user: null, csrfToken: null, providers: [] })
    }
    if (url.pathname === '/api/comments' && request.method === 'GET') {
      return json({ slug: url.searchParams.get('slug') ?? '', comments: [] })
    }
    return json(
      { error: { code: 'api.not_configured', message: 'Fellow API backend is not configured on this deployment yet.' } },
      503,
    )
  }

  // Edge rate limiting on mutating blog API calls when MCP_LIMITER is bound.
  if (env.MCP_LIMITER && !['GET', 'HEAD', 'OPTIONS'].includes(request.method)) {
    const ip = request.headers.get('cf-connecting-ip') ?? 'local'
    const { success } = await env.MCP_LIMITER.limit({ key: `blog:${request.method}:${ip}` })
    if (!success) {
      return json(
        { error: { code: 'rate_limit.exceeded', message: 'Too many requests. Please try again in a minute.' } },
        429,
        { 'retry-after': '60' },
      )
    }
  }

  const base = env.FELLOW_API_URL ? `${env.FELLOW_API_URL.replace(/\/+$/, '')}/` : `${url.origin}/`
  const upstreamUrl = new URL(`${url.pathname.replace(/^\/+/, '')}${url.search}`, base)

  const headers = new Headers()
  for (const name of FORWARDED_REQUEST_HEADERS) {
    const value = request.headers.get(name)
    if (value !== null) headers.set(name, value)
  }
  headers.set('x-forwarded-host', url.host)
  headers.set('x-forwarded-proto', url.protocol.replace(/:$/, ''))

  const clientIp = request.headers.get('cf-connecting-ip') ?? request.headers.get('x-forwarded-for')
  if (clientIp) headers.set('cf-connecting-ip', clientIp)
  if (env.FELLOW_API_PROXY_SECRET) headers.set('x-fellow-proxy-token', env.FELLOW_API_PROXY_SECRET)

  const hasBody = !['GET', 'HEAD'].includes(request.method)
  const upstreamRequest = new Request(upstreamUrl, {
    method: request.method,
    headers,
    body: hasBody ? request.body : undefined,
    redirect: 'manual',
  })

  try {
    const upstream = env.__apiFetch ? await env.__apiFetch(upstreamRequest) : await fetch(upstreamRequest)
    const responseHeaders = new Headers(upstream.headers)
    responseHeaders.set('x-robots-tag', 'noindex, nofollow')
    responseHeaders.set('x-content-type-options', 'nosniff')
    return new Response(upstream.body, {
      status: upstream.status,
      statusText: upstream.statusText,
      headers: responseHeaders,
    })
  } catch {
    return json({ error: { code: 'api.upstream_unavailable', message: 'Fellow API backend is temporarily unavailable.' } }, 502)
  }
}
