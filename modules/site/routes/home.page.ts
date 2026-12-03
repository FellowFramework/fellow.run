import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { definePage, z } from '@fellowframework/core'
import { frameworkVersion } from '~/modules/docs/public'

const TITLE = 'Fellow Framework — Never build alone.'
const DESCRIPTION = 'Fellow is the AI-first engineering platform on Bun, Nitro 3, Vue 3 and PostgreSQL. Every command speaks JSON, every change carries evidence, and the risky ones wait for a person.'

// The home page is authored as HTML (content/home.html). `{{version}}` is the installed @fellowframework/core.
const content = (file: string) => readFileSync(join(process.cwd(), 'content', file), 'utf8').replaceAll('{{version}}', frameworkVersion())

export default definePage({
  id: 'site.home.show',
  path: '/',
  component: 'site/Home',
  summary: 'The fellow.run home page.',
  props: z.object({ version: z.string(), screen: z.string() }),
  access: 'public',
  tenant: 'none',
  handler: () => ({ version: frameworkVersion(), screen: content('home.html') }),
  document: ({ props }) => ({
    title: TITLE,
    head: [
      `<meta name="description" content="${DESCRIPTION}">`,
      '<link rel="canonical" href="https://fellow.run/">',
      '<link rel="alternate" type="text/markdown" href="/index.md" title="This page as Markdown">',
      '<meta property="og:type" content="website">',
      '<meta property="og:url" content="https://fellow.run/">',
      `<meta property="og:title" content="${TITLE}">`,
      '<meta property="og:description" content="The AI-first engineering platform on Bun, Nitro 3, Vue 3 and PostgreSQL.">',
      '<meta property="og:image" content="https://fellow.run/assets/img/og.png">',
      '<meta name="twitter:card" content="summary_large_image">',
      content('home.jsonld.html'),
    ].join(''),
    body: `<div>${props.screen}</div>`,
  }),
})
