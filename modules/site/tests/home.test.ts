import { afterAll, beforeAll, expect, test } from 'bun:test'
import { createTestApp, type TestApp } from '@fellowframework/core/testing'
import { frameworkVersion } from '~/modules/docs/public'

let app: TestApp
beforeAll(async () => {
  app = await createTestApp()
})
afterAll(() => app.close())

test('site.home.show serves the home page as HTML with the installed framework version, and over Inertia', async () => {
  const html = (await app.call('site.home.show')).body as string
  expect(html).toContain('<title>Fellow Framework — Never build alone.</title>')
  expect(html).toContain('<div id="app"><div><a class="skip" href="#main">')
  expect(html).toContain(`data-fellow-version="${frameworkVersion()}"`)
  expect(html).not.toContain('{{version}}')
  expect(html).toContain('bunx @fellowframework/cli new my-app')
  const page = await app.call('site.home.show', { headers: { 'x-inertia': 'true' } })
  expect((page.body as { component: string }).component).toBe('site/Home')
})
