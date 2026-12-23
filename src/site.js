/* SPURLABS site: one page, one brand. Pictures come from pictures/, words from data/registry.json. */
(function () {
  const S = window.Spur, D = S.DATA, $ = (s, el) => (el || document).querySelector(s), $$ = (s, el) => [...(el || document).querySelectorAll(s)];
  /* light and dark: light is the default; the choice is remembered on this device */
  const themeBtns = $$('.theme-t'), root = document.documentElement;
  const applyTheme = (light) => { if (light) root.setAttribute('data-theme', 'light'); else root.removeAttribute('data-theme');
    themeBtns.forEach((b) => { b.setAttribute('aria-pressed', String(light)); b.setAttribute('aria-label', light ? 'Switch to dark mode' : 'Switch to light mode'); });
  };
  applyTheme(root.getAttribute('data-theme') === 'light');
  themeBtns.forEach((tb0) => tb0.addEventListener('click', (e) => { e.stopPropagation(); const light = root.getAttribute('data-theme') !== 'light'; applyTheme(light); try { localStorage.setItem('spur-theme', light ? 'light' : 'dark'); } catch (_) {} const fr = $('#tool iframe'); if (fr) { const u = demo(TOOL[location.hash.split('/')[1]]); fr.src = u; $('#try-open').href = u; } }));
  /* small screens: the menu opens as a full-screen panel */
  const nav = $('.nav'), menuBtn = $('.menu-t');
  const setMenu = (open) => { if (!nav || !menuBtn) return; nav.classList.toggle('open', open); root.classList.toggle('menu-open', open); menuBtn.setAttribute('aria-expanded', String(open)); menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); };
  if (menuBtn) menuBtn.addEventListener('click', (e) => { e.stopPropagation(); setMenu(!nav.classList.contains('open')); });
  $('#main-menu').addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
  window.addEventListener('hashchange', () => setMenu(false));
  matchMedia('(min-width: 901px)').addEventListener('change', (q) => { if (q.matches) setMenu(false); });
  const TOOL = Object.fromEntries(D.tools.map((t) => [t.id, t])), STG = D.stages, SI = Object.fromEntries(STG.map((s, i) => [s.id, i]));
  const atStage = (st) => D.tools.filter((t) => t.stages[st.id]).map((t, i) => [t, (st.lead || []).indexOf(t.id), i]).sort((a, b) => ((a[1] < 0 ? 99 : a[1]) - (b[1] < 0 ? 99 : b[1])) || a[2] - b[2]).map((x) => x[0]);
  const tl = (id) => '<a href="#tool/' + id + '">' + TOOL[id].name + '</a>';
  const PHRASE = { dc: 'a data center', ccgt: 'a power plant', nuclear: 'a nuclear plant', wind: 'an offshore wind farm', solar: 'a solar and storage project', hvdc: 'a transmission project', lng: 'an LNG terminal', oil: 'an oil and gas field', fab: 'a semiconductor fab', mine: 'a mine', water: 'a water plant', hydro: 'a hydropower dam', bridge: 'a bridge or railway', tower: 'a supertall', manufacturing: 'a manufacturing plant', pharma: 'a pharma facility' };
  const IND_TOOLS = { dc: ['permit-path', 'generative-concepts', 'cost-line', 'supply-line', 'cockpit', 'handover', 'generative-twin'], ccgt: ['opportunity-map', 'generative-concepts', 'cost-line', 'investment-case', 'outturn', 'supply-line', 'asset-potential'], nuclear: ['outturn', 'risk-analysis', 'permit-path', 'generative-twin', 'cockpit', 'handover', 'forensic'], wind: ['opportunity-map', 'permit-path', 'risk-analysis', 'generative-twin', 'cost-line', 'driving-path', 'supply-line'], solar: ['opportunity-map', 'permit-path', 'generative-concepts', 'cost-line', 'investment-case', 'handover', 'asset-potential'], hvdc: ['permit-path', 'generative-scheduling', 'risk-analysis', 'supply-line', 'cockpit', 'opportunity-map', 'generative-twin'], lng: ['opportunity-map', 'generative-concepts', 'cost-line', 'outturn', 'change-ledger', 'forensic', 'asset-potential'], oil: ['outturn', 'precedent', 'generative-twin', 'risk-analysis', 'capital-plan', 'investment-case'], fab: ['generative-twin', 'generative-scheduling', 'cost-line', 'supply-line', 'cockpit', 'handover', 'opportunity-map'], mine: ['precedent', 'permit-path', 'generative-concepts', 'investment-case', 'risk-analysis', 'capital-plan', 'cockpit'], water: ['precedent', 'permit-path', 'outturn', 'cost-line', 'change-ledger', 'generative-twin'], hydro: ['permit-path', 'outturn', 'risk-analysis', 'forensic', 'cockpit', 'asset-potential'], bridge: ['precedent', 'outturn', 'driving-path', 'change-ledger', 'cockpit', 'forensic', 'hindsight', 'generative-twin'], manufacturing: ['opportunity-map', 'generative-scheduling', 'cost-line', 'generative-twin', 'stage-gate', 'handover'], pharma: ['stage-gate', 'generative-twin', 'cost-line', 'handover', 'hindsight', 'capital-plan'], tower: ['opportunity-map', 'cost-line', 'generative-twin', 'generative-scheduling', 'driving-path', 'change-ledger', 'cockpit'] };
  const IND = D.industries, IX = Object.fromEntries(D.industries.map((x) => [x.id, x])), SD = D.stages_detail, LAYER = Object.fromEntries(D.layers.map((l) => [l.id, l]));

  /* pictures: white models, with the part that matters in blue. The ground says which phase it belongs to */
  const PH = { Develop: 'sky', Deliver: 'sun', Operate: 'leaf' }, SG = (st) => PH[st.phase], TG = (t) => ({ Deliver: 'sun', Recover: 'sun', Operate: 'leaf' }[t.step] || 'sky');
  const ground = (id) => (/^[ic]-/.test(id) ? 'stone' : { 'l-frontline': 'sky', 'l-integrated': 'sun', 'l-portfolio': 'leaf', 'n-base-rates': 'sun', 'n-outside-view': 'sky' }[id] || (id.startsWith('s-') ? SG(STG[SI[id.slice(2)]]) : TG(TOOL[id])));
  const pic = (id, alt, small) => '<img class="pic" style="background:var(--' + ground(id) + ')" loading="lazy" decoding="async" width="1536" height="1024" src="pictures/' + (small ? 's/' : '') + id + '.webp" alt="' + (alt || '') + '">';

  /* films: a card for each tool, a player, and the live demo */
  const FL = S.FILMS || {}, clock = (n) => Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0');
  const demo = (t) => 'product/index.html' + (root.getAttribute('data-theme') === 'light' ? '' : '?theme=dark') + '#/' + t.id + '/' + t.screen;
  const video = (id, name) => '<video controls playsinline preload="none" poster="films/' + id + '.jpg" src="films/' + id + '.mp4" aria-label="' + name + ', film"><track kind="captions" srclang="en" label="English" src="films/' + id + '.vtt"></video>';
  const fcard = (t) => '<article class="fc" data-step="' + t.step + '"><button type="button" class="fc-a" data-film="' + t.id + '" aria-label="Watch the ' + t.name + ' film">' + pic(t.id, '', 1) + (FL[t.id] ? '<span class="play"><i></i>' + clock(FL[t.id]) + '</span>' : '') + '</button><h3><a href="#tool/' + t.id + '">' + t.name + '</a></h3><p>' + t.does + '</p></article>';
  const frow = (ids) => '<div class="cards">' + ids.map((id) => fcard(TOOL[id])).join('') + '</div>';
  const player = $('#player');
  const watch = (id) => { const t = TOOL[id]; if (!FL[id]) { location.hash = '#tool/' + id; return; }
    player.innerHTML = '<div class="pl-h"><b>' + t.name + '</b><span>' + t.does + '</span><button type="button" class="pl-x" aria-label="Close">×</button></div>' + video(id, t.name) + '<div class="cta"><a class="btn" href="#tool/' + id + '">See the whole tool</a><a class="lnk" href="' + demo(t) + '" target="_blank" rel="noopener">Try it yourself</a></div>'; player.showModal(); $('#show').pause(); const v = $('video', player); v.play().catch(() => {}); };
  const shut = () => { player.innerHTML = ''; if (player.open) player.close(); };
  player.addEventListener('click', (e) => { if (e.target === player || e.target.closest('.pl-x,a')) shut(); }); player.addEventListener('close', () => (player.innerHTML = '')); window.addEventListener('hashchange', shut);
  document.addEventListener('click', (e) => { const f = e.target.closest('[data-film]'); if (f) watch(f.dataset.film); });
  const STEP = ['Find', 'Shape', 'Plan', 'Test', 'Decide', 'Align', 'Deliver', 'Recover', 'Operate'], WHAT = ['the right project', 'the concept, the cost and the case', 'the build, generated and linked to the model', 'every number against reality', 'at each gate and at FID', 'every stakeholder', 'to the approved case', 'when a project is in trouble', 'to full potential'];
  $('#steps').innerHTML = '<button type="button" data-k="" aria-pressed="true"><b>All</b> ' + D.tools.length + ' tools</button>' + STEP.map((k, i) => '<button type="button" data-k="' + k + '" aria-pressed="false"><b>' + k + '</b> ' + WHAT[i] + '</button>').join('');
  $('#roll').innerHTML = STEP.map((k) => D.tools.filter((t) => t.step === k).map(fcard).join('')).join('');
  $('#steps').addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (!b) return; $$('#steps button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); $$('#roll .fc').forEach((c) => (c.hidden = !!b.dataset.k && c.dataset.step !== b.dataset.k)); $('#roll').scrollLeft = 0; });
  $('#main-film').innerHTML = FL.spurlabs ? '<div class="screen">' + video('spurlabs', 'SPURLABS') + '</div><p class="note">Mesa Ridge Energy Center, illustrative case.</p>' : '';

  /* tools menu */
  $('#tools-menu').innerHTML = D.layers.map((l) => '<div><p>' + l.name + '</p>' + D.tools.filter((t) => t.layer === l.id).map((t) => '<a href="#tool/' + t.id + '"><b>' + t.name + '</b><span>' + t.line + '</span></a>').join('') + '</div>').join('');
  const tb = $('#tools-btn'), tp = $('#tools-menu'), closeTools = () => { $$('.tm-panel').forEach((x) => (x.hidden = true)); $$('.tm > button').forEach((x) => x.setAttribute('aria-expanded', 'false')); };

  document.addEventListener('click', (e) => { if (!e.target.closest('.tm')) closeTools(); if (!e.target.closest('.dd')) $$('.dd ul').forEach((u) => (u.hidden = true)); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeTools(); $$('.dd ul').forEach((u) => (u.hidden = true)); } });

  /* hero: inline dropdowns for stage and industry */
  const H = { stage: -1, ind: -1 };
  /* the bar takes the colour of whatever opens the page, then goes back to paper */
  function top() { const f = $('main:not([hidden]) > .hero, main:not([hidden]) > .ph'), on = f && scrollY < f.offsetHeight - 60; root.classList.toggle('over', !!on); if (on) root.style.setProperty('--top', f.style.getPropertyValue('--g') || 'var(--sky)'); }
  function dd(el, opts, get, set) {
    const draw = () => { el.innerHTML = '<button type="button" aria-haspopup="listbox" aria-expanded="false">' + opts[get() + 1][1] + '</button><ul role="listbox" hidden>' + opts.map((o, i) => '<li><button type="button" role="option" data-i="' + (i - 1) + '" aria-selected="' + (i - 1 === get()) + '">' + o[0] + '</button></li>').join('') + '</ul>'; const b = el.firstChild, u = el.lastChild; b.onclick = (e) => { e.stopPropagation(); const o = u.hidden; $$('.dd ul').forEach((x) => (x.hidden = true)); u.hidden = !o; b.setAttribute('aria-expanded', String(o)); }; u.onclick = (e) => { const q = e.target.closest('[data-i]'); if (!q) return; set(+q.dataset.i); draw(); hero(); }; };
    draw();
  }
  dd($('#dd-stage'), [['Every stage', 'every stage']].concat(STG.map((s) => [s.name, 'the ' + s.name.toLowerCase().replace('end of life', 'end-of-life') + ' stage'])), () => H.stage, (v) => (H.stage = v));
  dd($('#dd-ind'), [['Any capital project', 'a capital project']].concat(IND.map((x) => [x.name, PHRASE[x.id]])), () => H.ind, (v) => (H.ind = v));
  function hero() {
    const st = H.stage >= 0 ? STG[H.stage] : null, ind = H.ind >= 0 ? IND[H.ind] : null; let h = '';
    if (!st && !ind) h = '<p class="sub">SPURLABS tests every capital decision against what comparable completed projects actually achieved, and keeps every stakeholder aligned from the first opportunity to the final day.</p><div class="cta"><a class="btn" href="mailto:spurlabs@gmail.com?subject=SPURLABS%20briefing">Request a briefing</a><button type="button" class="btn ghost" data-go="see">Watch it work</button><button type="button" class="lnk" data-go="lifecycle">See the lifecycle</button></div>';
    else {
      const q = st ? st.q : ind.line, list = st ? atStage(st).filter((t) => !ind || IND_TOOLS[ind.id].includes(t.id) || atStage(st).length <= 4).slice(0, 5).map((t) => [t.id, t.stages[st.id]]) : IND_TOOLS[ind.id].map((id) => [id, TOOL[id].line]);
      const use = list.length ? list : atStage(st).slice(0, 5).map((t) => [t.id, t.stages[st.id]]);
      h = '<p class="q">' + q + (st && ind ? ' <span>' + ind.line + '</span>' : '') + '</p><ul>' + use.map(([id, w]) => '<li>' + tl(id) + '<span>' + w + '</span></li>').join('') + '</ul>';
    }
    $('#hd').innerHTML = h;
    const box = $('#hero'), g = st ? SG(st) : ind ? 'stone' : 'sky'; box.classList.toggle('picked', !!(st || ind)); box.style.setProperty('--g', 'var(--' + g + ')'); top();
    $('#hero-one').innerHTML = st ? pic('s-' + st.id, st.name) + (ind ? '<a class="inset" href="#industry/' + ind.id + '">' + pic('i-' + ind.id, '', 1) + '<span>' + ind.name + '</span></a>' : '') : ind ? pic('i-' + ind.id, ind.name) : '';
    $('#work-lead').textContent = st || ind ? 'The tools for ' + (st ? 'the ' + st.name.toLowerCase() + ' stage' : '') + (st && ind ? ' of ' : '') + (ind ? PHRASE[ind.id] : '') + '. Each one plays its own film.' : 'One tool for each stage, from the first idea to the last day. Choose a stage to watch it.';
    tabs();
  }
  /* the product on show: the working screen of the tool for each stage, taken from its film, on that tool's colour */
  const LEADS = []; STG.forEach((st) => LEADS.push(atStage(st).find((t) => FL[t.id] && !LEADS.includes(t))));
  const box = $('#win'), show = $('#show'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches; let on = [], at = 0, from = 12, inView = true;
  function tabs() {
    const st = H.stage >= 0 ? STG[H.stage] : null, ind = H.ind >= 0 ? IND[H.ind] : null;
    on = !st && !ind ? STG.map((s, i) => [LEADS[i], s.name, 0, s]) : (st ? atStage(st) : IND_TOOLS[ind.id].map((id) => TOOL[id])).filter((t) => FL[t.id]).filter((t) => !st || !ind || IND_TOOLS[ind.id].includes(t.id) || atStage(st).length <= 4).slice(0, 7).map((t) => [t, t.name]);
    $('#tabs').innerHTML = on.map((x, i) => '<button type="button" data-t="' + i + '">' + x[1] + '</button>').join(''); at = 0; put();
  }
  function put() {
    const [t, , , st] = on[at]; box.style.setProperty('--g', 'var(--' + TG(t) + ')');
    $$('#tabs button').forEach((b, i) => { b.setAttribute('aria-pressed', String(i === at)); b.style.setProperty('--p', 0); });
    const cur = $('#tabs [aria-pressed="true"]'), bar = $('#tabs'); if (cur && bar.scrollWidth > bar.clientWidth) bar.scrollTo({ left: cur.offsetLeft - bar.offsetLeft - 16, behavior: calm ? 'auto' : 'smooth' });
    show.classList.remove('live'); $('#still').src = 'films/screen/' + t.id + '.webp'; $('#still').alt = t.name + ', the working screen'; show.src = 'films/' + t.id + '.mp4#t=' + from; if (!calm && inView) show.play().catch(() => {});
    $('#show-b').innerHTML = '<span class="play"><i></i>Watch ' + t.name + ', ' + clock(FL[t.id]) + '</span>'; $('#show-b').dataset.film = t.id;
    $('#hero-now').innerHTML = '<b>' + t.name + '</b> ' + (st ? t.stages[st.id] || t.line : t.line) + ' <a href="#tool/' + t.id + '">Open the tool</a>';
  }
  $('#tabs').addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (b) { at = +b.dataset.t; put(); } });
  show.addEventListener('timeupdate', () => { if ($('#home').hidden) { show.pause(); return; } if (show.currentTime < from - .5) return; show.classList.add('live'); const p = (show.currentTime - from) / 9; const b = $('#tabs [aria-pressed="true"]'); if (b) b.style.setProperty('--p', Math.max(0, Math.min(1, p)).toFixed(3)); if (p >= 1 && !player.open) { at = (at + 1) % on.length; put(); } });
  new IntersectionObserver((en) => { inView = en[0].isIntersecting; if (!inView) show.pause(); else if (!calm && !player.open) show.play().catch(() => {}); }, { threshold: .15 }).observe(show);
  player.addEventListener('close', () => { if (inView && !calm) show.play().catch(() => {}); });
  hero();

  /* menus to every page */
  const MENUS = { 'm-life': STG.map((st) => ['#stage/' + st.id, st.name, st.q, 's-' + st.id]), 'm-ind': IND.map((x) => ['#industry/' + x.id, x.name, x.line, 'i-' + x.id]), 'm-cust': D.customers.map((c) => ['#customer/' + c.id, c.name, c.value, 'c-' + c.id]) };
  Object.entries(MENUS).forEach(([id, L]) => { const el = document.getElementById(id); if (el) el.innerHTML = '<div>' + L.map(([h, a, b, p]) => '<a href="' + h + '">' + pic(p, '', 1) + '<b>' + a + '</b><span>' + b + '</span></a>').join('') + '</div>'; });
  $$('.tm > button').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); const p = b.nextElementSibling, o = p.hidden; $$('.tm-panel').forEach((x) => (x.hidden = true)); $$('.tm > button').forEach((x) => x.setAttribute('aria-expanded', 'false')); p.hidden = !o; b.setAttribute('aria-expanded', String(o)); }));
  $('#ft-map').innerHTML = [['Tools', D.tools.map((t) => ['#tool/' + t.id, t.name])], ['Lifecycle', STG.map((x) => ['#stage/' + x.id, x.name])], ['Industries', IND.map((x) => ['#industry/' + x.id, x.name])], ['Customers', D.customers.map((x) => ['#customer/' + x.id, x.name])], ['SPURLABS', [['#spurs', 'Spurs'], ['#logo', 'Wordmark'], ['mailto:spurlabs@gmail.com?subject=SPURLABS%20briefing', 'Request a briefing']]]].map(([h, l]) => '<div><p>' + h + '</p>' + l.map(([u, n]) => '<a href="' + u + '">' + n + '</a>').join('') + '</div>').join('');
  /* what project teams tell us */
  const card = (v) => { const t = TOOL[v.answer]; return '<figure class="vc"><blockquote>' + v.said + '</blockquote><figcaption>' + v.role + '</figcaption><a class="shot" href="#tool/' + t.id + '" aria-label="Open ' + t.name + '">' + pic(t.id, '', 1) + '<span class="by">Answered by ' + t.name + ' →</span></a></figure>'; };
  const seen = {}, VH = D.voices.map((v) => [v, (seen[v.answer] = (seen[v.answer] || 0) + 1)]).sort((x, y) => x[1] - y[1]).map((x) => card(x[0])).join('');
  $('#voices-list').innerHTML = '<div class="mq-track"><div class="mq-set">' + VH + '</div><div class="mq-set" aria-hidden="true">' + VH + '</div></div>';
  (() => { const m = $('#voices-list'), tr = m.firstChild; let x = 0, v = 0, hov = false, w = 1; const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (rm) { m.classList.add('static'); return; }
    m.addEventListener('mouseenter', () => (hov = true)); m.addEventListener('mouseleave', () => (hov = false));
    m.addEventListener('wheel', (e) => { const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; if (!d) return; v += d * 0.35; v = Math.max(-60, Math.min(60, v)); if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) e.preventDefault(); }, { passive: false });
    let down = false, lx = 0; m.addEventListener('pointerdown', (e) => { if (e.target.closest('a')) return; down = true; lx = e.clientX; }); addEventListener('pointerup', () => (down = false)); addEventListener('pointermove', (e) => { if (down) { v = -(e.clientX - lx) * 1.2; x -= e.clientX - lx; lx = e.clientX; } });
    let vis = false; new IntersectionObserver((en) => { vis = en[0].isIntersecting; }, { rootMargin: '100px' }).observe(m); const mw = () => { w = tr.firstChild.offsetWidth + 20 || 1; }; mw(); addEventListener('resize', mw); setTimeout(mw, 1500);
    let lastY = scrollY; (function f() { requestAnimationFrame(f); const dy = scrollY - lastY; lastY = scrollY; if (!vis) return; v += dy * 0.12;
      const base = hov ? 0 : 0.6; x += base + v; v *= 0.92; if (Math.abs(v) < 0.02) v = 0; x = ((x % w) + w) % w; tr.style.transform = 'translate3d(' + -x + 'px,0,0)'; })(); })();
  /* platform layers */
  $('#layers').innerHTML = D.layers.map((l) => '<li>' + pic('l-' + l.id, l.name) + '<h3>' + l.name + '</h3><p>' + l.line + '</p><p class="shows">' + l.shows.join(' · ') + '</p><p class="tls">' + D.tools.filter((t) => t.layer === l.id).map((t) => tl(t.id)).join(', ') + '</p></li>').join('');

  /* lifecycle: ten questions, one project */
  let lcSel = 0, lcInd = '';
  $('#lc-ind').innerHTML = '<option value="">Any capital project</option>' + IND.map((x) => '<option value="' + x.id + '">' + x.name + '</option>').join('');
  $('#lc-ind').addEventListener('change', (e) => { lcInd = e.target.value; lcDetail(); });
  $('#lc-sel').innerHTML = STG.map((st, i) => (i && STG[i - 1].phase === st.phase ? '' : '<p class="phase" style="--g:var(--' + SG(st) + ')">' + st.phase + '</p>') + '<button type="button" role="tab" data-s="' + i + '" style="--g:var(--' + SG(st) + ')"><b>' + st.name + '</b><span>' + st.q + '</span></button>').join('');
  const eg = (st) => (st.example ? '<dl class="eg">' + st.example.map(([a, b]) => '<div><dt>' + a + '</dt>' + (b ? '<dd>' + b + '</dd>' : '') + '</div>').join('') + '</dl>' : '');
  const GATE = { opp: 'Gate 1: pursue or stop', con: 'Gate 2: concept select', sel: 'Gate 3: proceed to definition', def: 'Gate 4: ready for FID', fid: 'FID: commit the capital', pro: 'Contract award', exe: 'Mechanical completion', com: 'Handover to operations', ops: 'Annual performance review', eol: 'Extend, repower or retire' };
  function lcDetail() { const st = STG[lcSel], lead = (t) => lcInd && IND_TOOLS[lcInd].includes(t.id), ts = atStage(st).sort((a, b) => lead(b) - lead(a)); $$('#lc-sel button').forEach((b, i) => b.setAttribute('aria-selected', String(i === lcSel))); const el = $('#lc-detail'); el.style.setProperty('--g', 'var(--' + SG(st) + ')');
    el.innerHTML = '<div class="lc-top"><div><p class="lc-num">' + st.phase + ' / ' + String(lcSel + 1).padStart(2, '0') + ' of 10' + (st.alias ? ' / ' + st.alias : '') + '</p><h3>' + (st.id === 'fid' ? 'FID, the final investment decision' : st.name) + '</h3><p class="q">' + st.q + '</p><p class="gate">Decision point: ' + GATE[st.id] + '</p><a class="btn" href="#stage/' + st.id + '">Open the ' + st.name + ' page</a></div>' + pic('s-' + st.id, st.name) + '</div>' + eg(st) + '<ul class="how">' + ts.map((t) => '<li' + (lead(t) ? ' class="lead-t"' : '') + '>' + tl(t.id) + '<span>' + t.stages[st.id] + (lead(t) ? ' <em>Leads in ' + IX[lcInd].name.toLowerCase().replace('lng', 'LNG') + '</em>' : '') + '</span></li>').join('') + '</ul>'; }
  $('#lc-sel').addEventListener('click', (e) => { const b = e.target.closest('[data-s]'); if (!b) return; lcSel = +b.dataset.s; lcDetail(); b.scrollIntoView({ block: 'nearest', inline: 'center' }); });
  lcDetail();

  /* industries */
  $('#ind-tiles').innerHTML = IND.map((x) => '<a class="tile" href="#industry/' + x.id + '">' + pic('i-' + x.id, '', 1) + '<b>' + x.name + '</b><span>' + x.line + '</span></a>').join('');

  /* customers */
  /* customers: one audience at a time */
  (() => { const el = $('#cust'); let k = 0;
    const paint = () => { const c = D.customers[k], tools = Object.entries(c.how).filter(([tid]) => TOOL[tid]).slice(0, 3);
      el.innerHTML = '<div class="aud-tabs" role="tablist" aria-label="Who it is for">' + D.customers.map((x, i) => '<button type="button" role="tab" data-c="' + i + '" aria-selected="' + (i === k) + '">' + x.name + '</button>').join('') + '</div>'
        + '<div class="aud-panel" role="tabpanel"><div class="aud-top"><div><p class="aud-who">' + c.who + '</p><p class="aud-big">' + c.need + ' ' + c.value + '</p></div>' + pic('c-' + c.id, c.name) + '</div>'
        + '<div class="aud-cols"><div><p class="aud-h">The problem today</p><p class="aud-pain">' + c.pain[0] + '</p></div><div class="aud-tools"><p class="aud-h">How it helps</p>' + tools.map(([tid, w]) => '<a href="#tool/' + tid + '"><b>' + TOOL[tid].name + '</b><span>' + w + '</span></a>').join('') + '</div></div>'
        + '<a class="btn" href="#customer/' + c.id + '">How SPURLABS helps ' + c.name.toLowerCase() + '</a></div>'; };
    const go = (i) => { k = (i + D.customers.length) % D.customers.length; paint(); };
    el.addEventListener('click', (e) => { const b = e.target.closest('[data-c]'); if (b) { go(+b.dataset.c); const n = $('[aria-selected="true"]', el); n.focus({ preventScroll: true }); n.scrollIntoView({ block: 'nearest', inline: 'center' }); } });
    paint(); })();
  const phead = (g, p, alt, meta, name, line, extra) => '<header class="ph" style="--g:var(--' + g + ')"><div><a class="back" href="#">← SPURLABS</a>' + head(meta, name, line) + (extra || '') + '</div>' + pic(p, alt) + '</header>';
  function custPage(id) { const c = D.customers.find((x) => x.id === id); if (!c) { location.hash = ''; return; } const stg = STG.filter((st) => Object.keys(c.how).some((tid) => TOOL[tid] && TOOL[tid].stages[st.id]));
    $('#customer').innerHTML = phead('stone', 'c-' + c.id, c.name, 'Customers', c.name, c.value, '<p class="ph-s">' + c.who + '.</p><div class="cta"><a class="btn" href="mailto:spurlabs@gmail.com?subject=SPURLABS%20for%20' + encodeURIComponent(c.name) + '">Request a briefing</a></div>') + '<div class="page">' + sec('The problem today', list(c.pain)) + sec('What changes', '<p class="big">' + c.need + '</p>') + '<div class="works"><h2>Watch the tools at work.</h2>' + frow(Object.keys(c.how).filter((x) => TOOL[x])) + '</div>' + sec('How each tool helps', '<ul class="how">' + Object.entries(c.how).map(([tid, w]) => '<li>' + tl(tid) + '<span>' + w + '</span></li>').join('') + '</ul>') + sec('Where it helps across the lifecycle', life((st) => stg.includes(st) && Object.keys(c.how).filter((tid) => TOOL[tid] && TOOL[tid].stages[st.id]).map((tid) => TOOL[tid].name).join(', '))) + '</div>'; window.scrollTo(0, 0); }

  /* tool pages */
  const sec = (h, b, c) => '<section class="cd ' + (c || '') + '"><h2>' + h + '</h2><div>' + b + '</div></section>';
  const life = (on) => '<div class="tl">' + STG.map((st) => { const w = on(st); return '<div class="' + (w ? 'on' : '') + '" style="--g:var(--' + SG(st) + ')"><i>' + st.phase + '</i><b>' + st.name + '</b>' + (w ? '<span>' + w + '</span>' : '') + '</div>'; }).join('') + '</div>';
  const list = (l) => '<ul class="pains">' + l.map((x) => '<li>' + x + '</li>').join('') + '</ul>', head = (meta, name, line) => '<p class="tp-meta">' + meta + '</p><h1 class="tp-name">' + name + '</h1><p class="tp-line">' + line + '</p>';
  function toolPage(id) {
    const t = TOOL[id]; if (!t) { location.hash = ''; return; }
    const CUST = Object.fromEntries(D.customers.map((c) => [c.id, c.name])), V = D.voices.filter((x) => x.answer === t.id);
    $('#tool').innerHTML = phead(TG(t), t.id, t.name, LAYER[t.layer].name + ' / ' + t.status, t.name, t.line, '<div class="cta">' + (FL[id] ? '<button type="button" class="btn" id="go-film">Watch the film, ' + clock(FL[id]) + '</button>' : '') + '<button type="button" class="btn ghost" id="go-try">Try it yourself</button></div>')
      + '<div class="page">' + sec('The problem', '<p class="big">' + t.problem + '</p>') + sec('Value', '<p class="big">' + t.value + '</p>')
      + (FL[id] ? '<h2 class="sr">Demo film</h2><div class="screen">' + video(id, t.name) + '</div><p class="note">Mesa Ridge Energy Center, illustrative case.</p>' : '')
      + '<section class="flow"><h2>How it helps</h2><div class="flow3"><div><b>In</b><span>' + t.flow[0] + '</span></div><div><b>What it does</b><span>' + t.flow[1] + '</span></div><div><b>Out</b><span>' + t.flow[2] + '</span></div></div></section>'
      + '<div class="try" id="try"><div class="row-h"><h2>Do not take our word for it. Try it.</h2><a class="btn ghost" id="try-open" href="' + demo(t) + '" target="_blank" rel="noopener">Open it on its own page</a></div><iframe class="screen" title="' + t.name + ', working demo" loading="lazy" src="' + demo(t) + '"></iframe></div>'
      + sec('In detail', '<div class="tp-desc">' + t.desc.map((p) => '<p>' + p + '</p>').join('') + '</div>')
      + sec('What it does', '<ul class="tp-feat">' + t.features.map((f) => '<li><b>' + f[0] + '</b><span>' + f[1] + '</span></li>').join('') + '</ul>')
      + sec('Where it is used across the lifecycle', life((st) => t.stages[st.id]))
      + sec('Value by customer', '<ul class="how">' + D.customers.filter((c) => c.how[t.id]).map((c) => '<li><a href="#customer/' + c.id + '">' + c.name + '</a><span>' + c.how[t.id] + '</span></li>').join('') + '</ul>')
      + sec('Who uses it', '<div class="chips">' + t.customers.map((c) => '<a href="#customer/' + c + '">' + CUST[c] + '</a>').join('') + '</div>' + (t.roles ? '<h3>Who in the team</h3><p>' + t.roles.join(', ') + '</p>' : ''))
      + (V.length ? sec('What project teams tell us', '<div class="quotes">' + V.map((x) => '<figure><blockquote>' + x.said + '</blockquote><figcaption>' + x.role + '</figcaption></figure>').join('') + '</div>') : '')
      + sec('Under the hood', list(t.how))
      + '<div class="works"><h2>Works with the rest of the platform.</h2>' + frow(t.connects) + '</div></div>';
    const gf = $('#go-film'); if (gf) gf.onclick = () => { const v = $('#tool video'); v.scrollIntoView({ block: 'center', behavior: 'smooth' }); v.play().catch(() => {}); }; $('#go-try').onclick = () => $('#try').scrollIntoView({ behavior: 'smooth' });
    window.scrollTo(0, 0);
  }
  function indPage(id) { const x = IX[id]; if (!x) { location.hash = ''; return; } const ts = IND_TOOLS[id] || [];
    $('#industry').innerHTML = phead('stone', 'i-' + id, x.name, 'Industries', x.name, x.line) + '<div class="page">' + (x.base_note ? sec('The benchmark', '<p class="big">' + x.base_note + '</p>') : '') + (x.base ? sec('The base rate', '<p class="big">' + x.base + '</p><p class="src">Flyvbjerg and Gardner, How Big Things Get Done, 2023, from a database of 16,000 projects.</p>') : '') + sec('What goes wrong', list(x.issues)) + sec('What gets built', '<ul class="parts">' + x.parts.map(([a, b]) => '<li><b>' + a + '</b>' + (b ? '<span>' + b + '</span>' : '') + '</li>').join('') + '</ul>') + '<div class="works"><h2>The tools that lead here.</h2>' + frow(ts) + '<p class="note">The films show one illustrative power plant. Walkthroughs of the ' + x.name.toLowerCase() + ' workflow across the lifecycle are given on request.</p></div>' + sec('What each tool does', '<ul class="how">' + ts.map((tid) => '<li>' + tl(tid) + '<span>' + TOOL[tid].line + '</span></li>').join('') + '</ul>') + sec('Across the lifecycle', life((st) => ts.filter((tid) => TOOL[tid].stages[st.id]).map((tid) => TOOL[tid].name).join(', '))) + '</div>'; window.scrollTo(0, 0); }
  function stagePage(id) { const k = STG.findIndex((x) => x.id === id); if (k < 0) { location.hash = ''; return; } const st = STG[k], d = SD[id], ts = atStage(st), go = (i, l) => '<a class="tile" href="#stage/' + STG[i].id + '">' + pic('s-' + STG[i].id, '', 1) + '<b>' + l + ': ' + STG[i].name + '</b><span>' + STG[i].q + '</span></a>';
    $('#stage').innerHTML = phead(SG(st), 's-' + id, st.name, st.phase + ' / stage ' + (k + 1) + ' of 10', id === 'fid' ? 'FID, the final investment decision' : st.name, st.q, '<p class="ph-s">Decision point: ' + GATE[id] + '</p>') + '<div class="page">' + sec('What happens', '<p class="big">' + d.happens + '</p>') + sec('What it must produce', list(d.deliver)) + sec('Where it usually goes wrong', list(d.fail)) + (st.example ? sec('On the example plant', eg(st)) : '') + '<div class="works"><h2>The tools at work.</h2>' + frow(ts.map((t) => t.id)) + '</div>' + sec('What each tool does here', '<ul class="how">' + ts.map((t) => '<li>' + tl(t.id) + '<span>' + t.stages[id] + '</span></li>').join('') + '</ul>') + '<div class="next">' + (k > 0 ? go(k - 1, 'Before') : '') + (k < 9 ? go(k + 1, 'Next') : '') + '</div></div>'; window.scrollTo(0, 0); }
  const SPURS = [
    { slug: 'base-rates', kind: 'Analysis', title: 'Why some project types overrun and others do not', model: 'nuclear', lede: 'Nuclear power overruns its budget by 120% on average; solar by 1%. The difference is not engineering quality. It is whether a project is built from repeatable units.', ch: [['The base rate', 'Across 16,000 projects, Flyvbjerg and Gardner find nuclear power overrunning by 120% on average, hydroelectric dams by 75%, fossil thermal plants by 16%, wind by 13%, transmission by 8% and solar by 1%.'], ['Why modularity wins', 'Solar and wind are assembled from many identical units, so every unit teaches the next. A nuclear plant or a dam is built once, by teams who rarely repeat it, so learning cannot accumulate within the project.'], ['What it means for an owner', 'The forecast for any project should start from the base rate for its type, then move only for traits that evidence supports. That is the outside view, and it is where SPURLABS begins.']] },
    { slug: 'outside-view', kind: 'Article', title: 'The outside view, explained', model: 'ccgt', lede: 'Every estimate is an inside view. The outside view asks what actually happened to projects like this one.', ch: [['The inside view', 'An estimate is built from the project’s own scope, quantities and plans. It is necessary, and it is systematically optimistic.'], ['The outside view', 'Reference class forecasting takes the distribution of outcomes for comparable completed projects and places the project within it.'], ['Contingency at a declared confidence', 'Contingency is then set at P50 or P80 from that distribution, rather than as a percentage chosen by habit.']] }];
  function insightsPage(h) {
    const slug = (h || '').split('/')[1], a = SPURS.find((x) => x.slug === slug);
    if (a) { $('#insights').innerHTML = phead(slug === 'base-rates' ? 'sun' : 'sky', 'n-' + slug, a.title, a.kind, a.title, a.lede).replace('href="#">← SPURLABS', 'href="#spurs">← Spurs') + '<div class="page">' + a.ch.map(([t2, b]) => sec(t2, '<p class="big">' + b + '</p>')).join('') + '<p class="src">Source: Flyvbjerg and Gardner, How Big Things Get Done, 2023.</p></div>'; window.scrollTo(0, 0); return; }
    const CATS = ['Analysis', 'Articles', 'Case studies', 'Solution briefs', 'Implementations', 'Industry updates'];
    $('#insights').innerHTML = phead('leaf', 'l-portfolio', 'Finished projects', 'Spurs', 'Spurs', 'Long-form analysis of capital projects, industry by industry, with the evidence behind it.') + '<div class="page"><div class="ins">' + SPURS.map((x) => '<a class="tile" href="#spurs/' + x.slug + '">' + pic('n-' + x.slug) + '<i>' + x.kind + '</i><b>' + x.title + '</b><span>' + x.lede + '</span></a>').join('') + '</div>' + sec('In research', list(CATS.map((c) => c + ': built with each industry study'))) + '</div>'; window.scrollTo(0, 0); }
  /* logo study */
  function logoPage() {
    const wm = (a, b, c1, c2) => '<svg class="wm" viewBox="0 0 150 22"><text x="0" y="17.5"><tspan style="font-weight:' + a + ';fill:' + c1 + '">SPUR</tspan><tspan style="font-weight:' + b + ';fill:' + c2 + '">LABS</tspan></text></svg>';
    $('#logo').innerHTML = '<div class="page"><a class="back" href="#">← SPURLABS</a><h1 class="tp-name" style="margin-top:28px">Wordmark</h1><p class="tp-line">One word, one height for every letter. SPUR carries the weight; LABS follows it.</p><div class="lg"><div>' + wm(650, 300, 'var(--ink)', 'var(--ink)') + '<p>A / primary. SPUR in semibold, LABS in light. Same size and baseline, no space.</p></div><div class="light">' + wm(650, 300, '#111', '#111') + '<p>A on light.</p></div><div>' + wm(560, 560, 'var(--ink)', 'var(--ink2)') + '<p>B / single weight. LABS in a lighter shade of the same colour.</p></div><div class="light">' + wm(560, 560, '#111', '#8a867f') + '<p>B on light.</p></div></div></div>';
    window.scrollTo(0, 0);
  }

  /* navigation and routing */
  document.addEventListener('click', (e) => { const a = e.target.closest('[data-go]'); if (!a) return; e.preventDefault(); const go = a.dataset.go; if (location.hash) { location.hash = ''; setTimeout(() => scrollTo(go), 80); } else scrollTo(go); });
  const scrollTo = (go) => { const el = document.getElementById(go); if (el) el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
  const MOVED = { '#tool/realityscan': '#tool/precedent', '#tool/lessons-learned': '#tool/hindsight' };
  function route() { if (MOVED[location.hash]) history.replaceState(null, '', MOVED[location.hash]); closeTools(); const h = location.hash; const isT = h.startsWith('#tool/'), isC = h.startsWith('#customer/'), isI = h.startsWith('#industry/'), isS = h.startsWith('#stage/'), isL = h === '#logo', isN = h === '#insights' || h.startsWith('#spurs'); $('#insights').hidden = !isN; if (isN) insightsPage(h); $('#home').hidden = isT || isL || isC || isI || isS || isN; $('#tool').hidden = !isT; $('#customer').hidden = !isC; $('#industry').hidden = !isI; $('#stage').hidden = !isS; $('#logo').hidden = !isL; const k = h.split('/')[1]; if (isT) toolPage(k); if (isC) custPage(k); if (isI) indPage(k); if (isS) stagePage(k); if (isL) logoPage(); }
  window.addEventListener('hashchange', () => { route(); top(); }); route();
  addEventListener('scroll', top, { passive: true }); addEventListener('resize', top); top();
  /* once the page has settled, fetch the small pictures so nothing arrives late while scrolling */
  addEventListener('load', () => setTimeout(() => $$('#home img[loading="lazy"]').forEach((x) => (x.loading = 'eager')), 1200));
})();
