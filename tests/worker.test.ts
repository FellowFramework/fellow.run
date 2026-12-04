import { expect, test } from 'bun:test'
import { agentLinkHeaders, applyAgentHeaders } from '@fellowframework/astro/headers'
import worker, { canonicalUrl, htmlOf } from '../worker/index'

test('http and www move to https://fellow.run, keeping path and query', () => {
  expect(canonicalUrl(new URL('http://fellow.run/docs/vue?x=1'))).toBe('https://fellow.run/docs/vue?x=1')
  expect(canonicalUrl(new URL('https://www.fellow.run/'))).toBe('https://fellow.run/')
  expect(canonicalUrl(new URL('https://fellow.run/docs'))).toBeNull()
  expect(canonicalUrl(new URL('http://127.0.0.1:8787/docs'))).toBeNull()
})

test('a Markdown copy names its HTML page, and HTML docs pages advertise their Markdown copy', async () => {
  expect(htmlOf('/docs/adr/0001-x.md')).toBe('/docs/adr/0001-x')
  expect(htmlOf('/index.md')).toBe('/')
  expect(htmlOf('/llms.txt')).toBeNull()
  expect(agentLinkHeaders('/docs/routes', { site: 'https://fellow.run', indexMarkdown: true })).toContain('</docs/routes.md>; rel="alternate"; type="text/markdown"')

  const env = {
    ASSETS: {
      fetch: async (request: Request | string) => {
        const path = new URL(typeof request === 'string' ? request : request.url).pathname
        if (path === '/docs/routes') return new Response('<h1>Routes</h1>', { headers: { 'content-type': 'text/html', link: '</llms.txt>; rel="alternate"; type="text/plain"; title="llms.txt"' } })
        if (path === '/docs/routes.md') return new Response('# Routes\n', { headers: { 'content-type': 'text/markdown' } })
        return new Response('not found', { status: 404 })
      },
    },
  }
  const html = await worker.fetch(new Request('https://fellow.run/docs/routes'), env)
  expect(html.headers.get('link')).toContain('</docs/routes.md>; rel="alternate"; type="text/markdown"')
  expect((html.headers.get('link') ?? '').match(/<\/llms\.txt>/g)).toHaveLength(1)

  const md = await worker.fetch(new Request('https://fellow.run/docs/routes.md'), env)
  expect(md.headers.get('link')).toContain('<https://fellow.run/docs/routes>; rel="canonical"')

  expect(applyAgentHeaders(new Response('', { status: 404 }), '/docs/missing').headers.get('link')).toBeNull()
})
