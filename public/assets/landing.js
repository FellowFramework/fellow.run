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
  /* Copy helpers & setup prompt menu                                    */
  /* ------------------------------------------------------------------ */
  const BASE_PROMPT_TAIL = [
    'Before creating any project, help me choose the right Fellow stack: call `fellow_plan_stack` (via MCP) or `bunx @fellowframework/cli@latest stack --json`, interview me in plain language (2–4 questions at a time) about what I am building, explain trade-offs and honest limits, and wait for my confirmation.',
    'Once I confirm the blueprint, save it (`bunx @fellowframework/cli@latest stack --answers \'...\' --defaults --write stack.json`) and scaffold with `bunx @fellowframework/cli@latest new <name> --stack stack.json`, then run the commands that `fellow new` lists, up to the running application.',
    'Work through the Fellow cycle: `fellow intel` and `fellow context` to understand, `fellow task:new` and `fellow task:check` to plan, generators with `--dry-run` before writing, `fellow check --tests` to verify and `fellow task:evidence` to report.',
    'Use `--json` and read exit codes (0 ok, 1 problems, 2 usage, 3 environment, 70 bug). Never run `fellow approve` for me: stop and ask me whenever an approval is needed.',
  ];

  const PROMPTS = {
    universal: {
      label: 'Any coding agent',
      text: [
        `Read ${SITE}/llms.txt, then ${SITE}/llms-full.txt (or connect the MCP server ${SITE}/mcp). They describe Fellow Framework (${VERSION}), an AI-first engineering platform on Bun, Nitro 3 and PostgreSQL, with Vue 3, Astro or React on the front end.`,
        ...BASE_PROMPT_TAIL,
      ].join('\n\n'),
    },
    claude: {
      label: 'Claude Code',
      text: [
        `Add the public Fellow docs MCP server with \`claude mcp add --transport http fellow-docs ${SITE}/mcp\` (or read ${SITE}/llms.txt and ${SITE}/llms-full.txt). They describe Fellow Framework (${VERSION}) on Bun, Nitro 3 and PostgreSQL, with Vue 3, Astro or React on the front end.`,
        ...BASE_PROMPT_TAIL,
      ].join('\n\n'),
    },
    cursor: {
      label: 'Cursor / Codex',
      text: [
        `Read ${SITE}/llms.txt and ${SITE}/llms-full.txt (or add ${SITE}/mcp in your MCP settings). They describe Fellow Framework (${VERSION}) on Bun, Nitro 3 and PostgreSQL, with Vue 3, Astro or React on the front end.`,
        ...BASE_PROMPT_TAIL,
      ].join('\n\n'),
    },
    gemini: {
      label: 'Gemini CLI / Antigravity',
      text: [
        `Read ${SITE}/llms.txt and ${SITE}/llms-full.txt (or connect MCP at ${SITE}/mcp). They describe Fellow Framework (${VERSION}) on Bun, Nitro 3 and PostgreSQL, with Vue 3, Astro or React on the front end. After scaffolding, run \`bun fellow agent:setup\` so rules, skills, subagents and hooks are configured in \`.agents/\`.`,
        ...BASE_PROMPT_TAIL,
      ].join('\n\n'),
    },
    chatgpt: {
      label: 'ChatGPT / Web agent',
      text: [
        `Read ${SITE}/llms.txt and ${SITE}/llms-full.txt. They describe Fellow Framework (${VERSION}), an AI-first engineering platform on Bun, Nitro 3 and PostgreSQL, with Vue 3, Astro or React on the front end.`,
        'Before recommending code or commands, interview me in plain language (2–4 questions at a time) about what I am building, whether I need multi-tenancy or a front end (Vue 3, React 19, Astro, or API only), explain trade-offs and honest pre-1.0 limits, and wait for my confirmation.',
        `Then give me the exact \`bunx @fellowframework/cli@latest\` commands from ${SITE}/docs/getting-started, keeping me in charge of \`fellow approve\` for any destructive migration, auth change, secret, or deploy.`,
      ].join('\n\n'),
    },
  };

  let activePromptKey = 'universal';
  const promptTextEl = $('[data-prompt-text]');
  const renderPromptPreview = () => {
    if (promptTextEl) promptTextEl.textContent = PROMPTS[activePromptKey].text;
  };
  renderPromptPreview();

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

  const menuRoot = $('[data-prompt-menu]');
  const menuToggle = $('[data-menu-toggle]', menuRoot || document);
  const dropdown = $('#prompt-dropdown');
  function setMenu(open) {
    if (!menuToggle || !dropdown) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    dropdown.hidden = !open;
  }
  menuToggle?.addEventListener('click', (e) => {
    e.stopPropagation();
    setMenu(Boolean(dropdown?.hidden));
  });
  document.addEventListener('click', (e) => {
    if (menuRoot && !menuRoot.contains(e.target)) setMenu(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && dropdown && !dropdown.hidden) {
      setMenu(false);
      menuToggle?.focus();
    }
  });

  $$('[data-copy-prompt]').forEach((b) => b.addEventListener('click', async () => {
    const entry = PROMPTS[activePromptKey];
    const ok = await copyText(entry.text);
    setMenu(false);
    toast(ok ? `Setup prompt copied (${esc(entry.label)}). Paste it into your agent — it starts at <span class="mono">llms.txt</span> and stops for your approvals.` : 'Could not reach the clipboard. Open “Inspect the exact prompt” below to copy it manually.', 4800);
  }));

  $$('[data-prompt-target]').forEach((b) => b.addEventListener('click', async () => {
    const key = b.dataset.promptTarget;
    if (!PROMPTS[key]) return;
    activePromptKey = key;
    renderPromptPreview();
    setMenu(false);
    const ok = await copyText(PROMPTS[key].text);
    toast(ok ? `Prompt copied for <strong>${esc(PROMPTS[key].label)}</strong>. Paste it in your chat — it keeps you in the approval loop.` : `Selected <strong>${esc(PROMPTS[key].label)}</strong>. Open “Inspect the exact prompt” below to copy.`, 4800);
  }));

  $$('[data-copy-url]').forEach((b) => b.addEventListener('click', async () => {
    const url = b.dataset.copyUrl;
    if (!url) return;
    setMenu(false);
    const ok = await copyText(url);
    toast(ok ? `Copied <span class="mono">${esc(url)}</span>.` : `URL: <span class="mono">${esc(url)}</span>`, 3600);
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
  /* Capability probe: probed by @fellowframework/ask in home-agent.ts.  */
  /* Here, only rendering the state chips.                               */
  /* ------------------------------------------------------------------ */
  const LABEL = { available: ['on', 'on device'], downloadable: ['ready', 'downloadable'], downloading: ['ready', 'downloading'], unavailable: ['off', 'unavailable'], unknown: ['off', 'no answer'] };
  function setChip(cap, state, text) {
    const chip = $(`[data-cap="${cap}"] .chip`);
    if (chip) { chip.dataset.state = state; chip.textContent = text; }
  }
  const probe = (async () => {
    const agent = await agentState;
    // The registered tools, plus the slice planner the form declares.
    const ok = agent.registered.length > 0;
    const count = agent.registered.length + 1;
    setChip('webmcp', ok ? 'on' : 'off', ok ? `${count} tools` : 'not here');
    const flag = $('[data-webmcp-flag]');
    if (flag && ok) { flag.dataset.on = 'true'; flag.textContent = `WebMCP · ${count} tools`; }

    const caps = agent.capabilities || { prompt: 'missing', translator: 'missing', summarizer: 'missing', detector: 'missing' };
    for (const cap of ['prompt', 'translator', 'summarizer', 'detector']) {
      const a = caps[cap] || 'missing';
      if (a === 'missing') setChip(cap, 'off', 'not in browser');
      else { const [s, t] = LABEL[a] || ['off', String(a)]; setChip(cap, s, t); }
    }
    return { webmcp: ok, ...caps };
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
