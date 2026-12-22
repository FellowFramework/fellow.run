import { readdirSync } from 'node:fs'
import fellow from '@fellowframework/astro'
import { defineConfig } from 'astro/config'

const posts = readdirSync(new URL('./content/blog', import.meta.url))
  .filter((file) => file.endsWith('.md'))
  .map((file) => `/blog/${file.slice(0, -3)}`)

// fellow.run is fully static. worker/index.ts serves dist/ on Cloudflare Workers and logs each request.
export default defineConfig({
  site: 'https://fellow.run',
  trailingSlash: 'never',
  // /docs/vue is written as docs/vue.html, so its URL has no trailing slash and no redirect.
  build: { format: 'file' },
  integrations: [
    fellow({
      llms: 'content/llms.md',
      llmsFull: 'content/llms-full.md',
      indexMarkdown: 'content/index.md',
      sitemap: { include: ['/blog', ...posts] },
    }),
  ],
})
