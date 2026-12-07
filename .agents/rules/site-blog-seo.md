---
trigger: glob
globs: "content/blog/**/*.md, src/pages/blog/**/*.astro, src/lib/blog.ts"
description: "SEO/AEO/GEO and pre-1.0 indexing rules for the fellow.run engineering blog."
---

# Blog SEO / AEO / GEO Rules

- Write every blog post in crisp, authoritative **English** structured for SEO, AEO (Answer Engine Optimization), and GEO (Generative Engine Optimization):
  - Include a direct TL;DR short answer near the top.
  - Include a structured `faq` list in frontmatter so `FAQPage` JSON-LD renders alongside `TechArticle` and `BreadcrumbList`.
  - Serve optimized self-hosted WebP images under `public/assets/img/blog/` with explicit dimensions and descriptive `alt` text.
  - Include `<fellow-comments>` for authenticated Google and GitHub discussion (zero third-party comment widgets).
- Control blog indexability exclusively through the single `BLOG_INDEXABLE` toggle in `src/lib/blog.ts`, coordinated with `public/_headers` and `worker/index.ts` (`noindexPrefixes`).
- Never emit `<link rel="canonical">` on a `noindex` page.
