---
trigger: glob
globs: "content/blog/**/*.md, src/pages/blog/**/*.astro, src/lib/blog.ts"
description: "SEO/AEO/GEO and indexing rules for the fellow.run engineering blog."
---

# Blog SEO / AEO / GEO Rules

- Write every blog post in crisp, authoritative **English** structured for SEO, AEO (Answer Engine Optimization), and GEO (Generative Engine Optimization):
  - Include a direct TL;DR short answer near the top.
  - Include a structured `faq` list in frontmatter so `FAQPage` JSON-LD renders alongside `TechArticle` and `BreadcrumbList`.
  - Serve optimized self-hosted WebP images under `public/assets/img/blog/` with explicit dimensions and descriptive `alt` text.
  - Include `<fellow-comments>` for authenticated Google and GitHub discussion (zero third-party comment widgets).
- `/blog` and every post in `content/blog/` are public and indexed: self canonical, listed in `sitemap.xml` (`sitemap.include` in `astro.config.ts`), no `noindex`. Unpublished posts and their images wait in `content/drafts/<slug>/`, never under `public/`; `scripts/check-build.ts` enforces both.
- Never emit `<link rel="canonical">` on a `noindex` page.
