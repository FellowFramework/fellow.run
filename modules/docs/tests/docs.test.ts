import { afterAll, beforeAll, expect, test } from 'bun:test'
import { createTestApp, type TestApp } from '@fellowframework/core/testing'
import { listTopics, renderTopic } from '../services/topics'

let app: TestApp
beforeAll(async () => {
  app = await createTestApp()
})
afterAll(() => app.close())

test('every document of the installed @fellowframework/core is a page with its content in the HTML', async () => {
  const topics = listTopics()
  expect(topics.length).toBeGreaterThan(30)
  for (const topic of topics) {
    const [route, params] = topic.slug.startsWith('adr/')
      ? (['docs.decisions.show', { decision: topic.slug.slice(4) }] as const)
      : (['docs.topics.show', { topic: topic.slug }] as const)
    const response = await app.call(route, { params })
    expect(response.status).toBe(200)
    const html = response.body as string
    // Readable without JavaScript: the article is inside #app, the title and canonical are in the head.
    expect(html).toContain('<div id="app"><div><div class="docs">')
    expect(html).toContain('<article class="prose" data-docs-article><h1')
    expect(html).toContain(`<link rel="canonical" href="https://fellow.run/docs/${topic.slug}">`)
    expect(html).toContain(`href="/docs/${topic.slug}.md"`)
  }
})

test('the front-end guides exist and say what is not available', () => {
  expect(renderTopic('vue')!.title).toBe('Vue')
  expect(renderTopic('react')!.html).toContain('there is no <code>@fellowframework/react</code> package yet')
  expect(renderTopic('astro')!.html).toContain('there is no Astro integration')
})

test('links between documents point to /docs pages, and none is broken', () => {
  const known = new Set(listTopics().map((topic) => `/docs/${topic.slug}`))
  for (const topic of listTopics()) {
    const html = renderTopic(topic.slug)!.html
    expect(html).not.toMatch(/href="[^"#]*\.md(#[^"]*)?"(?! rel)/)
    for (const [, href] of html.matchAll(/href="(\/docs\/[^"#]+)/g)) expect(known.has(href!)).toBe(true)
  }
  expect(renderTopic('pages')!.html).toContain('<a class="doc-ref" href="/docs/vue"><code>fellow docs vue</code></a>')
})

test('the overview lists every topic; an unknown topic is a 404', async () => {
  const overview = (await app.call('docs.overview.show')).body as string
  for (const topic of listTopics()) expect(overview).toContain(`href="/docs/${topic.slug}"`)
  expect((await app.call('docs.topics.show', { params: { topic: 'does-not-exist' } })).status).toBe(404)
  expect((await app.call('docs.topics.show', { params: { topic: '..%2Fpackage' } })).status).toBe(422)
})
