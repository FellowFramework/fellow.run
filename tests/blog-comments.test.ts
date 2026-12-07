import { afterAll, expect, test } from 'bun:test'
import { closeDb, createMemoryCommentStore, createPostgresCommentStore } from '@fellowframework/core'
import { createBlogApiApp } from '../api/server'
import worker from '../worker/index'
import { handleBlogApi, type BlogApiEnv } from '../worker/blog-api'

const SECRET = '0123456789abcdef0123456789abcdef0123456789abcdef'
const PROXY_SECRET = 'fellow-proxy-shared-secret-test-value'

function mockOAuthFetch(): (input: string | URL | Request) => Promise<Response> {
  return async (input) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    if (url === 'https://oauth2.googleapis.com/token') return Response.json({ access_token: 'g-tok' })
    if (url === 'https://openidconnect.googleapis.com/v1/userinfo') {
      return Response.json({ sub: '123', name: 'Grace Hopper', picture: 'https://lh3.googleusercontent.com/grace.png' })
    }
    if (url === 'https://github.com/login/oauth/access_token') return Response.json({ access_token: 'gh-tok' })
    if (url === 'https://api.github.com/user') {
      return Response.json({ id: 7, login: 'fellow-dev', name: 'Fellow Dev', avatar_url: 'https://avatars.githubusercontent.com/u/7' })
    }
    throw new Error(`Unexpected OAuth fetch: ${url}`)
  }
}

afterAll(async () => {
  await closeDb()
})

test('Worker marks /blog and /blog/* as X-Robots-Tag: noindex, nofollow while keeping / and /docs/* indexable', async () => {
  const assetsEnv = {
    ASSETS: { fetch: async () => new Response('<html><body>ok</body></html>', { headers: { 'content-type': 'text/html' } }) },
  }
  const blogIndex = await worker.fetch(new Request('https://fellow.run/blog'), assetsEnv)
  expect(blogIndex.headers.get('x-robots-tag')).toBe('noindex, nofollow')

  const blogPost = await worker.fetch(new Request('https://fellow.run/blog/fellow-key-concept'), assetsEnv)
  expect(blogPost.headers.get('x-robots-tag')).toBe('noindex, nofollow')

  const home = await worker.fetch(new Request('https://fellow.run/'), assetsEnv)
  expect(home.headers.get('x-robots-tag')).toBeNull()

  const docs = await worker.fetch(new Request('https://fellow.run/docs/routes'), assetsEnv)
  expect(docs.headers.get('x-robots-tag')).toBeNull()
})

test('Worker proxy degrades cleanly before FELLOW_API_URL is configured', async () => {
  const sessionRes = await handleBlogApi(new Request('https://fellow.run/api/auth/session'), {})
  expect(sessionRes.status).toBe(200)
  expect(sessionRes.headers.get('x-robots-tag')).toBe('noindex, nofollow')
  expect(await sessionRes.json()).toEqual({ authenticated: false, user: null, csrfToken: null, providers: [] })

  const listRes = await handleBlogApi(new Request('https://fellow.run/api/comments?slug=fellow-key-concept'), {})
  expect(listRes.status).toBe(200)
  expect(await listRes.json()).toEqual({ slug: 'fellow-key-concept', comments: [] })

  const postRes = await handleBlogApi(new Request('https://fellow.run/api/comments', { method: 'POST' }), {})
  expect(postRes.status).toBe(503)
  expect(postRes.headers.get('x-robots-tag')).toBe('noindex, nofollow')
})

test('Worker proxy + Fellow API enforces proxy secret, OAuth PKCE, CSRF and comment CRUD', async () => {
  const usePostgres = Boolean(process.env.DATABASE_URL)
  const store = usePostgres ? createPostgresCommentStore() : createMemoryCommentStore()
  const slug = usePostgres ? `test-${crypto.randomUUID().slice(0, 8)}` : 'fellow-key-concept'

  const api = createBlogApiApp({
    authSecret: SECRET,
    publicOrigin: 'https://fellow.run',
    googleClientId: 'google-id',
    googleClientSecret: 'google-secret',
    githubClientId: 'github-id',
    githubClientSecret: 'github-secret',
    admins: ['github:fellow-dev'],
    proxySecret: PROXY_SECRET,
    store: usePostgres ? undefined : store,
    oauthFetch: mockOAuthFetch(),
  })
  if (usePostgres) await api.ensureSchema()

  // Direct call without proxy secret is rejected; healthcheck remains open.
  expect((await api.fetch(new Request('http://api.internal/__fellow/health'))).status).toBe(200)
  expect((await api.fetch(new Request('http://api.internal/api/auth/session'))).status).toBe(403)

  if (usePostgres) {
    const ready = await api.fetch(new Request('http://api.internal/__fellow/ready'))
    expect(ready.status).toBe(200)
    const readyBody = (await ready.json()) as { ok: boolean; checks: { name: string; ok: boolean }[] }
    expect(readyBody.ok).toBe(true)
    expect(readyBody.checks.find((c) => c.name === 'database')?.ok).toBe(true)
  }

  const env: BlogApiEnv = {
    FELLOW_API_URL: 'http://api.internal',
    FELLOW_API_PROXY_SECRET: PROXY_SECRET,
    __apiFetch: (req) => api.fetch(req),
  }

  // Google OAuth sign-in through Worker proxy (302 + Set-Cookie preserved)
  const start = await handleBlogApi(new Request(`https://fellow.run/api/auth/login/google?redirect=/blog/${slug}`), env)
  expect(start.status).toBe(302)
  expect(start.headers.get('x-robots-tag')).toBe('noindex, nofollow')
  const authUrl = new URL(start.headers.get('location')!)
  expect(authUrl.searchParams.get('redirect_uri')).toBe('https://fellow.run/api/auth/callback/google')
  const state = authUrl.searchParams.get('state')!
  const stateCookie = start.headers.getSetCookie()[0]!.split(';')[0]!

  const cb = await handleBlogApi(
    new Request(`https://fellow.run/api/auth/callback/google?code=ok&state=${encodeURIComponent(state)}`, { headers: { cookie: stateCookie } }),
    env,
  )
  expect(cb.status).toBe(302)
  expect(cb.headers.get('location')).toBe(`/blog/${slug}`)
  // Callback sets both session cookie and expired state cookie (2 Set-Cookie headers preserved across proxy!)
  expect(cb.headers.getSetCookie().length).toBeGreaterThanOrEqual(2)
  const sessionCookie = cb.headers.getSetCookie().find((c) => c.startsWith('fellow_edge_session='))!.split(';')[0]!

  const session = (await (await handleBlogApi(new Request('https://fellow.run/api/auth/session', { headers: { cookie: sessionCookie } }), env)).json()) as {
    authenticated: boolean
    user: { name: string; provider: string }
    csrfToken: string
    providers: string[]
  }
  expect(session.authenticated).toBe(true)
  expect(session.providers).toEqual(['google', 'github'])
  expect(session.user).toMatchObject({ name: 'Grace Hopper', provider: 'google' })

  // Missing CSRF token is rejected
  const badCsrf = await handleBlogApi(
    new Request('https://fellow.run/api/comments', {
      method: 'POST',
      headers: { 'content-type': 'application/json', cookie: sessionCookie, origin: 'https://fellow.run' },
      body: JSON.stringify({ slug, body: 'Should fail without CSRF token' }),
    }),
    env,
  )
  expect(badCsrf.status).toBe(403)

  // Post comment through Worker proxy -> Fellow API -> store (PostgreSQL 19 when DATABASE_URL set)
  const post = await handleBlogApi(
    new Request('https://fellow.run/api/comments', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        cookie: sessionCookie,
        origin: 'https://fellow.run',
        'x-csrf-token': session.csrfToken,
      },
      body: JSON.stringify({ slug, body: 'Hardware Ed25519 approvals would be huge!' }),
    }),
    env,
  )
  expect(post.status).toBe(201)
  const { comment } = (await post.json()) as { comment: { id: string; body: string; author: { name: string } } }
  expect(comment.author.name).toBe('Grace Hopper')

  const list = (await (await handleBlogApi(new Request(`https://fellow.run/api/comments?slug=${slug}`), env)).json()) as {
    comments: { id: string; body: string }[]
  }
  expect(list.comments).toHaveLength(1)
  expect(list.comments[0]!.body).toBe('Hardware Ed25519 approvals would be huge!')

  // GitHub admin signs in and moderates the comment
  const ghStart = await handleBlogApi(new Request(`https://fellow.run/api/auth/login/github?redirect=/blog/${slug}`), env)
  const ghState = new URL(ghStart.headers.get('location')!).searchParams.get('state')!
  const ghCookie = (
    await handleBlogApi(
      new Request(`https://fellow.run/api/auth/callback/github?code=ok&state=${encodeURIComponent(ghState)}`, {
        headers: { cookie: ghStart.headers.getSetCookie()[0]!.split(';')[0]! },
      }),
      env,
    )
  ).headers
    .getSetCookie()
    .find((c) => c.startsWith('fellow_edge_session='))!
    .split(';')[0]!

  const ghSession = (await (await handleBlogApi(new Request('https://fellow.run/api/auth/session', { headers: { cookie: ghCookie } }), env)).json()) as {
    csrfToken: string
    user: { handle: string }
  }
  expect(ghSession.user.handle).toBe('fellow-dev')

  const del = await handleBlogApi(
    new Request(`https://fellow.run/api/comments/${comment.id}`, {
      method: 'DELETE',
      headers: { cookie: ghCookie, origin: 'https://fellow.run', 'x-csrf-token': ghSession.csrfToken },
    }),
    env,
  )
  expect(del.status).toBe(200)

  const afterDel = (await (await handleBlogApi(new Request(`https://fellow.run/api/comments?slug=${slug}`), env)).json()) as {
    comments: unknown[]
  }
  expect(afterDel.comments).toEqual([])
})
