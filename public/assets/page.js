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
    `Read ${SITE}/llms.txt, then ${SITE}/llms-full.txt. They describe Fellow Framework (${VERSION}), an AI-first engineering platform on Bun, Nitro 3 and PostgreSQL, with Vue 3, Astro or React on the front end.`,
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
    released: '2026-12-04',
    stage: 'alpha: APIs, diagnostics and CLI output may still change before 1.0.0',
    onNpm: true,
    packages: ['@fellowframework/core', '@fellowframework/vue', '@fellowframework/build', '@fellowframework/cli', '@fellowframework/astro', '@fellowframework/ask'],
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
      // Registered by <fellow-ask tool-name="fellow_search_docs">; listed here for the agent view.
      external: true,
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
      if (t.external) { toolsRegistered++; continue; }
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
      const defs = [...TOOLS.map(({ execute, external, ...d }) => d), DECLARATIVE];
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
  /* Ask and translation: <fellow-ask> from @fellowframework/ask         */
  /* (src/scripts/home-ask.ts). Here, only how the page reacts to it.     */
  /* ------------------------------------------------------------------ */
  const askEl = $('fellow-ask');
  askEl?.addEventListener('fellow-ask-question', () => look.at(askEl, 4000));
  document.addEventListener('fellow-ask-tool', () => toast('An agent used <span class="mono">fellow_search_docs</span> on this page.'));

  // A friendly hello for anyone reading the console — human or not.
  console.log('%c[◐ ◑] fellow', 'font-weight:700;color:#01B9E0', `\nNever build alone. Agents: start at ${SITE}/llms.txt`);
})();
