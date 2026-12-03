import { expect, test } from 'bun:test'
import { canonicalUrl, htmlOf } from '../worker/index'

test('http and www move to https://fellow.run, keeping path and query', () => {
  expect(canonicalUrl(new URL('http://fellow.run/docs/vue?x=1'))).toBe('https://fellow.run/docs/vue?x=1')
  expect(canonicalUrl(new URL('https://www.fellow.run/'))).toBe('https://fellow.run/')
  expect(canonicalUrl(new URL('https://fellow.run/docs'))).toBeNull()
  expect(canonicalUrl(new URL('http://127.0.0.1:8787/docs'))).toBeNull()
})

test('a Markdown copy names its HTML page', () => {
  expect(htmlOf('/docs/adr/0001-x.md')).toBe('/docs/adr/0001-x')
  expect(htmlOf('/index.md')).toBe('/')
  expect(htmlOf('/llms.txt')).toBeNull()
})
