/* fellow.run — the 404 page (public/404.html). Lost, but not alone.
   Plain script, no build step: served as-is from /assets. Candidates for "did you mean" come from /sitemap.xml. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SITE = 'https://fellow.run';
  const REPO = 'https://github.com/FellowFramework/fellow';

  /* ---------------- where are we ---------------- */
  let path = '/';
  try { path = decodeURIComponent(location.pathname); } catch { path = location.pathname; }
  if (path.length > 120) path = path.slice(0, 117) + '…';
  const shortPath = path.length > 28 ? path.slice(0, 26) + '…' : path;
  $$('[data-path], [data-path-inline], [data-prompt-path]').forEach((el) => (el.textContent = path));
  document.title = `404 · ${shortPath} — Lost, but not alone · Fellow`;

  const UA = navigator.userAgent || '';
  const BOT = UA.match(/ClaudeBot|Claude-User|Claude-SearchBot|anthropic-ai|GPTBot|ChatGPT-User|OAI-SearchBot|PerplexityBot|Perplexity-User|Google-Extended|Googlebot|bingbot|Applebot|DuckAssistBot|Bytespider|CCBot|meta-externalagent/i)?.[0];
  const isAgent = Boolean(BOT || navigator.webdriver);

  /* ---------------- toast & announce ---------------- */
  const toastEl = $('[data-toast]');
  let toastT;
  function toast(html, ms = 3400) {
    toastEl.innerHTML = html; toastEl.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('show'), ms);
  }
  const announce = (t) => { const a = $('[data-announce]'); a.textContent = ''; setTimeout(() => (a.textContent = t), 30); };

  /* ---------------- path-aware hints ---------------- */
  const HINTS = [
    { re: /^\/mcp(\/|\.|$)/i, hint: 'The MCP server isn\'t a page: it lives in your project. Run <code>bun fellow mcp</code> inside a Fellow app. Client config: <a href="/mcp.json"><code>/mcp.json</code></a>.', e: ['MCP? Out here?', 'It lives in the project.'], b: ['<code>bun fellow mcp</code>'] },
    { re: /^\/(wp-|wordpress|admin|administrator|phpmyadmin|\.env|\.git|\.aws|config|backup|server-status|xmlrpc)/i, hint: 'Nothing to find here. Secrets are one of the things that wait for <code>fellow approve</code>, and for a person.', e: ['Nice try.'], b: ['Secrets need a human.'] },
    { re: /^\/\.well-known/i, hint: 'No well-known file here yet. For agents, the front door is <a href="/llms.txt"><code>/llms.txt</code></a>.', e: ['Well-known? Not to me.'], b: ['Try <code>/llms.txt</code>.'] },
    { re: /^\/(api|openapi|swagger|graphql|rest)\b/i, hint: 'This site has no API. Fellow generates OpenAPI 3.1 for <em>your</em> application, from its route contracts.', e: ['An API? Here?'], b: ['Yours will have one.'] },
    { re: /^\/(llm|llms|ai|agents?|robots?|bots?)\b/i, hint: 'Agents, welcome. You probably want <a href="/llms.txt"><code>/llms.txt</code></a>, or everything at once: <a href="/llms-full.txt"><code>/llms-full.txt</code></a>.', e: ['An agent? Hi!'], b: ['<code>/llms.txt</code>, friend.'] },
    { re: /^\/docs\//i, hint: 'That guide doesn\'t exist. The closest ones are below, or browse <a href="/docs">all the documentation</a>.', e: ['Not in the docs.'], b: ['Try <code>/docs</code>.'] },
    { re: /^\/(npm|install|download|package|get|start|quickstart|getting-started|setup)\b/i, hint: 'Fellow is on npm as <code>@fellowframework/*</code>. Start with <code>bunx @fellowframework/cli new my-app</code>, or read <a href="/docs/getting-started">Getting started</a>.', e: ['Getting started?'], b: ['<code>bunx @fellowframework/cli new</code>'] },
    { re: /^\/(blog|news|changelog|releases?)\b/i, hint: `No blog yet. The release notes live in the <a href="${REPO}/blob/main/CHANGELOG.md">changelog</a>.`, e: ['No blog. Yet.'], b: ['Changelog\'s on GitHub.'] },
    { re: /^\/(pricing|price|plans|enterprise)\b/i, hint: 'Fellow is MIT-licensed. There\'s no pricing page, just the code.', e: ['Pricing?'], b: ['MIT. That\'s it.'] },
    { re: /^\/(login|signin|sign-in|signup|register|account|dashboard)\b/i, hint: 'There\'s nothing to sign in to. This site is static, and Fellow runs on your machine.', e: ['Sign in? To what?'], b: ['It runs on your machine.'] },
    { re: /\.(php|asp|aspx|jsp|cgi)$/i, hint: 'No PHP here. Just Bun.', e: ['PHP?!'], b: ['Just Bun.'] },
  ];
  const DEFAULT_HINT = { hint: 'This page is building alone. Bring the Fellows back together and they\'ll show you the way.', e: [], b: [] };
  const hint = HINTS.find((h) => h.re.test(path)) || DEFAULT_HINT;
  $('[data-hint]').innerHTML = hint.hint;
  if (isAgent) { $('[data-hello]').hidden = false; if (BOT) $('[data-hello]').textContent = ` · Hello, ${BOT}.`; }

  /* ---------------- suggestions ---------------- */
  const PAGES = [
    { href: '/', label: '/', title: 'Home', why: 'Never build alone. The whole story on one page.', kw: 'home index start fellow framework main landing site' },
    { href: '/#cycle', label: '/#cycle', title: 'The cycle', why: 'Understand, plan, change, verify, report, approve.', kw: 'cycle workflow understand plan change verify report approve task tasks evidence context' },
    { href: '/#protocol', label: '/#protocol', title: 'Protocol and MCP', why: 'Exit codes, and the MCP server inside every project.', kw: 'protocol mcp exit codes code tools server json agent model context' },
    { href: '/mcp.json', label: '/mcp.json', title: 'MCP client config', why: 'Run bun fellow mcp from a Fellow project.', kw: 'mcp json config client server claude cursor setup model context protocol' },
    { href: '/#contracts', label: '/#contracts', title: 'Contracts', why: 'defineRoute, OpenAPI 3.1, two-layer tenant isolation.', kw: 'contracts contract routes route api openapi defineroute tenant tenants tenancy rls schema zod security' },
    { href: '/#ask', label: '/#ask', title: 'Ask the Fellows', why: 'On-device answers from llms-full.txt.', kw: 'ask question questions help chat search ai prompt faq' },
    { href: '/#status', label: '/#status', title: 'Status', why: 'Alpha, and honest about what isn\'t built yet.', kw: 'status roadmap version alpha release ssr missing todo' },
    { href: '/#start', label: '/#start', title: 'Start', why: 'Create your first app.', kw: 'start install quickstart setup new template bun download get' },
    { href: '/llms.txt', label: '/llms.txt', title: 'llms.txt', why: 'The front door for agents.', kw: 'llms llm txt agents agent ai index robots bot' },
    { href: '/llms-full.txt', label: '/llms-full.txt', title: 'llms-full.txt', why: 'Everything on the site, in one Markdown file.', kw: 'llms full docs documentation markdown context everything all' },
    { href: '/index.md', label: '/index.md', title: 'index.md', why: 'The home page as Markdown.', kw: 'markdown md index text plain readme' },
    { href: '/docs', label: '/docs', title: 'Documentation', why: 'Every guide, rendered from the framework itself.', kw: 'docs doc documentation guide guides reference manual learn' },
    { href: '/docs/getting-started', label: '/docs/getting-started', title: 'Getting started', why: 'bunx @fellowframework/cli new, then migrate and dev.', kw: 'getting started start install quickstart setup new template first' },
    { href: 'https://www.npmjs.com/org/fellowframework', label: 'npm › @fellowframework', title: 'Packages on npm', why: 'Every @fellowframework package, in alpha.', kw: 'npm package packages install registry bun add' },
    { href: `${REPO}/blob/main/CHANGELOG.md`, label: 'github › changelog', title: 'Changelog', why: 'Release notes for every version.', kw: 'changelog release releases notes news blog version updates' },
    { href: REPO, label: 'github', title: 'Source on GitHub', why: 'MIT. Bun only.', kw: 'github source code repo repository git clone contribute license issues' },
  ];
  PAGES.forEach((p) => (p.words = p.kw.split(' ')));
  // Every documentation page joins the candidates, from the sitemap the site already publishes.
  const titleOf = (slug) => slug.split(/[-/]/).filter(Boolean).map((w) => (w.length <= 3 && /^(api|adr|cli|mcp|rls|ssr|sse)$/.test(w) ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1))).join(' ');
  async function loadSitemap() {
    try {
      const r = await fetch('/sitemap.xml', { cache: 'force-cache' });
      if (!r.ok) return false;
      const xml = await r.text();
      let added = 0;
      for (const [, loc] of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
        let p; try { p = new URL(loc).pathname; } catch { continue; }
        const m = /^\/docs\/(.+)$/.exec(p);
        if (!m || PAGES.some((x) => x.href === p)) continue;
        const slug = m[1];
        const adr = /^adr\/(\d+)-(.+)$/.exec(slug);
        const title = adr ? `ADR ${adr[1]} · ${titleOf(adr[2])}` : titleOf(slug);
        const kw = `${slug.replace(/[-/]/g, ' ')} docs guide${adr ? ' adr decision' : ''}`;
        PAGES.push({ href: p, label: p, title, why: adr ? 'Architecture decision record.' : 'Guide in the documentation.', kw, words: kw.split(' ') });
        added++;
      }
      return added > 0;
    } catch { return false; }
  }
  function lev(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 9;
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  }
  const tokens = (s) => (s.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase().match(/[a-z0-9]+/g) || []).filter((t) => !['html', 'htm', 'www', 'the', 'a', 'of', 'and'].includes(t));
  function findPages(q, k = 3) {
    const qt = tokens(q);
    const scored = PAGES.map((p) => {
      let s = 0;
      for (const t of qt) {
        let best = 0;
        for (const w of p.words) {
          if (w === t) best = Math.max(best, 3);
          else if (t.length >= 3 && w.length >= 3 && (w.startsWith(t) || t.startsWith(w))) best = Math.max(best, 2);
          else if (t.length >= 4) { const L = lev(t, w); if (L <= 1) best = Math.max(best, 1.5); else if (L <= 2 && t.length >= 6) best = Math.max(best, 1); }
        }
        s += best;
      }
      return { ...p, score: s };
    }).sort((a, b) => b.score - a.score);
    let top = scored.filter((p) => p.score > 0).slice(0, k);
    if (top.length < k) {
      for (const fb of ['/', '/llms.txt', REPO]) {
        if (top.length >= k) break;
        if (!top.some((t) => t.href === fb)) top.push({ ...PAGES.find((p) => p.href === fb), score: 0 });
      }
    }
    const max = Math.max(1, ...top.map((t) => t.score));
    return top.map((t) => ({ href: t.href, label: t.label, title: t.title, why: t.why, score: +(t.score / max).toFixed(2) }));
  }
  let suggestions = findPages(path);
  function renderSuggestions() {
  $('[data-suggest]').innerHTML = suggestions.map((s) => `
    <li><a class="sug" href="${esc(s.href)}">
      <span class="sug-path">${esc(s.label)}</span>
      <span class="sug-title">${esc(s.title)}</span>
      <p class="sug-why">${esc(s.why)}</p>
      <span class="sug-score" aria-hidden="true"><i style="--s:${Math.max(0.12, s.score)}"></i></span>
    </a></li>`).join('');
  // Machine-readable details for agents
  const info = (() => { try { return JSON.parse($('#fellow-404').textContent); } catch { return {}; } })();
  info.requested_path = path;
  info.suggestions = suggestions.map((s) => ({ url: s.href.startsWith('http') ? s.href : SITE + s.href, title: s.title, why: s.why }));
  $('#fellow-404').textContent = JSON.stringify(info, null, 2);
  }
  renderSuggestions();
  loadSitemap().then((more) => { if (more) { suggestions = findPages(path); renderSuggestions(); } });

  /* ---------------- the stage ---------------- */
  const stage = $('[data-stage]');
  const arena = $('[data-arena]');
  const duo = $('[data-duo]');
  const explorer = $('[data-explorer]');
  const builder = $('[data-builder]');
  const bubbleE = $('[data-bubble-e]');
  const bubbleB = $('[data-bubble-b]');
  const reuniteBtn = $('[data-reunite]');

  let x = 0, target = 0, startX = 0, minX = 0, ew = 0;
  let dragging = false, grab = 0, downAt = null, reunited = false, snapping = false, snapSource = '';
  let lastPointer = null, lastPointerAt = 0, lastInteract = performance.now();

  function measure() {
    const d = duo.getBoundingClientRect();
    const a = arena.getBoundingClientRect();
    ew = d.width * 0.4986;
    minX = a.left - d.left + 6;
    startX = Math.min(-ew * 0.7, Math.max(minX, a.left + a.width * 0.06 - d.left));
    if (!reunited && !dragging && !snapping && x === 0) { x = target = startX; }
    if (!reunited) { x = clamp(x, minX, 0); target = clamp(target, minX, -ew * 0.45); }
  }
  addEventListener('resize', measure);

  function setX(v) { x = v; explorer.style.setProperty('--x', `${x.toFixed(1)}px`); }
  function face(dir) { explorer.classList.toggle('face-left', dir < 0); }
  function hop(el) { el.classList.remove('hop'); void el.offsetWidth; el.classList.add('hop'); setTimeout(() => el.classList.remove('hop'), 650); }

  /* bubbles */
  let bubbleT = {};
  function say(which, html, ms = 2600) {
    const el = which === 'e' ? bubbleE : bubbleB;
    el.innerHTML = html; el.classList.add('show');
    clearTimeout(bubbleT[which]); bubbleT[which] = setTimeout(() => el.classList.remove('show'), ms);
  }
  const LOST_E = [`<code>${esc(shortPath)}</code>?`, 'Hm. Not here.', 'Builder?', 'Was it this way?', ...hint.e];
  const LOST_B = ['Over here!', ...hint.b, 'Bring them to me.'];
  if (isAgent) LOST_E.unshift('Hello, agent.');
  let chatter = 0;
  function chat() {
    if (!reunited && !dragging) {
      if (chatter % 2 === 0) say('e', LOST_E[(chatter / 2) % LOST_E.length]);
      else say('b', LOST_B[((chatter - 1) / 2) % LOST_B.length]);
      chatter++;
    }
    setTimeout(chat, reunited ? 6000 : rand(2600, 3800));
  }

  /* wander */
  let nextWander = 0;
  function wander(now) {
    if (now > nextWander) {
      const span = Math.min(70, ew * 0.45);
      target = clamp(startX + rand(-span, span), minX, -ew * 0.45);
      nextWander = now + rand(2200, 4600);
    }
  }

  /* drag */
  explorer.addEventListener('pointerdown', (e) => {
    if (reunited) return;
    dragging = true; downAt = { x: e.clientX, y: e.clientY, t: performance.now() };
    const d = duo.getBoundingClientRect();
    grab = e.clientX - (d.left + x);
    explorer.setPointerCapture(e.pointerId);
    explorer.classList.add('dragging'); explorer.classList.remove('walking');
    lastInteract = performance.now();
    say('e', 'Wheee.', 1200);
  });
  explorer.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const d = duo.getBoundingClientRect();
    const nx = clamp(e.clientX - d.left - grab, minX, 0);
    if (Math.abs(nx - x) > 0.5) face(nx > x ? 1 : -1);
    setX(nx); target = nx;
    if (x > -ew * 0.4) say('b', 'Almost!', 900);
  });
  const endDrag = (e) => {
    if (!dragging) return;
    dragging = false; explorer.classList.remove('dragging');
    const moved = downAt && Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 6;
    if (x > -ew * 0.24) reunite('drag');
    else if (!moved) { hop(explorer); say('e', LOST_E[Math.floor(Math.random() * LOST_E.length)]); }
    else { startX = clamp(x, minX, -ew * 0.45); target = startX; }
  };
  explorer.addEventListener('pointerup', endDrag);
  explorer.addEventListener('pointercancel', endDrag);
  explorer.addEventListener('click', (e) => { if (e.detail === 0) reunite('keyboard'); });
  explorer.addEventListener('keydown', (e) => {
    if (reunited) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const step = e.key === 'ArrowRight' ? 32 : -32;
      face(step); target = clamp(x + step, minX, 0); startX = clamp(target, minX, -ew * 0.45);
      if (target > -ew * 0.24) setTimeout(() => reunite('keyboard'), 250);
    }
  });
  builder.addEventListener('pointerenter', () => { hop(builder); });
  reuniteBtn.addEventListener('click', () => (reunited ? separate() : reunite('button')));

  /* reunite / separate */
  function reunite(source) {
    if (reunited || snapping) return false;
    snapping = true; snapSource = source; target = 0; face(1);
    say('e', 'Coming!', 1000);
    return true;
  }
  function arrive(source) {
    snapping = false; reunited = true; setX(0);
    stage.classList.add('reunited'); document.body.classList.add('reunited-page');
    explorer.classList.add('happy'); builder.classList.add('happy');
    hop(explorer); setTimeout(() => hop(builder), 120);
    $('[data-title]').textContent = 'Found each other.';
    $('[data-hint]').innerHTML = 'Better together. Now let\'s find your page: <a href="#found-title">here\'s where you might have meant to go</a>.';
    $('[data-how]').lastChild.textContent = 'Reunited. Never build alone.';
    reuniteBtn.textContent = 'Separate them again';
    say('e', 'Found you.', 2400); setTimeout(() => say('b', 'Never build alone.', 2600), 700);
    const r = duo.getBoundingClientRect();
    confetti(r.left + r.width / 2, r.top + r.height * 0.3);
    field.wave(r.left + r.width / 2, r.top + r.height * 0.6);
    announce('The Explorer and the Builder are together again.');
    if (source === 'agent') toast('An agent reunited the Fellows. <span class="mono">[◐ ◑]</span>');
    setTimeout(() => { explorer.classList.remove('happy'); builder.classList.remove('happy'); }, 2600);
  }
  function separate() {
    reunited = false;
    stage.classList.remove('reunited'); document.body.classList.remove('reunited-page');
    $('[data-title]').textContent = 'Lost, but not alone.';
    $('[data-hint]').innerHTML = hint.hint;
    $('[data-how]').lastChild.textContent = 'Drag the Explorer back to the Builder';
    reuniteBtn.textContent = 'Reunite them';
    measure(); target = startX; nextWander = performance.now() + 3000;
    say('e', 'Wait, where…', 1600);
  }

  /* eyes */
  const eyes = $$('.eyes .eye').map((g) => {
    const svg = g.ownerSVGElement;
    return { g, svg, pupil: $('.pupil', g), cx: +g.dataset.cx, cy: +g.dataset.cy, max: +g.dataset.max, who: g.closest('.explorer') ? 'e' : 'b', cur: [0, 0], vbw: svg.viewBox.baseVal.width };
  });
  let searchPoint = null, nextSearch = 0;
  addEventListener('pointermove', (e) => { lastPointer = [e.clientX, e.clientY]; lastPointerAt = performance.now(); }, { passive: true });
  function faceCenter(el) { const r = el.getBoundingClientRect(); return [r.left + r.width * 0.65, r.top + r.height * 0.2]; }

  function lookTarget(who, now) {
    if (who === 'e') {
      if (dragging || snapping) return faceCenter(builder);
      if (reunited) return lastPointer && now - lastPointerAt < 2500 ? lastPointer : faceCenter(builder);
      if (lastPointer && now - lastPointerAt < 2500) return lastPointer;
      if (now > nextSearch) {
        const a = arena.getBoundingClientRect();
        searchPoint = Math.random() < 0.35 ? faceCenter(builder) : [rand(a.left, a.right), rand(a.top - 100, a.top + a.height * 0.5)];
        nextSearch = now + rand(900, 1800);
      }
      return searchPoint;
    }
    if (reunited && lastPointer && now - lastPointerAt < 2500) return lastPointer;
    const r = explorer.getBoundingClientRect();
    return [r.left + r.width * 0.5, r.top + r.height * 0.3];
  }

  /* blink */
  if (!reduceMotion) {
    [explorer, builder].forEach((f) => {
      const lids = $$('.eye', f);
      const blink = () => { if (f.classList.contains('happy')) return; lids.forEach((l) => l.classList.add('blink')); setTimeout(() => lids.forEach((l) => l.classList.remove('blink')), 120); };
      const loop = () => { blink(); if (Math.random() < 0.2) setTimeout(blink, 250); setTimeout(loop, rand(2400, 6000)); };
      setTimeout(loop, rand(900, 2600));
    });
  }

  /* main loop */
  let lastT = performance.now();
  function frame(now) {
    const dt = Math.min(48, now - lastT) / 16.67; lastT = now;
    if (!dragging) {
      if (snapping) {
        const nx = x + (0 - x) * Math.min(1, 0.11 * dt);
        setX(Math.abs(nx) < 0.8 ? 0 : nx);
        explorer.classList.toggle('walking', !reduceMotion && Math.abs(x) > 2);
        if (x === 0) { explorer.classList.remove('walking'); arrive(snapSource); }
      } else if (!reunited) {
        if (!reduceMotion) wander(now);
        const dx = (target - x) * Math.min(1, 0.035 * dt);
        if (Math.abs(target - x) > 0.6) { setX(x + dx); face(dx); explorer.classList.toggle('walking', !reduceMotion && Math.abs(dx) > 0.25); }
        else { explorer.classList.remove('walking'); if (now - lastInteract > 1500) face(1); }
      }
    }
    for (const e of eyes) {
      const t = lookTarget(e.who, now);
      let goal = [0, 0];
      if (t) {
        const box = e.svg.getBoundingClientRect();
        const s = box.width / e.vbw;
        const flipped = e.who === 'e' && explorer.classList.contains('face-left');
        const ex = flipped ? box.right - e.cx * s : box.left + e.cx * s;
        const ey = box.top + e.cy * s;
        let dx = t[0] - ex; const dy = t[1] - ey;
        const d = Math.hypot(dx, dy) || 1;
        const k = Math.min(1, d / 200) * e.max;
        if (flipped) dx = -dx;
        goal = [(dx / d) * k, (dy / d) * k];
      }
      e.cur[0] += (goal[0] - e.cur[0]) * 0.18; e.cur[1] += (goal[1] - e.cur[1]) * 0.18;
      e.pupil.setAttribute('transform', `translate(${e.cur[0].toFixed(2)} ${e.cur[1].toFixed(2)})`);
    }
    requestAnimationFrame(frame);
  }

  /* ---------------- reactive dot field ---------------- */
  const field = (() => {
    const cv = $('[data-field]'); const ctx = cv.getContext('2d');
    let W = 0, H = 0, dpr = 1, dots = [], waves = [], visible = true;
    const GAP = 28;
    function resize() {
      const r = stage.getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1);
      W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dots = [];
      for (let y = GAP / 2; y < H; y += GAP) for (let xx = GAP / 2; xx < W; xx += GAP) dots.push([xx, y]);
      if (reduceMotion) draw(performance.now());
    }
    function draw(now) {
      ctx.clearRect(0, 0, W, H);
      const r = stage.getBoundingClientRect();
      const p = lastPointer && now - lastPointerAt < 4000 ? [lastPointer[0] - r.left, lastPointer[1] - r.top] : null;
      waves = waves.filter((w) => now - w.t < 1800);
      for (const [dx0, dy0] of dots) {
        let dx = dx0, dy = dy0, a = 0.13, col = null;
        const amb = Math.sin(dx0 * 0.012 + now * 0.0012) * Math.cos(dy0 * 0.014 + now * 0.0009);
        a += amb * 0.05;
        if (p) {
          const vx = dx0 - p[0], vy = dy0 - p[1]; const d = Math.hypot(vx, vy);
          if (d < 160) { const f = (1 - d / 160) ** 2; dx += (vx / (d || 1)) * f * 16; dy += (vy / (d || 1)) * f * 16; a += f * 0.75; col = dx0 < W / 2 ? '1,185,224' : '254,168,0'; }
        }
        for (const w of waves) {
          const R = (now - w.t) * 0.9; const vx = dx0 - w.x, vy = dy0 - w.y; const d = Math.hypot(vx, vy);
          const band = Math.abs(d - R);
          if (band < 46) { const f = (1 - band / 46) * (1 - (now - w.t) / 1800); dx += (vx / (d || 1)) * f * 10; dy += (vy / (d || 1)) * f * 10; a += f * 0.9; col = vx < 0 ? '1,185,224' : '254,168,0'; }
        }
        ctx.fillStyle = col ? `rgba(${col},${Math.min(1, a)})` : `rgba(148,163,184,${Math.max(0.05, a)})`;
        ctx.fillRect(dx - 1, dy - 1, 2, 2);
      }
    }
    function loop(now) { if (visible && !reduceMotion) draw(now); requestAnimationFrame(loop); }
    if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(stage);
    addEventListener('resize', resize);
    return {
      start() { resize(); requestAnimationFrame(loop); },
      wave(cx, cy) { const r = stage.getBoundingClientRect(); waves.push({ x: cx - r.left, y: cy - r.top, t: performance.now() }); },
    };
  })();

  /* ---------------- confetti ---------------- */
  const confettiCv = $('[data-confetti]');
  const cctx = confettiCv.getContext('2d');
  let parts = [], confettiOn = false;
  function confetti(cx, cy) {
    if (reduceMotion) return;
    const dpr = Math.min(2, devicePixelRatio || 1);
    confettiCv.width = innerWidth * dpr; confettiCv.height = innerHeight * dpr; cctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const COLORS = ['#01B9E0', '#00A3D7', '#FEA800', '#FE682D', '#F5F7FA'];
    for (let i = 0; i < 170; i++) {
      const a = rand(-Math.PI * 0.95, -Math.PI * 0.05), sp = rand(6, 17);
      parts.push({ x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, w: rand(5, 10), h: rand(3, 6), r: rand(0, 6.28), vr: rand(-0.3, 0.3), c: COLORS[i % COLORS.length], round: Math.random() < 0.3 });
    }
    if (!confettiOn) { confettiOn = true; requestAnimationFrame(cloop); }
  }
  function cloop() {
    cctx.clearRect(0, 0, innerWidth, innerHeight);
    parts = parts.filter((p) => p.y < innerHeight + 30);
    for (const p of parts) {
      p.vy += 0.38; p.vx *= 0.985; p.vy *= 0.985; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      cctx.save(); cctx.translate(p.x, p.y); cctx.rotate(p.r); cctx.fillStyle = p.c;
      if (p.round) { cctx.beginPath(); cctx.arc(0, 0, p.h * 0.7, 0, 6.28); cctx.fill(); }
      else cctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 1.7)) + 1);
      cctx.restore();
    }
    if (parts.length) requestAnimationFrame(cloop); else { confettiOn = false; cctx.clearRect(0, 0, innerWidth, innerHeight); }
  }

  /* ---------------- the tiny shell ---------------- */
  const out = $('[data-shell-out]');
  const form = $('[data-shell-form]');
  const input = $('#cmd');
  const hist = []; let hi = 0;
  const FILES = ['llms.txt', 'llms-full.txt', 'index.md', 'mcp.json', 'robots.txt', 'sitemap.xml'];
  const ART = [
    ['', '          ▄▄███▄'], ['', '         ██████▌'], ['   ▄▄██▄', '  ▀████'], ['  ███████', '  █████▄'], ['  ██████▀', ' ███████'], ['  ██▀ ██', '  ██▀  ██'],
  ].map(([c, a]) => `<span class="c-cyan">${c}</span><span class="c-amber">${a}</span>`).join('\n');
  function print(html, cls = '') { const p = document.createElement('p'); p.className = 'line ' + cls; p.innerHTML = html; out.appendChild(p); out.scrollTop = out.scrollHeight; }
  const echo = (cmd) => print(`<span class="c-cyan">fellow</span><span class="c-amber">.run</span> <span class="c-dim">${esc(path)}</span> $ ${esc(cmd)}`);
  const CMDS = ['help', 'ls', 'cat', 'open', 'cd', 'pwd', 'whoami', 'find', 'fellow', 'fellow doctor', 'fellow mcp', 'clear', 'home', 'history', 'docs'];

  async function run(raw) {
    const cmd = raw.trim(); if (!cmd) return;
    echo(cmd); hist.push(cmd); hi = hist.length; lastInteract = performance.now();
    const [name, ...args] = cmd.split(/\s+/); const arg = args.join(' ');
    switch (name.toLowerCase()) {
      case 'help':
        print(['<span class="c-amber">commands</span>',
          '  help              this list',
          '  ls                files on this site',
          '  cat &lt;file&gt;        read one of them',
          '  open &lt;path&gt;       go somewhere (cd works too)',
          '  docs              the documentation',
          '  find &lt;words&gt;      search the site map',
          '  pwd · whoami      where and who',
          '  fellow            meet the Fellows',
          '  fellow doctor     check this site',
          '  fellow mcp        where the MCP server lives',
          '  clear · history   housekeeping',
          '<span class="c-dim">There are a few more. Agents tend to find them.</span>'].join('\n'));
        break;
      case 'ls':
        print(['<span class="c-dim">/</span>', ...FILES.map((f) => `  <a href="/${f}">${f}</a>`), `  <span class="c-coral">${esc(path.replace(/^\//, ''))}</span>  <span class="c-dim">← not here (404)</span>`].join('\n'));
        break;
      case 'cat': {
        const f = arg.replace(/^\//, '');
        if (!f) { print('cat: which file? Try <span class="c-amber">ls</span>.'); break; }
        if (!FILES.includes(f)) { print(`cat: ${esc(f)}: No such file. That's kind of the theme here.`); break; }
        try {
          const r = await fetch('/' + f, { cache: 'no-store' }); const t = await r.text(); const lines = t.split('\n');
          print(esc(lines.slice(0, 28).join('\n')) + (lines.length > 28 ? `\n<span class="c-dim">… ${lines.length - 28} more lines · <a href="/${f}">open /${f}</a></span>` : ''));
        } catch { print(`cat: could not read /${esc(f)}`); }
        break;
      }
      case 'open': case 'cd': case 'go': {
        let to = arg || '/'; if (to === '..' || to === '~') to = '/';
        if (!/^[/#]/.test(to)) to = '/' + to;
        print(`opening <a href="${esc(to)}">${esc(to)}</a> …`); setTimeout(() => (location.href = to), 600);
        break;
      }
      case 'home': print('home it is …'); setTimeout(() => (location.href = '/'), 500); break;
      case 'pwd': print(esc(path) + ' <span class="c-dim">(which does not exist)</span>'); break;
      case 'whoami':
        if (BOT) print(`${esc(BOT)}, by your user agent. Welcome. Start at <a href="/llms.txt">/llms.txt</a>, or call the WebMCP tools on this page.`);
        else if (navigator.webdriver) print('An automated browser. Hello, agent. Try <span class="c-amber">fellow.help()</span> in the console, or the WebMCP tools <span class="c-cyan">fellow_find_page</span> and <span class="c-cyan">fellow_reunite</span>.');
        else print('A human, as far as this page can tell. Agents get a different answer.');
        break;
      case 'find': case 'search': {
        if (!arg) { print('find: what are you looking for?'); break; }
        print(findPages(arg).map((s, i) => `${i + 1}. <a href="${esc(s.href)}">${esc(s.title)}</a> <span class="c-dim">${esc(s.label)}</span>`).join('\n'));
        break;
      }
      case 'fellow': {
        const sub = (args[0] || '').toLowerCase();
        if (!sub) { print(ART + '   <b>FELLOW</b> — Never build alone.\n\n<span class="c-dim">This is a 404, not the CLI. The real one: </span><span class="c-amber">bunx @fellowframework/cli new my-app</span>'); hop(explorer); setTimeout(() => hop(builder), 120); break; }
        if (sub === 'doctor') { await doctor(); break; }
        if (sub === 'mcp') { print('The MCP server runs inside a Fellow application, on stdio:\n  <span class="c-amber">bun fellow mcp</span>\nClient config: <a href="/mcp.json">/mcp.json</a>\nNever exposed over MCP: approvals, tokens, destructive migrations, forced overwrites.'); break; }
        if (sub === 'approve') { print('<span class="c-coral">fellow approve</span> only works in a real terminal, run by a person. Never over MCP or --json.\n<b>Agents propose. People approve.</b>'); break; }
        if (sub === 'help') { print('In a real project: <span class="c-amber">fellow help --json</span> lists every command, argument and option. Here, try <span class="c-amber">help</span>.'); break; }
        print(`This 404 only knows <span class="c-amber">fellow</span>, <span class="c-amber">fellow doctor</span> and <span class="c-amber">fellow mcp</span>. The real CLI knows much more. (exit 2, invalid usage)`);
        break;
      }
      case 'sudo': print('sudo: the Fellows don\'t escalate. Ask a person.'); break;
      case 'rm': print('rm: destructive actions wait for a human. (Also, this is a static site.)'); break;
      case 'echo': print(arg === '$?' ? '404' : esc(arg)); break;
      case 'exit': case 'quit': case 'logout': print('There is no exit. Only home.'); setTimeout(() => (location.href = '/'), 1200); break;
      case 'clear': out.innerHTML = ''; break;
      case 'history': print(hist.map((h, i) => `${String(i + 1).padStart(3)}  ${esc(h)}`).join('\n')); break;
      case 'hello': case 'hi': case 'oi': case 'ola': case 'olá': print('Hi. <span class="c-cyan">◐</span> <span class="c-amber">◑</span>'); hop(explorer); setTimeout(() => hop(builder), 120); break;
      case 'reunite': if (reunite('shell')) print('Bringing them back together …'); else print('They\'re already together.'); break;
      case 'separate': if (reunited) { separate(); print('Fine. But not for long.'); } else print('They\'re already apart.'); break;
      case 'swap': swap(); print('Role swap. Explorer and Builder are tendencies, not fixed roles.'); break;
      case 'haiku': await haiku(); break;
      case 'konami': print('Not like that. Try it with the arrow keys, then B, then A.'); break;
      case '42': print('The answer. Still not a page.'); break;
      case 'ping': print('pong · 404 ms (it felt that long)'); break;
      case 'man': print(`No manual entry for ${esc(arg || 'that')}. The real docs: <a href="/docs">/docs</a> (or <span class="c-amber">fellow docs</span> in a project)`); break;
      case 'curl': case 'wget': print(`Try it from your own terminal:\n  <span class="c-amber">curl -s ${SITE}/llms.txt</span>`); break;
      case 'git': print(`git clone ${REPO}`); break;
      case 'npm': case 'npx': case 'bunx': print('Fellow runs on Bun:\n  <span class="c-amber">bunx @fellowframework/cli new my-app</span>'); break;
      case 'docs': print('opening <a href="/docs">/docs</a> …'); setTimeout(() => (location.href = '/docs'), 600); break;
      case 'bun': print('Bun runs everything in Fellow. This page, though, is just HTML.'); break;
      case 'vim': case 'vi': case 'nano': case 'emacs': print('No editors on a 404. To quit vim: <span class="c-amber">:q</span>. You\'re welcome.'); break;
      default: print(`${esc(name)}: command not found. Try <span class="c-amber">help</span>.`);
    }
  }

  async function doctor() {
    print('<span class="c-dim">fellow.run doctor — a site check, not the real fellow doctor</span>');
    for (const p of ['/', '/docs', '/llms.txt', '/llms-full.txt', '/index.md', '/mcp.json']) {
      try { const r = await fetch(p, { cache: 'no-store' }); print(`${r.ok ? '<span class="c-ok">✓</span>' : '<span class="c-coral">✗</span>'} ${p.padEnd(15)} ${r.status}`); }
      catch { print(`<span class="c-coral">✗</span> ${p.padEnd(15)} unreachable`); }
    }
    print(`<span class="c-coral">✗</span> ${esc(path.padEnd(15))} 404  <span class="c-dim">← that's this page</span>`);
    const s = suggestions[0];
    print(`→ suggestion: <a href="${esc(s.href)}">${esc(s.title)}</a> <span class="c-dim">${esc(s.label)}</span>`);
  }

  const HAIKU_FALLBACK = 'Four, then zero, four.\nA page that wandered alone.\nCome. We\'ll build it back.';
  async function haiku() {
    if ('LanguageModel' in self) {
      try {
        const a = await LanguageModel.availability({ expectedInputs: [{ type: 'text', languages: ['en'] }], expectedOutputs: [{ type: 'text', languages: ['en'] }] });
        if (a === 'available') {
          print('<span class="c-dim">writing on your device …</span>');
          const timeout = (ms) => new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms));
          const s = await Promise.race([LanguageModel.create({ expectedInputs: [{ type: 'text', languages: ['en'] }], expectedOutputs: [{ type: 'text', languages: ['en'] }] }), timeout(8000)]);
          const t = await Promise.race([s.prompt(`Write one original haiku (three lines, 5-7-5 syllables) about a web page that could not be found at the path "${path}", and two companions who find the way back together. Output only the three lines.`), timeout(15000)]);
          s.destroy?.();
          print(`<span class="c-amber">${esc(t.trim())}</span>\n<span class="c-dim">— written by the model in your browser</span>`);
          return;
        }
      } catch {}
    }
    print(`<span class="c-amber">${esc(HAIKU_FALLBACK)}</span>\n<span class="c-dim">— the Fellows (no on-device model here, so they wrote it themselves)</span>`);
  }

  form.addEventListener('submit', (e) => { e.preventDefault(); const v = input.value; input.value = ''; run(v); });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp') { e.preventDefault(); if (hi > 0) input.value = hist[--hi]; }
    else if (e.key === 'ArrowDown') { e.preventDefault(); if (hi < hist.length - 1) input.value = hist[++hi]; else { hi = hist.length; input.value = ''; } }
    else if (e.key === 'Tab') {
      const v = input.value.trimStart(); const m = CMDS.filter((c) => c.startsWith(v));
      if (v && m.length) { e.preventDefault(); input.value = m.length === 1 ? m[0] + ' ' : m.reduce((a, b) => { let i = 0; while (i < a.length && a[i] === b[i]) i++; return a.slice(0, i); }); }
    }
  });
  $$('[data-run]').forEach((b) => b.addEventListener('click', () => { run(b.dataset.run); input.focus(); }));
  $('[data-shell]').addEventListener('click', (e) => { if (!e.target.closest('a, button')) input.focus({ preventScroll: true }); });
  print(`<span class="c-coral">404</span> ${esc(path)} · not found\nType <span class="c-amber">help</span> to look around.`);

  /* ---------------- secrets ---------------- */
  function swap() {
    document.body.classList.toggle('swapped'); hop(explorer); setTimeout(() => hop(builder), 120);
    toast('Role swap. Explorer and Builder are tendencies, not fixed roles.');
  }
  const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let kpos = 0, typed = '';
  addEventListener('keydown', (e) => {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    kpos = k === KONAMI[kpos] ? kpos + 1 : (k === KONAMI[0] ? 1 : 0);
    if (kpos === KONAMI.length) { kpos = 0; swap(); }
    if (e.target.closest && e.target.closest('input, textarea')) return;
    if (e.key.length === 1) {
      typed = (typed + e.key.toLowerCase()).slice(-12);
      if (typed.endsWith('fellow')) { typed = ''; hop(explorer); setTimeout(() => hop(builder), 120); say('e', 'You called?', 1600); toast('<span class="mono">[◐ ◑]</span> Never build alone.'); }
      if (typed.endsWith('mcp')) { typed = ''; say('b', '<code>bun fellow mcp</code>', 2200); }
    }
  });
  explorer.addEventListener('dblclick', () => { swap(); });

  /* for agents and devtools */
  const api = {
    help() {
      console.log('%c[◐ ◑] fellow — 404 helpers', 'font-weight:700;color:#01B9E0');
      console.log('fellow.whereAmI()   status, path and suggestions\nfellow.find(q)      search the site map\nfellow.reunite()    bring the Fellows back together\nfellow.separate()   …and apart again\nfellow.swap()       role swap');
      return 'Agents: start at ' + SITE + '/llms.txt';
    },
    whereAmI: () => JSON.parse($('#fellow-404').textContent),
    find: (q) => findPages(String(q || '')),
    pages: () => PAGES.map(({ href, title }) => ({ url: href.startsWith('http') ? href : SITE + href, title })),
    reunite: () => (reunite('agent') ? 'Reuniting…' : 'Already together.'),
    separate: () => { if (reunited) separate(); return 'Apart. For now.'; },
    swap: () => { swap(); return 'Swapped.'; },
  };
  Object.defineProperty(window, 'fellow', { value: Object.freeze(api), enumerable: false });
  console.log(
    '%c          ▄▄███▄\n         ██████▌\n%c   ▄▄██▄%c  ▀████\n%c  ███████%c  █████▄\n%c  ██████▀%c ███████\n%c  ██▀ ██%c  ██▀  ██   %cFELLOW — 404',
    'color:#FEA800', 'color:#01B9E0', 'color:#FEA800', 'color:#01B9E0', 'color:#FEA800', 'color:#01B9E0', 'color:#FEA800', 'color:#01B9E0', 'color:#FEA800', 'font-weight:700'
  );
  console.log(`Lost at ${path}. Not alone, though. Type fellow.help() — agents: ${SITE}/llms.txt`);

  /* WebMCP */
  const mc = document.modelContext || navigator.modelContext;
  if (mc && typeof mc.registerTool === 'function') {
    const tools = [
      {
        name: 'fellow_where_am_i',
        title: 'Where am I on fellow.run',
        description: 'Explains that the current page is a 404 on fellow.run and returns the requested path, the best matching pages and where agents should start.',
        inputSchema: { type: 'object', properties: {} },
        annotations: { readOnlyHint: true },
        async execute() { return JSON.stringify(api.whereAmI(), null, 2); },
      },
      {
        name: 'fellow_find_page',
        title: 'Find a page on fellow.run',
        description: 'Finds the pages of fellow.run, documentation guides included, that best match a path or a few words, ranked.',
        inputSchema: { type: 'object', properties: { query: { type: 'string', description: 'A path or words, for example "/mcp" or "tenant isolation".' } }, required: ['query'] },
        annotations: { readOnlyHint: true },
        async execute({ query }) { return JSON.stringify(findPages(String(query || '')).map((s) => ({ ...s, url: s.href.startsWith('http') ? s.href : SITE + s.href })), null, 2); },
      },
      {
        name: 'fellow_reunite',
        title: 'Reunite the Fellows',
        description: 'Brings the Explorer and the Builder back together on this 404 page, with a small celebration the person can see. Changes nothing but the page.',
        inputSchema: { type: 'object', properties: {} },
        async execute() { const ok = reunite('agent'); return ok ? 'Reunited. Never build alone.' : 'They are already together.'; },
      },
    ];
    tools.forEach((t) => { try { mc.registerTool(t); } catch (err) { console.warn('[fellow] WebMCP', t.name, err); } });
  }

  /* go */
  measure(); setX(startX); target = startX;
  field.start();
  requestAnimationFrame(frame);
  setTimeout(chat, 900);
})();
