import { fellowDocs } from '@fellowframework/astro'
import { defineCollection } from 'astro:content'
import { z } from 'astro/zod'

// The documentation is not in this repository: the loader reads it from the installed @fellowframework/core.
export const collections = {
  docs: defineCollection({
    loader: fellowDocs(),
    schema: z.object({ slug: z.string(), title: z.string(), description: z.string(), group: z.string(), order: z.number() }),
  }),
}
