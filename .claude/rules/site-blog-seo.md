---
paths:
  - "content/blog/**/*.md"
  - "src/pages/blog/**/*.astro"
  - "src/lib/blog.ts"
---

# Blog SEO / AEO / GEO & Indexing Rules

- Write every blog post in English structured for SEO, AEO, and GEO (TL;DR short answer, FAQ frontmatter for `FAQPage` JSON-LD, self-hosted WebP images, `<fellow-comments>`).
- `/blog` and every post in `content/blog/` are public and indexed: self canonical, listed in `sitemap.xml` (`sitemap.include` in `astro.config.ts`), no `noindex`. Unpublished posts and their images wait in `content/drafts/<slug>/`, never under `public/`; `scripts/check-build.ts` enforces both.
- Keep `/` and `/docs*` indexable.
