import { fellowDocs } from '@fellowframework/astro'
import { glob } from 'astro/loaders'
import { defineCollection } from 'astro:content'
import { z } from 'astro/zod'

// The documentation is not in this repository: the loader reads it from the installed @fellowframework/core.
// Blog articles live under content/blog/*.md (English, SEO/AEO/GEO structured, noindex until 1.0).
export const collections = {
  docs: defineCollection({
    loader: fellowDocs(),
    schema: z.object({ slug: z.string(), title: z.string(), description: z.string(), group: z.string(), order: z.number() }),
  }),
  blog: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './content/blog' }),
    schema: z.object({
      title: z.string(),
      description: z.string(),
      shortAnswer: z.string(),
      publishedAt: z.string(),
      updatedAt: z.string().optional(),
      author: z.string().default('Fellow Framework'),
      status: z.enum(['concept', 'engineering', 'release']).default('engineering'),
      tags: z.array(z.string()).default([]),
      image: z.string().optional(),
      imageAlt: z.string().optional(),
      faq: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
    }),
  }),
}
