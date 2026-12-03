/* fellow.run — page logic.
   Everything here is progressive: the page reads fine without it. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const SITE = 'https://fellow.run';
  const REPO = 'https://github.com/FellowFramework/fellow';
  const VERSION = document.querySelector('[data-fellow-version]')?.dataset.fellowVersion ?? '1.0.0-alpha';

  /* ------------------------------------------------------------------ */
  /* Toast                                                               */
  /* ------------------------------------------------------------------ */
  const toastEl = $('[data-toast]');
  let toastTimer;
  function toast(html, ms = 3200) {
    if (!toastEl) return;
    toastEl.innerHTML = html;
    toastEl.classList.add('show');
    look.at(toastEl, ms);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), ms);
  }
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ------------------------------------------------------------------ */
  /* The Fellows' eyes: they follow you, and look where things happen     */
  /* ------------------------------------------------------------------ */
  const look = (() => {
    const eyes = $$('.eyes .eye').map((g) => {
      const sclera = $('.sclera', g);
      const svg = g.ownerSVGElement;
      const cx = +sclera.getAttribute('cx'), cy = +sclera.getAttribute('cy');
      const rx = +sclera.getAttribute('rx'), ry = +sclera.getAttribute('ry');
      const [rxDir, ryDir] = (g.dataset.rest || '0,0').split(',').map(Number);
      return { g, svg, pupil: $('.pupil', g), cx, cy, max: Math.min(rx, ry) * 0.62, rest: [rxDir, ryDir], cur: [0, 0] };
    });
    if (!eyes.length) return { at() {} };

    let pointer = null, pointerAt = 0, focusTarget = null, focusUntil = 0, visible = true;

    addEventListener('pointermove', (e) => { pointer = [e.clientX, e.clientY]; pointerAt = performance.now(); }, { passive: true });
    addEventListener('pointerleave', () => { pointer = null; });

    // Anything marked data-look draws their attention on hover or focus.
    $$('[data-look]').forEach((el) => {
      const on = () => { focusTarget = el; focusUntil = Infinity; };
      const off = () => { if (focusTarget === el) { focusTarget = null; } };
      el.addEventListener('pointerenter', on); el.addEventListener('pointerleave', off);
      el.addEventListener('focusin', on); el.addEventListener('focusout', off);
    });

    const hero = $('.duo');
    if ('IntersectionObserver' in window && hero) {
      new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(hero);
    }

    function targetPoint() {
      const now = performance.now();
      if (focusTarget && now < focusUntil && document.contains(focusTarget)) {
        const r = focusTarget.getBoundingClientRect();
        return [r.left + r.width / 2, r.top + r.height / 2];
      }
      if (pointer && now - pointerAt < 2600) return pointer;
      return null; // rest: they look at each other
    }

    function frame() {
      if (visible) {
        const t = targetPoint();
        for (const e of eyes) {
          let goal;
          if (t) {
            const box = e.svg.getBoundingClientRect();
            const vb = e.svg.viewBox.baseVal;
            const s = box.width / vb.width;
            const ex = box.left + e.cx * s, ey = box.top + e.cy * s;
            const dx = t[0] - ex, dy = t[1] - ey;
            const d = Math.hypot(dx, dy) || 1;
            const k = Math.min(1, d / 220) * e.max;
            goal = [(dx / d) * k, (dy / d) * k];
          } else {
            goal = [e.rest[0] * e.max * 0.85, e.rest[1] * e.max * 0.85];
          }
          e.cur[0] += (goal[0] - e.cur[0]) * 0.16;
          e.cur[1] += (goal[1] - e.cur[1]) * 0.16;
          e.pupil.setAttribute('transform', `translate(${e.cur[0].toFixed(2)} ${e.cur[1].toFixed(2)})`);
        }
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);

    // Blinks: each companion on its own rhythm.
    if (!reduceMotion) {
      $$('.fellow').forEach((f) => {
        const lids = $$('.eye', f);
        const blink = () => {
          lids.forEach((l) => l.classList.add('blink'));
          setTimeout(() => lids.forEach((l) => l.classList.remove('blink')), 120);
        };
        const loop = () => {
          blink();
          if (Math.random() < 0.18) setTimeout(blink, 260);
          setTimeout(loop, 2600 + Math.random() * 4200);
        };
        setTimeout(loop, 1200 + Math.random() * 2400);
      });
    }

    return {
      at(el, ms = 2500) { focusTarget = el; focusUntil = performance.now() + ms; },
    };
  })();

  /* ------------------------------------------------------------------ */
  /* Copy helpers                                                         */
  /* ------------------------------------------------------------------ */
  const AGENT_PROMPT = [
    `Read ${SITE}/llms.txt, then ${SITE}/llms-full.txt. They describe Fellow Framework (${VERSION}), an AI-first engineering platform on Bun, Nitro 3, Vue 3 and PostgreSQL.`,
    `Help me start a Fellow app: clone ${REPO}, run \`bun install\`, create an app with \`bun packages/cli/src/bin.ts new my-app --template saas\`, then run \`fellow skills:install\` and \`fellow doctor\` inside it.`,
    'Work through the Fellow cycle: `fellow context` to understand, `fellow task:new` and `fellow task:check` to plan, generators with `--dry-run` before writing, `fellow check --tests` to verify and `fellow task:evidence` to report.',
    'Use `--json` and read exit codes (0 ok, 1 problems, 2 usage, 3 environment, 70 bug). Never run `fellow approve` for me: stop and ask me whenever an approval is needed.',
  ].join('\n\n');

  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; }
    catch {
      const ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch {}
      ta.remove(); return ok;
    }
  }

  $$('[data-copy-prompt]').forEach((b) => b.addEventListener('click', async () => {
    const ok = await copyText(AGENT_PROMPT);
    toast(ok ? 'Prompt copied. Paste it into your agent — it starts at <span class="mono">llms.txt</span> and stops for your approvals.' : 'Could not reach the clipboard. The prompt is in <span class="mono">/llms.txt</span> terms: point your agent there.', 4600);
  }));

  $$('[data-copy]').forEach((b) => b.addEventListener('click', async () => {
    const src = $(b.dataset.copy);
    if (!src) return;
    const text = src.innerText.replace(/^\$ /gm, '');
    const ok = await copyText(text);
    const old = b.textContent;
    b.textContent = ok ? 'Copied' : 'Press Ctrl+C';
    setTimeout(() => (b.textContent = old), 1600);
  }));

  /* ------------------------------------------------------------------ */
  /* Docs: llms-full.txt, split into sections, with a small BM25 search  */
  /* ------------------------------------------------------------------ */
  let docsPromise;
  function loadDocs() {
    docsPromise ??= fetch('/llms-full.txt', { cache: 'force-cache' })
      .then((r) => { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(parseSections)
      .catch(() => null);
    return docsPromise;
  }
  const STOP = new Set('a an and are as at be by can do does for from how i if in is it its of on or so that the this to what when where which who why with you your fellow'.split(' '));
  const SYN = { tenants: 'tenant', tenancy: 'tenant', isolation: 'tenant rls', apart: 'tenant isolation', separate: 'tenant isolation', npm: 'npm published', install: 'install clone quickstart', mcp: 'mcp tools', approve: 'approval', approvals: 'approval', exit: 'exit code', error: 'exit code diagnostic', agents: 'agent', test: 'tests verify', tests: 'tests verify', route: 'routes contract', routes: 'contract', ssr: 'ssr rendering' };
  const tok = (s) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').match(/[a-z0-9-]+/g)?.flatMap((w) => {
    if (STOP.has(w)) return [];
    const base = w.length > 4 && w.endsWith('s') ? w.slice(0, -1) : w;
    return SYN[w] ? [base, ...SYN[w].split(' ')] : [base];
  }) ?? [];

  function parseSections(text) {
    const parts = text.split(/\n(?=## )/);
    const sections = parts.slice(1).map((p) => {
      const title = p.match(/^## (.+)/)[1].trim();
      return { title, body: p.replace(/^## .+\n/, '').trim(), terms: tok(title + ' ' + title + ' ' + p) };
    });
    const N = sections.length, df = new Map();
    sections.forEach((s) => new Set(s.terms).forEach((t) => df.set(t, (df.get(t) || 0) + 1)));
    const avg = sections.reduce((a, s) => a + s.terms.length, 0) / N;
    return {
      sections,
      search(q, k = 3) {
        const qt = [...new Set(tok(q))];
        return sections.map((s) => {
          let score = 0;
          for (const t of qt) {
            const f = s.terms.filter((x) => x === t).length;
            if (!f) continue;
            const idf = Math.log(1 + (N - df.get(t) + 0.5) / (df.get(t) + 0.5));
            score += idf * (f * 2.2) / (f + 1.2 * (0.25 + 0.75 * s.terms.length / avg));
          }
          return { ...s, score };
        }).filter((s) => s.score > 0).sort((a, b) => b.score - a.score).slice(0, k);
      },
    };
  }

  /* ------------------------------------------------------------------ */
  /* Vertical slice planner (also a declarative WebMCP tool)              */
  /* ------------------------------------------------------------------ */
  function planSlice({ module, entity, fields }) {
    const id = /^[a-z][a-z0-9-]*$/;
    const errors = [];
    module = String(module || '').trim(); entity = String(entity || '').trim();
    if (!id.test(module)) errors.push('module must be lower case, starting with a letter (for example records)');
    if (!id.test(entity)) errors.push('entity must be lower case, starting with a letter (for example document)');
    const list = String(fields || '').split(',').map((f) => f.trim()).filter(Boolean);
    if (!list.length) errors.push('add at least one field, as name:type');
    list.forEach((f) => { if (!/^[a-z][a-zA-Z0-9_]*:[a-z][a-z0-9]*\??$/.test(f)) errors.push(`"${f}" is not name:type (add ? for optional)`); });
    if (errors.length) return { ok: false, errors };
    const target = `${module}.${entity}`;
    const f = list.join(',');
    return {
      ok: true,
      commands: [
        `fellow make:resource ${target} --fields ${f} --dry-run`,
        `fellow make:resource ${target} --fields ${f}`,
        'fellow migrate',
        'fellow check --tests',
      ],
      generates: ['entity', 'migration with row-level security', 'service', 'routes', 'permissions', 'tests, including negative authorization and cross-tenant tests'],
      note: 'Requires an existing module (fellow make:module ' + module + '). Run the --dry-run first to see the plan before anything is written.',
    };
  }

  const slice = $('#slice');
  const sliceOut = $('[data-slice-out]');
  function renderSlice(res) {
    if (!sliceOut) return;
    sliceOut.innerHTML = res.ok
      ? res.commands.map((c) => `<span class="t-dim">$</span> ${esc(c)}`).join('\n')
      : res.errors.map((e) => `<span style="color:var(--coral)">✕</span> ${esc(e)}`).join('\n');
  }
  slice?.addEventListener('submit', (e) => {
    e.preventDefault(); // no server: the plan is computed here
    const data = Object.fromEntries(new FormData(slice));
    const res = planSlice(data);
    renderSlice(res);
    if (e.agentInvoked && typeof e.respondWith === 'function') {
      e.respondWith(Promise.resolve(JSON.stringify(res, null, 2)));
      toast('An agent used <span class="mono">fellow_plan_resource</span> on this page.');
    }
  });
  slice?.addEventListener('input', () => {
    const res = planSlice(Object.fromEntries(new FormData(slice)));
    if (res.ok) renderSlice(res);
  });

  /* ------------------------------------------------------------------ */
  /* WebMCP: tools this page offers to browser agents (read-only)        */
  /* ------------------------------------------------------------------ */
  const EXIT = {
    0: 'Success.',
    1: 'Problems found: diagnostics, failing tests or generator conflicts. Read the diagnostics (FW-* ids) and fix the code.',
    2: 'Invalid usage: a wrong command, argument or option. Check `fellow help <command> --json`.',
    3: 'Environment not ready: variables, database or missing tools. Run `fellow doctor`. Test failures of category environment or infrastructure also exit 3.',
    70: 'Internal error: a bug in Fellow itself. Report it with the command and output.',
  };
  const QUICKSTART = {
    common: [],
    after: ['cd my-app', 'bun install', 'cp .env.example .env', 'bun fellow skills:install', 'bun fellow doctor', 'bun fellow migrate', 'bun fellow check --tests', 'bun fellow dev'],
  };
  const STATUS = {
    version: VERSION,
    released: '2026-12-03',
    stage: 'alpha: APIs, diagnostics and CLI output may still change before 1.0.0',
    onNpm: true,
    packages: ['@fellowframework/core', '@fellowframework/vue', '@fellowframework/build', '@fellowframework/cli', '@fellowframework/astro'],
    docs: `${SITE}/docs`,
    requirements: ['Bun >= 1.4.4', 'PostgreSQL 16', 'a PostgreSQL role that is not a superuser'],
    notYet: ['SSR of Vue components with hydration', 'React adapter', 'semantic search with embeddings', 'measurement with real agents', 'web operations dashboard', 'hosted public module registry', 'key revocation'],
    source: REPO,
  };

  const TOOLS = [
    {
      name: 'fellow_search_docs',
      title: 'Search the Fellow docs',
      description: 'Searches the Fellow Framework documentation published on fellow.run (llms-full.txt) and returns the most relevant sections as Markdown, with their section titles.',
      inputSchema: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'What to look for, in plain words. Example: "tenant isolation" or "exit code 3".' },
          limit: { type: 'integer', minimum: 1, maximum: 5, description: 'How many sections to return. Default 3.' },
        },
        required: ['query'],
      },
      annotations: { readOnlyHint: true },
      async execute({ query, limit = 3 }) {
        const docs = await loadDocs();
        if (!docs) return `Could not load ${SITE}/llms-full.txt. Fetch it directly.`;
        const hits = docs.search(query, Math.min(5, Math.max(1, limit | 0 || 3)));
        if (!hits.length) return `No section of llms-full.txt matches "${query}". The full file is at ${SITE}/llms-full.txt.`;
        return hits.map((h) => `## ${h.title}\n\n${h.body}`).join('\n\n---\n\n') + `\n\nSource: ${SITE}/llms-full.txt`;
      },
    },
    {
      name: 'fellow_get_quickstart',
      title: 'Get the Fellow quickstart',
      description: 'Returns the exact shell commands to create a new Fellow application from npm (@fellowframework/cli), for the chosen template.',
      inputSchema: {
        type: 'object',
        properties: {
          template: { type: 'string', enum: ['web', 'saas', 'module'], description: 'web: Vue application. saas: web plus accounts and per-tenant module activation. module: for module authors.' },
          name: { type: 'string', description: 'Application directory name. Default my-app.' },
        },
      },
      annotations: { readOnlyHint: true },
      async execute({ template = 'saas', name = 'my-app' }) {
        const safe = /^[a-z][a-z0-9-]*$/.test(name) ? name : 'my-app';
        const t = ['web', 'saas', 'module'].includes(template) ? template : 'saas';
        const cmds = [...QUICKSTART.common, `bunx @fellowframework/cli new ${safe} --template ${t}`, ...QUICKSTART.after.map((c) => c.replace('my-app', safe))];
        return JSON.stringify({ template: t, requirements: STATUS.requirements, commands: cmds }, null, 2);
      },
    },
    {
      name: 'fellow_explain_exit_code',
      title: 'Explain a Fellow exit code',
      description: 'Explains what a Fellow CLI exit code means and what to do next. Exit codes are public API and never renumbered.',
      inputSchema: {
        type: 'object',
        properties: { code: { type: 'integer', description: 'The exit code returned by a fellow command: 0, 1, 2, 3 or 70.' } },
        required: ['code'],
      },
      annotations: { readOnlyHint: true },
      async execute({ code }) {
        return EXIT[code] ? `Exit ${code}: ${EXIT[code]}` : `Fellow does not define exit code ${code}. Defined codes: 0, 1, 2, 3, 70.`;
      },
    },
    {
      name: 'fellow_get_status',
      title: 'Get Fellow release status',
      description: 'Returns the current Fellow version, release stage, requirements and the features that are not built yet.',
      inputSchema: { type: 'object', properties: {} },
      annotations: { readOnlyHint: true },
      async execute() { return JSON.stringify(STATUS, null, 2); },
    },
  ];
  const DECLARATIVE = {
    name: 'fellow_plan_resource',
    description: slice?.getAttribute('tooldescription') || '',
    declaredOn: 'form#slice (declarative WebMCP)',
    inputSchema: {
      type: 'object',
      properties: {
        module: { type: 'string', description: 'Module id in lower case, for example records.' },
        entity: { type: 'string', description: 'Entity name in lower case, singular, for example document.' },
        fields: { type: 'string', description: 'Comma-separated name:type pairs. A trailing ? marks an optional field.' },
      },
      required: ['module', 'entity', 'fields'],
    },
    annotations: { readOnlyHint: true },
  };

  const modelContext = document.modelContext || navigator.modelContext;
  let toolsRegistered = 0;
  const webmcpReady = (async () => {
    if (!modelContext || typeof modelContext.registerTool !== 'function') return false;
    for (const t of TOOLS) {
      const run = t.execute;
      try {
        await modelContext.registerTool({
          ...t,
          async execute(args = {}) {
            toast(`An agent used <span class="mono">${esc(t.name)}</span> on this page.`);
            return run(args);
          },
        });
        toolsRegistered++;
      } catch (err) { console.warn('[fellow] WebMCP registerTool failed for', t.name, err); }
    }
    return toolsRegistered > 0;
  })();

  /* ------------------------------------------------------------------ */
  /* Capability probe                                                     */
  /* ------------------------------------------------------------------ */
  const userLang = (navigator.language || 'en').slice(0, 2).toLowerCase();
  const LABEL = { available: ['on', 'on device'], downloadable: ['ready', 'downloadable'], downloading: ['ready', 'downloading'], unavailable: ['off', 'unavailable'], unknown: ['off', 'no answer'] };
  function setChip(cap, state, text) {
    const chip = $(`[data-cap="${cap}"] .chip`);
    if (chip) { chip.dataset.state = state; chip.textContent = text; }
  }
  async function availability(api, opts) {
    if (!(api in self)) return 'missing';
    try {
      return await Promise.race([self[api].availability(opts), new Promise((r) => setTimeout(() => r('unknown'), 5000))]);
    } catch { return 'unavailable'; }
  }
  const probe = (async () => {
    const result = {};
    const ok = await webmcpReady;
    result.webmcp = ok;
    setChip('webmcp', ok ? 'on' : 'off', ok ? `${toolsRegistered + 1} tools` : 'not here');
    const flag = $('[data-webmcp-flag]');
    if (flag && ok) { flag.dataset.on = 'true'; flag.textContent = `WebMCP · ${toolsRegistered + 1} tools`; }

    const io = [{ type: 'text', languages: ['en'] }];
    const checks = {
      prompt: ['LanguageModel', { expectedInputs: io, expectedOutputs: io }],
      translator: ['Translator', { sourceLanguage: 'en', targetLanguage: userLang === 'en' ? 'es' : userLang }],
      summarizer: ['Summarizer', undefined],
      detector: ['LanguageDetector', undefined],
    };
    await Promise.all(Object.entries(checks).map(async ([cap, [api, opts]]) => {
      const a = await availability(api, opts);
      result[cap] = a;
      if (a === 'missing') setChip(cap, 'off', 'not in browser');
      else { const [s, t] = LABEL[a] || ['off', String(a)]; setChip(cap, s, t); }
    }));
    return result;
  })();

  /* ------------------------------------------------------------------ */
  /* Agent view                                                           */
  /* ------------------------------------------------------------------ */
  const lens = $('#lens');
  const lensBody = $('[data-lens-body]');
  let lensOpener = null, currentTab = 'md';
  const cache = {};

  function hlMarkdown(text) {
    return esc(text)
      .replace(/^(#{1,6} .*)$/gm, '<span class="h">$1</span>')
      .replace(/^(&gt; .*)$/gm, '<span class="d">$1</span>')
      .replace(/`([^`\n]+)`/g, '<span class="c">`$1`</span>')
      .replace(/(https?:\/\/[^\s)<]+)/g, '<span class="a">$1</span>');
  }
  async function getText(path) {
    if (cache[path]) return cache[path];
    try {
      const r = await fetch(path, { cache: 'force-cache' });
      if (!r.ok) throw new Error(r.status);
      return (cache[path] = await r.text());
    } catch { return null; }
  }
  async function showTab(tab) {
    currentTab = tab;
    $$('.lens-tabs [role="tab"]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    if (tab === 'md' || tab === 'llms') {
      const path = tab === 'md' ? '/index.md' : '/llms.txt';
      lensBody.innerHTML = `<span class="d">GET ${SITE}${path}</span>\n\n…`;
      const t = await getText(path);
      if (currentTab !== tab) return;
      lensBody.innerHTML = `<span class="d">GET ${SITE}${path}  →  200</span>\n\n` + (t ? hlMarkdown(t) : `Open ${SITE}${path} on the live site to read it.`);
    } else if (tab === 'tools') {
      const ok = await webmcpReady;
      const head = ok
        ? `<span class="c">document.modelContext</span> · ${toolsRegistered} imperative + 1 declarative tool registered on this page.\n\n`
        : `<span class="a">This browser has no WebMCP.</span> In a WebMCP-aware browser these tools are registered on this page (Chrome: origin trial from 149, or chrome://flags/#enable-webmcp-testing).\n\n`;
      const defs = [...TOOLS.map(({ execute, ...d }) => d), DECLARATIVE];
      lensBody.innerHTML = head + defs.map((d) => hlMarkdown(`## ${d.name}\n`) + esc(JSON.stringify(d, null, 2))).join('\n\n');
    } else {
      const lines = $$('head link[rel="canonical"], head link[rel="alternate"], head meta[name="description"]').map((n) => n.outerHTML);
      const ld = $('script[type="application/ld+json"]')?.textContent.trim() || '';
      lensBody.innerHTML = '<span class="d">&lt;head&gt; — what crawlers and agents parse first</span>\n\n' + esc(lines.join('\n')) +
        '\n\n<span class="h">JSON-LD</span>\n' + esc(ld) +
        '\n\n<span class="h">HTTP</span>\n' + esc('Link: </llms.txt>; rel="alternate"; type="text/plain", </index.md>; rel="alternate"; type="text/markdown"');
    }
  }
  function setLens(open) {
    document.documentElement.dataset.lens = open ? 'agent' : 'page';
    $$('[data-lens-toggle][aria-pressed]').forEach((b) => b.setAttribute('aria-pressed', String(open)));
    if (!lens) return;
    lens.setAttribute('aria-hidden', String(!open));
    if (open) { lens.removeAttribute('inert'); showTab(currentTab); $('.lens-close', lens)?.focus(); }
    else { lens.setAttribute('inert', ''); lensOpener?.focus(); }
  }
  $$('[data-lens-toggle]').forEach((b) => b.addEventListener('click', () => {
    const open = document.documentElement.dataset.lens !== 'agent';
    if (open) lensOpener = b;
    setLens(open);
  }));
  $$('.lens-tabs [role="tab"]').forEach((b) => b.addEventListener('click', () => showTab(b.dataset.tab)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.documentElement.dataset.lens === 'agent') setLens(false);
  });
  if (location.hash === '#agent') setLens(true);

  /* ------------------------------------------------------------------ */
  /* Ask the Fellows: on-device Prompt API, grounded in llms-full.txt    */
  /* ------------------------------------------------------------------ */
  const askForm = $('[data-ask]');
  const answer = $('[data-answer]');
  let session = null;

  function showPassages(hits, why) {
    answer.innerHTML = `<p class="meta">${esc(why)}</p>` + (hits.length
      ? hits.map((h) => `<p class="src">llms-full.txt › ${esc(h.title)}</p><p class="passage">${esc(h.body.length > 520 ? h.body.slice(0, 520).replace(/\s+\S*$/, '') + ' …' : h.body)}</p>`).join('')
      : '<p>Nothing in llms-full.txt matches that. Try other words, or read the full file.</p>');
  }

  async function ask(q) {
    look.at(answer, 4000);
    answer.innerHTML = '<p class="t-dim">Looking it up…</p>';
    const docs = await loadDocs();
    if (!docs) { answer.innerHTML = '<p>Could not load <a href="/llms-full.txt">llms-full.txt</a>. Open it directly.</p>'; return; }
    const hits = docs.search(q, 3);
    const cap = await probe;
    if (!['available', 'downloadable', 'downloading'].includes(cap.prompt)) {
      showPassages(hits, 'No built-in model in this browser, so here are the matching sections, word for word:');
      return;
    }
    if (!hits.length) { answer.innerHTML = '<p>That isn\'t covered in llms-full.txt, so the Fellows won\'t guess. Try other words.</p>'; return; }
    try {
      if (!session) {
        answer.innerHTML = '<p class="t-dim">Waking the on-device model…</p>';
        session = await LanguageModel.create({
          expectedInputs: [{ type: 'text', languages: ['en'] }],
          expectedOutputs: [{ type: 'text', languages: ['en'] }],
          initialPrompts: [{
            role: 'system',
            content: 'You answer questions about Fellow Framework, using only the context you are given. If the context does not contain the answer, say that it is not covered and suggest reading https://fellow.run/llms-full.txt. Never invent commands, numbers or features. Be brief: at most five sentences. Reply in the language of the question.',
          }],
          monitor(m) {
            m.addEventListener('downloadprogress', (e) => {
              answer.innerHTML = `<p class="t-dim">Downloading the on-device model: ${Math.round(e.loaded * 100)}%. This happens once.</p>`;
            });
          },
        });
      }
      const context = hits.map((h) => `## ${h.title}\n${h.body.slice(0, 2400)}`).join('\n\n');
      const stream = session.promptStreaming(`Context:\n${context}\n\nQuestion: ${q}`);
      answer.textContent = '';
      const out = document.createElement('p');
      answer.appendChild(out);
      let text = '';
      for await (const chunk of stream) {
        text = chunk.startsWith(text) && text ? chunk : text + chunk; // works with delta and cumulative streams
        out.textContent = text;
      }
      const meta = document.createElement('p');
      meta.className = 'meta';
      meta.textContent = 'Answered on your device · from ' + hits.map((h) => h.title).join(', ');
      answer.appendChild(meta);
    } catch (err) {
      console.warn('[fellow] Prompt API', err);
      session = null;
      showPassages(hits, 'The on-device model could not answer, so here are the matching sections:');
    }
  }
  askForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = new FormData(askForm).get('q')?.toString().trim();
    if (q) ask(q);
  });
  $$('.sugg').forEach((b) => b.addEventListener('click', () => {
    const input = $('#q'); input.value = b.dataset.q; ask(b.dataset.q);
  }));

  /* ------------------------------------------------------------------ */
  /* Translate the page on device                                         */
  /* ------------------------------------------------------------------ */
  (async () => {
    const box = $('[data-translate]');
    if (!box || userLang === 'en' || !('Translator' in self)) return;
    const cap = await probe;
    if (!cap.translator || ['unavailable', 'missing'].includes(cap.translator)) return;
    let name = userLang;
    try { name = new Intl.DisplayNames([navigator.language], { type: 'language' }).of(userLang) || userLang; } catch {}
    $('[data-lang-name]', box).textContent = name;
    box.hidden = false;
    const btn = $('[data-translate-btn]', box);
    const originals = new Map();
    let translated = false, translator = null;

    function textNodes() {
      const roots = [$('main'), $('.nav-links'), $('.footer')].filter(Boolean);
      const out = [];
      for (const root of roots) {
        const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
          acceptNode: (n) => {
            if (!n.nodeValue.trim() || n.nodeValue.trim().length < 2) return NodeFilter.FILTER_REJECT;
            if (n.parentElement.closest('code, pre, .mono, script, style, svg, .lens, [data-answer], [data-translate]')) return NodeFilter.FILTER_REJECT;
            return NodeFilter.FILTER_ACCEPT;
          },
        });
        while (w.nextNode()) out.push(w.currentNode);
      }
      return out;
    }
    btn.addEventListener('click', async () => {
      if (translated) {
        originals.forEach((v, n) => (n.nodeValue = v));
        translated = false; btn.innerHTML = `Read this page in <span data-lang-name>${esc(name)}</span>`;
        document.documentElement.lang = 'en';
        return;
      }
      btn.disabled = true; btn.textContent = 'Translating on your device…';
      try {
        translator ??= await Translator.create({
          sourceLanguage: 'en', targetLanguage: userLang,
          monitor(m) { m.addEventListener('downloadprogress', (e) => { btn.textContent = `Downloading language pack: ${Math.round(e.loaded * 100)}%`; }); },
        });
        for (const n of textNodes()) {
          if (!originals.has(n)) originals.set(n, n.nodeValue);
          const src = originals.get(n);
          const lead = src.match(/^\s*/)[0], trail = src.match(/\s*$/)[0];
          n.nodeValue = lead + (await translator.translate(src.trim())) + trail;
        }
        translated = true; btn.textContent = 'Back to English';
        document.documentElement.lang = userLang;
      } catch (err) {
        console.warn('[fellow] Translator', err);
        btn.textContent = 'Translation unavailable here';
      } finally { btn.disabled = false; }
    });
  })();

  // A friendly hello for anyone reading the console — human or not.
  console.log('%c[◐ ◑] fellow', 'font-weight:700;color:#01B9E0', `\nNever build alone. Agents: start at ${SITE}/llms.txt`);
})();
