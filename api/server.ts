// Native Fellow API backend for fellow.run blog authentication (Google & GitHub OAuth PKCE)
// and comments backed by PostgreSQL 19 via @fellowframework/core (Bun.SQL).
// Runs as a standalone Bun service (e.g. behind the fellow.run Cloudflare Worker same-origin proxy).
import {
  SECURITY_HEADERS,
  closeDb,
  createCommentsHandler,
  createEdgeAuth,
  createPostgresCommentStore,
  ensureCommentsSchema,
  healthHandler,
  log,
  readinessHandler,
  registerApp,
  setDraining,
  type CommentStore,
} from '@fellowframework/core'

export interface BlogApiServerOptions {
  /** Signing secret for HMAC-SHA256 session & PKCE cookies (at least 32 characters). */
  authSecret?: string
  /** Public site origin used for OAuth redirect_uri, Secure cookies, and CSRF Origin checks (e.g. https://fellow.run). */
  publicOrigin?: string
  googleClientId?: string
  googleClientSecret?: string
  githubClientId?: string
  githubClientSecret?: string
  /** Comma-separated admin identities, e.g. `github:octocat`. */
  admins?: string[]
  /** Optional shared secret checked on `x-fellow-proxy-token` for `/api/*` requests. */
  proxySecret?: string
  /** Override comment store (defaults to PostgreSQL 19 `createPostgresCommentStore()`). */
  store?: CommentStore
  /** Override outbound fetch (used in automated tests for OAuth providers). */
  oauthFetch?: (input: string | URL | Request, init?: RequestInit) => Promise<Response>
  /** Optional per-key rate limiter. */
  rateLimit?: (key: string, request: Request) => Promise<boolean> | boolean
}

export interface BlogApiApp {
  fetch(request: Request): Promise<Response>
  ensureSchema(): Promise<void>
}

const encoder = new TextEncoder()

function constantTimeEqual(a: string, b: string): boolean {
  const ba = encoder.encode(a)
  const bb = encoder.encode(b)
  if (ba.length !== bb.length) return false
  let diff = 0
  for (let i = 0; i < ba.length; i++) diff |= ba[i]! ^ bb[i]!
  return diff === 0
}

function withApiHeaders(response: Response): Response {
  const headers = new Headers(response.headers)
  for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
    if (!headers.has(key)) headers.set(key, value)
  }
  headers.set('x-robots-tag', 'noindex, nofollow')
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  })
}

function jsonError(status: number, code: string, message: string): Response {
  return withApiHeaders(
    new Response(JSON.stringify({ error: { code, message } }), {
      status,
      headers: {
        'content-type': 'application/json; charset=utf-8',
        'cache-control': 'private, no-store',
      },
    }),
  )
}

/**
 * Builds the Fellow API HTTP handler serving:
 * - `GET /__fellow/health` (liveness)
 * - `GET /__fellow/ready` (readiness: verifies PostgreSQL 19 connectivity and non-BYPASSRLS role)
 * - `/api/auth/*` (Google OIDC + GitHub OAuth 2.0 PKCE + signed HttpOnly cookie sessions)
 * - `/api/comments*` (authenticated CRUD persisted in PostgreSQL 19 via Bun.SQL)
 */
export function createBlogApiApp(options: BlogApiServerOptions): BlogApiApp {
  const store = options.store ?? createPostgresCommentStore()

  // Simple in-memory fixed-window rate limiter fallback (30 writes/min per client)
  const buckets = new Map<string, { count: number; resetAt: number }>()
  const defaultRateLimit = (key: string, request: Request): boolean => {
    const ip = request.headers.get('cf-connecting-ip') ?? request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local'
    const bucketKey = `${key}:${ip}`
    const now = Date.now()
    const current = buckets.get(bucketKey)
    if (!current || current.resetAt <= now) {
      buckets.set(bucketKey, { count: 1, resetAt: now + 60_000 })
      return true
    }
    if (current.count >= 30) return false
    current.count++
    return true
  }

  const auth =
    options.authSecret && options.authSecret.length >= 32
      ? createEdgeAuth({
          secret: options.authSecret,
          origin: options.publicOrigin,
          basePath: '/api/auth',
          providers: {
            ...(options.googleClientId && options.googleClientSecret
              ? { google: { clientId: options.googleClientId, clientSecret: options.googleClientSecret } }
              : {}),
            ...(options.githubClientId && options.githubClientSecret
              ? { github: { clientId: options.githubClientId, clientSecret: options.githubClientSecret } }
              : {}),
          },
          fetch: options.oauthFetch,
        })
      : null

  const comments = auth
    ? createCommentsHandler({
        auth,
        store,
        basePath: '/api/comments',
        admins: options.admins ?? [],
        rateLimit: options.rateLimit ?? defaultRateLimit,
      })
    : null

  return {
    async ensureSchema(): Promise<void> {
      if (!options.store) await ensureCommentsSchema()
    },

    async fetch(request: Request): Promise<Response> {
      const url = new URL(request.url)

      if (url.pathname === '/__fellow/health' && request.method === 'GET') {
        return withApiHeaders(healthHandler())
      }
      if (url.pathname === '/__fellow/ready' && request.method === 'GET') {
        return withApiHeaders(await readinessHandler())
      }

      if (options.proxySecret) {
        const provided = request.headers.get('x-fellow-proxy-token') ?? ''
        if (!provided || !constantTimeEqual(provided, options.proxySecret)) {
          return jsonError(403, 'proxy.unauthorized', 'Direct access to this API is not allowed.')
        }
      }

      if (url.pathname === '/api/auth' || url.pathname.startsWith('/api/auth/')) {
        if (!auth) {
          if (url.pathname === '/api/auth/session' && request.method === 'GET') {
            return withApiHeaders(
              new Response(JSON.stringify({ authenticated: false, user: null, csrfToken: null, providers: [] }), {
                status: 200,
                headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'private, no-store' },
              }),
            )
          }
          return jsonError(503, 'auth.not_configured', 'Authentication is not configured on this server yet.')
        }
        return withApiHeaders(await auth.fetch(request))
      }

      if (url.pathname === '/api/comments' || url.pathname.startsWith('/api/comments/')) {
        if (!comments) {
          if (request.method === 'GET') {
            const slug = url.searchParams.get('slug') ?? ''
            const list = slug ? await store.list(slug) : []
            return withApiHeaders(
              new Response(JSON.stringify({ slug, comments: list }), {
                status: 200,
                headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'private, no-store' },
              }),
            )
          }
          return jsonError(503, 'auth.not_configured', 'Authentication is not configured on this server yet.')
        }
        return withApiHeaders(await comments.fetch(request))
      }

      return jsonError(404, 'route.not_found', 'Not found.')
    },
  }
}

export function optionsFromEnv(env: Record<string, string | undefined> = process.env): BlogApiServerOptions {
  return {
    authSecret: env.AUTH_SECRET,
    publicOrigin: env.PUBLIC_ORIGIN ?? 'https://fellow.run',
    googleClientId: env.GOOGLE_CLIENT_ID,
    googleClientSecret: env.GOOGLE_CLIENT_SECRET,
    githubClientId: env.GITHUB_CLIENT_ID,
    githubClientSecret: env.GITHUB_CLIENT_SECRET,
    admins: (env.BLOG_ADMINS ?? '')
      .split(',')
      .map((entry) => entry.trim())
      .filter(Boolean),
    proxySecret: env.FELLOW_API_PROXY_SECRET,
  }
}

if (import.meta.main) {
  registerApp({ version: process.env.npm_package_version ?? 'fellow-run-api' })
  const port = Number(process.env.PORT ?? 3000)
  const app = createBlogApiApp(optionsFromEnv())

  if (process.env.DATABASE_URL) {
    await app.ensureSchema()
    log.info('fellow.api.schema_ready', {})
  }

  const server = Bun.serve({
    port,
    hostname: process.env.HOST ?? '0.0.0.0',
    fetch: (request) => app.fetch(request),
  })

  log.info('fellow.api.listening', { port: server.port, origin: process.env.PUBLIC_ORIGIN ?? 'https://fellow.run' })

  const shutdown = async (signal: string) => {
    log.info('fellow.api.shutdown', { signal })
    setDraining(true)
    await server.stop()
    await closeDb()
    process.exit(0)
  }

  process.on('SIGINT', () => void shutdown('SIGINT'))
  process.on('SIGTERM', () => void shutdown('SIGTERM'))
}
