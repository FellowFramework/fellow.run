import fellow from '@fellowframework/astro'
import { defineConfig } from 'astro/config'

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
    }),
  ],
})
