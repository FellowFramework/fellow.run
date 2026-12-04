/* fellow.run — page logic.
   Everything here is progressive: the page reads fine without it. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const SITE = 'https://fellow.run';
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
    `Help me start a Fellow app: run \`bunx @fellowframework/cli new my-app --template saas\`, then \`bun install\`, \`bun fellow skills:install\` and \`bun fellow doctor\` inside it. For the docs, connect the MCP server ${SITE}/mcp.`,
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
  /* Tools for agents: registered through WebMCP by src/scripts/home-agent.ts, */
  /* with @fellowframework/ask, from the module the /mcp server also serves.   */
  /* Here, only how the page shows them.                                       */
  /* ------------------------------------------------------------------ */
  const agentState = new Promise((resolve) => {
    const none = { webmcp: false, registered: [], tools: [] };
    const take = () => Promise.resolve(window.fellowAgent).then(resolve, () => resolve(none));
    if (window.fellowAgent) take();
    else document.addEventListener('fellow-agent-ready', take, { once: true });
    setTimeout(() => resolve(none), 8000);
  });
  document.addEventListener('fellow-agent-tool', (e) => toast(`An agent used <span class="mono">${esc(e.detail?.name || 'a tool')}</span> on this page.`));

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
    const agent = await agentState;
    // The registered tools, plus the slice planner the form declares.
    const ok = agent.registered.length > 0;
    const count = agent.registered.length + 1;
    result.webmcp = ok;
    setChip('webmcp', ok ? 'on' : 'off', ok ? `${count} tools` : 'not here');
    const flag = $('[data-webmcp-flag]');
    if (flag && ok) { flag.dataset.on = 'true'; flag.textContent = `WebMCP · ${count} tools`; }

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
      const agent = await agentState;
      const ok = agent.registered.length > 0;
      const head = ok
        ? `<span class="c">document.modelContext</span> · ${agent.registered.length} imperative + 1 declarative tool registered on this page with <span class="c">@fellowframework/ask</span>, the same ones served at ${SITE}/mcp.\n\n`
        : `<span class="a">This browser has no WebMCP.</span> In a WebMCP-aware browser these tools are registered on this page (Chrome: origin trial from 149, or chrome://flags/#enable-webmcp-testing).\n\n`;
      const defs = agent.tools.length ? agent.tools : [];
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

  // A friendly hello for anyone reading the console — human or not.
  console.log('%c[◐ ◑] fellow', 'font-weight:700;color:#01B9E0', `\nNever build alone. Agents: start at ${SITE}/llms.txt`);
})();
