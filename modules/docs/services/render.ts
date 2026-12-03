import { REPOSITORY, SITE, escapeHtml, frameworkVersion, markdownPath, navigation, topicPath, type Heading, type NavGroup, type RenderedTopic, type Topic } from './topics'

// The whole docs screen is rendered here, on the server, as one HTML string. The page sends it twice: inside
// <div id="app"> (`document.body`, what crawlers and agents read) and as the `screen` prop, which the Vue
// component shows with v-html and then enhances. One renderer, so the two can never differ.

const e = escapeHtml

function sidebar(groups: NavGroup[], current: string | null): string {
  const group = (item: NavGroup) => `
      <section class="docs-group">
        <h2>${e(item.label)}</h2>
        <ul>${item.topics.map((topic) => `<li><a href="${topicPath(topic.slug)}"${topic.slug === current ? ' aria-current="page"' : ''}>${e(navLabel(topic))}</a></li>`).join('')}</ul>
      </section>`
  return `
    <nav class="docs-nav" id="docs-nav" aria-label="Documentation">
      <label class="docs-filter"><span class="sr-only">Filter the documentation</span><input type="search" placeholder="Filter…" autocomplete="off" data-docs-filter></label>
      <a class="docs-home${current === null ? ' is-current' : ''}" href="/docs"${current === null ? ' aria-current="page"' : ''}>Overview</a>${groups.map(group).join('')}
      <p class="docs-empty" hidden>No page matches.</p>
    </nav>`
}

/** Decisions are listed by number and subject: "0017 · Bun and Nitro without Vite". */
const navLabel = (topic: Topic) => topic.title.replace(/^ADR (\d+)\s*[—-]\s*/, '$1 · ')

function frame(options: { current: string | null; article: string; aside?: string }): string {
  const version = frameworkVersion()
  return `<div class="docs">
  <a class="skip" href="#main">Skip to content</a>
  <header class="nav docs-top">
    <div class="docs-row">
      <a class="brand" href="/" aria-label="Fellow, home"><img src="/assets/img/mark.svg" alt="" width="34" height="34"><span>Fellow</span></a>
      <a class="docs-crumb" href="/docs">Docs</a>
      <span class="pill mono docs-version" title="Version of @fellowframework/core these pages were built from">${e(version)}</span>
      <div class="nav-actions">
        <a class="docs-link" href="/llms.txt">llms.txt</a>
        <a class="docs-link" href="https://www.npmjs.com/package/@fellowframework/core" rel="noopener">npm</a>
        <a class="docs-link" href="${REPOSITORY}" rel="noopener">GitHub</a>
        <button class="docs-menu" type="button" aria-controls="docs-nav" aria-expanded="false" data-docs-menu>Menu</button>
      </div>
    </div>
  </header>
  <div class="docs-grid">${sidebar(navigation(), options.current)}
    <main id="main" class="docs-main">${options.article}</main>
    ${options.aside ?? '<div class="docs-toc"></div>'}
  </div>
</div>`
}

function toc(headings: Heading[]): string {
  if (headings.length < 2) return '<div class="docs-toc"></div>'
  return `<aside class="docs-toc" aria-label="On this page">
      <h2>On this page</h2>
      <ul>${headings.map((heading) => `<li><a href="#${e(heading.id)}">${e(heading.text)}</a></li>`).join('')}</ul>
    </aside>`
}

export function renderTopicScreen(topic: RenderedTopic): string {
  const neighbour = (label: string, other: Topic | null, cls: string) =>
    other ? `<a class="docs-pager-link ${cls}" href="${topicPath(other.slug)}"><span>${label}</span><strong>${e(navLabel(other))}</strong></a>` : '<span></span>'
  const article = `
      <article class="prose" data-docs-article>${topic.html}</article>
      <nav class="docs-pager" aria-label="Previous and next page">${neighbour('Previous', topic.previous, 'is-previous')}${neighbour('Next', topic.next, 'is-next')}</nav>
      <footer class="docs-foot">
        <p>Built from <code>@fellowframework/core@${e(frameworkVersion())}</code>. The same page ships in the package: <code>fellow docs ${e(topic.slug)}</code>.</p>
        <p><a href="${markdownPath(topic.slug)}">This page as Markdown</a> · <a href="/llms-full.txt">Everything in one file</a></p>
      </footer>`
  return frame({ current: topic.slug, article, aside: toc(topic.headings) })
}

export function renderOverviewScreen(): string {
  const version = frameworkVersion()
  const groups = navigation()
  const cards = groups
    .map((group) => `
        <section class="docs-section">
          <h2 id="${e(group.label.toLowerCase().replace(/[^a-z]+/g, '-'))}">${e(group.label)}</h2>
          <ul class="docs-cards">${group.topics.map((topic) => `<li><a href="${topicPath(topic.slug)}"><strong>${e(navLabel(topic))}</strong><span>${e(topic.description)}</span></a></li>`).join('')}</ul>
        </section>`)
    .join('')
  const article = `
      <article class="prose docs-overview" data-docs-article>
        <h1>Fellow Framework documentation</h1>
        <p class="docs-lede">The guides, references and architecture decisions that ship inside <code>@fellowframework/core@${e(version)}</code>. The same text is read by <code>fellow docs</code> and by coding agents through <code>fellow context</code>, so these pages cannot drift from the release they describe.</p>
        <pre><code class="language-bash">bunx @fellowframework/cli new my-app
cd my-app &amp;&amp; bun install &amp;&amp; cp .env.example .env
bun fellow migrate &amp;&amp; bun fellow dev</code></pre>
        <p>Requirements: Bun 1.4.4 or newer and PostgreSQL 16 with a role that is not a superuser. Fellow is a pre-release: APIs may change before 1.0.0.</p>
        <ul class="docs-fronts">
          <li><a href="${topicPath('vue')}"><strong>Vue</strong><span>First-class: pages, typed client, forms</span></a></li>
          <li><a href="${topicPath('react')}"><strong>React</strong><span>No adapter yet: use Fellow as the API</span></a></li>
          <li><a href="${topicPath('astro')}"><strong>Astro</strong><span>No integration: static export or API</span></a></li>
        </ul>
      </article>${cards}
      <footer class="docs-foot">
        <p>For agents: <a href="/llms.txt">llms.txt</a> lists every page as Markdown, and <a href="/llms-full.txt">llms-full.txt</a> is the site in one file.</p>
      </footer>`
  return frame({ current: null, article })
}

/** Head tags shared by every docs page. */
export function docsHead(path: string, title: string, description: string, markdown?: string): string {
  const url = `${SITE}${path}`
  return [
    `<meta name="description" content="${e(description)}">`,
    `<link rel="canonical" href="${e(url)}">`,
    markdown ? `<link rel="alternate" type="text/markdown" href="${e(markdown)}" title="This page as Markdown">` : '',
    '<meta property="og:type" content="article">',
    `<meta property="og:url" content="${e(url)}">`,
    `<meta property="og:title" content="${e(title)}">`,
    `<meta property="og:description" content="${e(description)}">`,
    `<meta property="og:image" content="${SITE}/assets/img/og.png">`,
    '<meta name="twitter:card" content="summary_large_image">',
  ].join('')
}
