---
paths:
  - "content/blog/**/*.md"
  - "src/pages/blog/**/*.astro"
  - "src/lib/blog.ts"
---

# Blog SEO / AEO / GEO & Indexing Rules

- Write every blog post in English structured for SEO, AEO, and GEO (TL;DR short answer, FAQ frontmatter for `FAQPage` JSON-LD, self-hosted WebP images, `<fellow-comments>`).
- Keep pre-1.0 `/blog` and `/blog/*` strictly `noindex, nofollow` (HTML meta + `X-Robots-Tag` + excluded from `sitemap.xml`, no `rel="canonical"`), controlled by `BLOG_INDEXABLE` in `src/lib/blog.ts`.
- Keep `/` and `/docs*` indexable.
