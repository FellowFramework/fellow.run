import { fellowDocs } from '@fellowframework/astro'
import { glob } from 'astro/loaders'
import { defineCollection } from 'astro:content'
import { z } from 'astro/zod'

// The documentation is not in this repository: the loader reads it from the installed @fellowframework/core.
// Blog articles live under content/blog/*.md (English, SEO/AEO/GEO structured, indexed). Unpublished ones wait in content/drafts/.
export const collections = {
  docs: defineCollection({
    loader: fellowDocs(),
    schema: z.object({ slug: z.string(), title: z.string(), description: z.string(), group: z.string(), order: z.number() }),
  }),
  blog: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './content/blog' }),
    schema: z.object({
      title: z.string(),
      /** Shorter `<title>` and social title, when the headline is long. */
      seoTitle: z.string().optional(),
      description: z.string(),
      shortAnswer: z.string(),
      publishedAt: z.string(),
      updatedAt: z.string().optional(),
      author: z.string().default('Fellow Framework'),
      status: z.enum(['concept', 'engineering', 'release']).default('engineering'),
      tags: z.array(z.string()).default([]),
      image: z.string().optional(),
      imageAlt: z.string().optional(),
      /** Visible caption of the main image. Default: `imageAlt`. */
      imageCaption: z.string().optional(),
      /** JPEG or PNG for link previews, which do not all read WebP. Default: `image`. */
      socialImage: z.string().optional(),
      faq: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
    }),
  }),
}
