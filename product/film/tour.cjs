// Films a walkthrough of a real tool: real clicks and typing, on a clock we own, cut to the voice.
//   node tour.cjs <slug> <work dir> [STILLS=1]     needs plan.json + voice.json in the work dir (see tour.py)
const { chromium } = require('playwright'), { spawn } = require('child_process'), fs = require('fs'), path = require('path');
const [slug, dir] = process.argv.slice(2), FPS = 30, BASE = process.env.BASE || 'http://localhost:5252', still = !!process.env.STILLS, FW = 1360, FH = 765, B0 = 1472 / FW; // the tool is filmed at 1360x765, so it fills the frame
const plan = JSON.parse(fs.readFileSync(dir + '/plan.json')), voice = JSON.parse(fs.readFileSync(dir + '/voice.json'));

// Everything on the page that asks "what time is it" gets our answer.
const clock = () => {
  let now = 0, id = 1; const start = 1767225600000 + 9.5 * 36e5, RD = Date, raf = new Map(), tm = new Map(), real = { st: setTimeout.bind(window) };
  performance.now = () => now;
  window.Date = class extends RD { constructor(...a) { a.length ? super(...a) : super(start + now); } static now() { return start + now; } };
  window.requestAnimationFrame = (f) => (raf.set(id, f), id++); window.cancelAnimationFrame = (i) => raf.delete(i);
  window.setTimeout = (f, d = 0, ...a) => (tm.set(id, { f, a, at: now + (+d || 0) }), id++); window.setInterval = (f, d = 0, ...a) => (tm.set(id, { f, a, at: now + Math.max(4, +d || 0), every: Math.max(4, +d || 0) }), id++);
  window.clearTimeout = window.clearInterval = (i) => tm.delete(i);
  window.requestIdleCallback = (f) => window.setTimeout(() => f({ didTimeout: false, timeRemaining: () => 20 }), 1);
  const call = (f, a) => { try { typeof f === 'function' ? f(...a) : 0; } catch (e) { real.st(() => { throw e; }); } };
  window.__tick = (ms) => {
    const end = now + ms;
    for (let g = 0; g < 400; g++) { let k = null, b = Infinity; for (const [i, t] of tm) if (t.at <= end && t.at < b) { b = t.at; k = i; } if (k === null) break; const t = tm.get(k); now = Math.max(now, t.at); if (t.every) t.at += t.every; else tm.delete(k); call(t.f, t.a); }
    now = end; const r = [...raf.values()]; raf.clear(); r.forEach((f) => call(f, [now]));
    let moving = r.length;
    for (const a of document.getAnimations()) { if (a.__t === undefined) { a.__t = now - ms; try { a.pause(); } catch {} } const T = a.effect && a.effect.getComputedTiming(); if (!T) continue; const c = now - a.__t; if (c >= T.endTime) { try { a.finish(); } catch {} } else { a.currentTime = c; moving++; } }
    return moving;
  };
};

const GROUND = process.env.GROUND || '#bedcf6';
const stage = `<!doctype html><meta charset=utf8><style>
@font-face{font-family:F;src:url(/__font.woff2);font-weight:100 900}
*{box-sizing:border-box}html{scroll-behavior:auto}body{margin:0;width:1600px;height:900px;overflow:clip;background:${GROUND};font-family:F,sans-serif;color:#10151f;letter-spacing:-.03em}
#win{position:absolute;left:64px;top:26px;width:1472px;height:828px;overflow:clip;border-radius:20px;background:#fff;box-shadow:0 24px 60px -20px #10151f55}
#z{width:1360px;height:765px;transform-origin:0 0}iframe{width:1360px;height:765px;border:0;display:block}
#bar{position:absolute;left:64px;right:64px;bottom:0;height:46px;display:flex;align-items:center;gap:12px;font-size:22px}#bar b{font-weight:500}#bar i{font-style:normal;color:#10151fb3}
#dots{margin-left:auto;display:flex;gap:5px}#dots u{width:26px;height:4px;border-radius:4px;background:#10151f2e;overflow:hidden}#dots s{display:block;height:4px;width:0;background:#10151f}
.card{position:absolute;inset:0;background:${GROUND}}.card img{position:absolute;right:-50px;top:66px;height:767px;width:1150px;object-fit:cover}.card.wide img{right:0;top:0;width:1600px;height:1067px}.card.low img{right:0;top:130px;width:1500px;height:1000px}.card.all img{right:0;top:0;width:1600px;height:900px}.card div{position:absolute;left:80px;top:80px;bottom:80px;width:520px;display:flex;flex-direction:column;justify-content:center;z-index:1}.card em{font-style:normal;font-size:27px;font-weight:650;letter-spacing:-.02em;position:absolute;top:0}.card em span{font-weight:300}
.card h1{font-size:84px;line-height:.98;font-weight:500;margin:0 0 26px;letter-spacing:-.055em}.card p{font-size:33px;line-height:1.25;margin:0;color:#10151f;max-width:14em}.card.wide div,.card.low div,.card.all div{justify-content:flex-start;padding-top:90px;width:1200px}
#cur{position:absolute;left:0;top:0;width:34px;height:34px;pointer-events:none;filter:drop-shadow(0 3px 5px #0005)}#rip{position:absolute;width:64px;height:64px;margin:-32px;border-radius:50%;border:3px solid #0c0f1d;opacity:0;pointer-events:none}
</style><div id=win><div id=z><iframe id=f></iframe></div></div><div id=bar><i></i><b></b><i style="font-size:18px;margin-left:14px">Illustrative case</i><span id=dots></span></div><div id=rip></div><svg id=cur viewBox="0 0 24 24"><path d="M5 2.5l14 9.8-6.4 1.1 3.5 6.6-2.7 1.4-3.5-6.7L5 19.3z" fill="#0c0f1d" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>
<div class=card id=open></div><div class=card id=end></div>`;

const inPage = () => {
  const W = () => document.getElementById('f').contentWindow, $ = (i) => document.getElementById(i);
  const shown = (e) => { const r = e.getBoundingClientRect(), s = W().getComputedStyle(e); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > .05; };
  const words = (e) => ((e.getAttribute('aria-label') || '') + ' | ' + (e.innerText || e.textContent || '') + ' | ' + (e.placeholder || '') + ' | ' + (e.title || '')).replace(/\s+/g, ' ').toLowerCase();
  window.find = (q, any) => {
    const d = W().document; let nth = 0; q = q.replace(/ #(\d+)$/, (_, n) => ((nth = n - 1), ''));
    if (q.startsWith('css:')) return [...d.querySelectorAll(q.slice(4))].filter(shown)[nth];
    const s = q.toLowerCase(), hit = (l) => { const c = [...l].filter((e) => shown(e) && words(e).includes(s)).filter((e, _, a) => !a.some((o) => o !== e && e.contains(o))); const ex = c.filter((e) => words(e).split(' | ').some((w) => w.trim() === s)); return (ex.length > nth ? ex : c)[nth]; };
    return hit(d.querySelectorAll('button,a[href],input,textarea,select,label,summary,[role=button],[role=tab],[role=slider],[tabindex="0"]')) || (any && hit(d.body.querySelectorAll('*')));
  };
  window.nav = (h) => { const d = W().document; return [...d.querySelectorAll('a[href]')].filter((a) => a.getAttribute('href') === h && shown(a)).find((a) => { const r = a.getBoundingClientRect(); return r.top >= 0 && r.bottom <= 765 && r.left >= 0 && r.right <= 1360; }); };
  window.box = (e) => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
  // the thing that scrolls around an element, and where it should go so the element is comfortably in view
  window.scroller = (e) => { let p = e && e.parentElement; while (p) { const s = W().getComputedStyle(p); if (/auto|scroll/.test(s.overflowY) && p.scrollHeight > p.clientHeight + 4) return p; p = p.parentElement; } return W().document.scrollingElement; };
  window.view = { s: 1472 / 1360, x: 0, y: 0 };
  window.step = (o) => {
    let m = W().__tick ? W().__tick(o.dt) : 0; Object.assign(view, o.view); $('z').style.transform = `translate(${-view.x * view.s}px,${-view.y * view.s}px) scale(${view.s})`;
    $('cur').style.transform = `translate(${o.cur[0] - 6}px,${o.cur[1] - 3}px) scale(${o.press})`; $('cur').style.opacity = o.hide ? 0 : 1; const r = $('rip'); r.style.opacity = o.rip < 0 ? 0 : (1 - o.rip) * .55; r.style.left = o.ripAt[0] + 'px'; r.style.top = o.ripAt[1] + 'px'; r.style.transform = `scale(${.25 + .9 * Math.max(0, o.rip)})`;
    $('open').style.opacity = o.open; $('open').style.visibility = o.open > 0 ? '' : 'hidden'; $('end').style.opacity = o.end; $('end').style.visibility = o.end > 0 ? '' : 'hidden';
    if (o.title !== window.__ti) { window.__ti = o.title; document.querySelector('#bar b').textContent = o.title; document.querySelector('#bar i').textContent = o.no; }
    [...$('dots').children].forEach((u, i) => { u.firstChild.style.width = (i < o.at ? 100 : i === o.at ? o.part * 100 : 0) + '%'; });
    if (o.scroll) o.scroll.forEach(([k, y]) => (window.SC[k].scrollTop = y));
    return m;
  };
  window.SC = [];
};

(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: still ? .6 : 1.2, reducedMotion: 'no-preference' }), p = await ctx.newPage(), bad = [];
  p.on('pageerror', (e) => bad.push('page: ' + e.message)); await ctx.addInitScript(`if (self !== top) (${clock})();`);
  await p.route('**/__stage', (r) => r.fulfill({ contentType: 'text/html', body: stage })); await p.route('**/__font.woff2', (r) => r.fulfill({ contentType: 'font/woff2', body: fs.readFileSync(process.env.FONT) }));
  await p.route('**/__art.webp', (r) => r.fulfill({ contentType: 'image/webp', body: fs.readFileSync(process.env.ART) }));
  await p.goto(BASE + '/__stage'); await p.evaluate(inPage); const main = voice.scenes.length - 2;
  await p.evaluate(({ plan, main, src, wideArt }) => { const c = (id, h, t) => { document.getElementById(id).innerHTML = '<div><em>SPUR<span>LABS</span></em><h1></h1><p></p></div><img src="/__art.webp">'; document.querySelector(`#${id} h1`).textContent = h; document.querySelector(`#${id} p`).textContent = t; }; c('open', plan.name, plan.open); c('end', plan.name, plan.end); if (wideArt) document.querySelectorAll('.card').forEach((e) => e.classList.add(wideArt)); document.getElementById('dots').innerHTML = '<u><s></s></u>'.repeat(main); document.getElementById('f').src = src; }, { plan, main, src: `/product/index.html${plan.start}`, wideArt: slug === 'spurlabs' ? 'all' : slug === 'supply-line' ? 'low' : ['cost-line', 'driving-path', 'precedent', 'permit-path'].includes(slug) ? 'wide' : '' });
  await p.waitForFunction(() => { const w = document.getElementById('f').contentWindow; if (w.document.readyState !== 'complete' || !w.__tick) return false; if (w.document.body.innerText.length > 20) return true; w.__tick(16); return false; }); await p.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode())]));
  const css = () => p.evaluate(() => { const d = document.getElementById('f').contentWindow.document; if (!d.getElementById('__s')) { const s = d.createElement('style'); s.id = '__s'; d.documentElement.classList.add('filmed'); s.textContent = 'html{scroll-behavior:auto!important}::-webkit-scrollbar{display:none}'; d.head.append(s); } }); await css();

  // lay the acts out in time
  const acts = []; voice.scenes.forEach((s, i) => { (plan.scenes[i].acts || []).forEach((a) => { const l = s.lines[a.line], d = l[1] - l[0]; acts.push({ ...a, at: s.start + (a.line < 0 ? 0 : l[0] + d * a.frac), scene: plan.scenes[i].title }); }); });
  const ease = (x) => (x < 0 ? 0 : x > 1 ? 1 : x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2), mix = (a, b, k) => a + (b - a) * k, cl = (v, a, b) => Math.min(b, Math.max(a, v));
  let cur = [1180, 620], from = cur, to = null, t0 = 0, dur = 0, press = 1, ripT = -9, ripAt = [0, 0], view = { s: B0, x: 0, y: 0 }, vf = null, busy = null, sc = null, last = null, same = 0, prev = null, sounds = [], q = [], shots = 0;
  const cdp = await ctx.newCDPSession(p), snap = async (qual) => Buffer.from((await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: qual, optimizeForSpeed: true })).data, 'base64');
  const toStage = (x, y, v = view) => [64 + (x - v.x) * v.s, 26 + (y - v.y) * v.s];
  const boxOf = (q, any) => p.evaluate(([q, any]) => { const e = q.startsWith('nav:') ? nav(q.slice(4)) : find(q, any); return e ? box(e) : null; }, [q, any]);
  const zoomTo = (b, s, t, d = .9) => { s *= B0; const w = 1472 / s, h = 828 / s; vf = { t, d, a: { ...view }, b: { s, x: cl(b.x + b.w / 2 - w / 2, 0, FW - w), y: cl(b.y + b.h / 2 - h / 2, 0, FH - h) } }; };
  const wide = (t, d = .7) => { if (view.s > B0 + .001 || (vf && vf.b.s > B0 + .001)) vf = { t, d, a: { ...view }, b: { s: B0, x: 0, y: 0 } }; };
  // each act is a little generator: yield = wait one frame
  async function* act(a, clk) {
    const arg = a.arg; const wait = async function* (s) { const e = clk.t + s; while (clk.t < e) yield; };
    const bring = async function* (q, any) { const r = await p.evaluate(([q, any]) => { const e = find(q, any); if (!e) return null; const b = box(e), s = scroller(e), root = s === e.ownerDocument.scrollingElement, R = root ? { top: 0, h: 765 } : { top: s.getBoundingClientRect().top, h: s.clientHeight }; if (b.y >= R.top + 70 && b.y + Math.min(b.h, 300) <= R.top + R.h - 60) return { ok: 1 }; SC.push(s); return { k: SC.length - 1, a: s.scrollTop, b: Math.max(0, Math.min(s.scrollHeight - s.clientHeight, s.scrollTop + b.y - R.top - Math.max(80, (R.h - Math.min(b.h, R.h * .8)) / 2))) }; }, [q, any]); if (r && !r.ok && Math.abs(r.a - r.b) > 2) { sc = { ...r, t: clk.t, d: cl(Math.abs(r.b - r.a) / 700, .5, 1.3) }; yield* wait(sc.d + .05); } };
    const move = async function* (b, fx = .5, fy = .5) { const tgt = toStage(b.x + b.w * fx, b.y + b.h * fy), d = Math.hypot(tgt[0] - cur[0], tgt[1] - cur[1]); from = [...cur]; to = tgt; t0 = clk.t; dur = cl(.3 + d / 1700, .35, .85); yield* wait(dur + .06); };
    const tap = async function* () { await p.mouse.down(); press = .84; ripT = clk.t; ripAt = [...cur]; sounds.push([+clk.t.toFixed(3), 'click']); yield* wait(.09); await p.mouse.up(); press = 1; yield* wait(.05); };
    const need = async (q, any) => { let b = await boxOf(q, any); if (!b) { bad.push(`${a.scene}: cannot find "${q}"`); } return b; };
    if (a.do === 'go') { wide(clk.t, .5); if (view.s > B0 + .001) yield* wait(.55); const n = 'nav:' + arg; let b = await boxOf(n); if (b) { yield* move(b); yield* tap(); } if (!(await p.evaluate((h) => document.getElementById('f').contentWindow.location.hash === h, arg))) await p.evaluate((h) => { document.getElementById('f').contentWindow.location.hash = h; }, arg); yield* wait(.1); await css(); }
    else if (a.do === 'click') { yield* bring(arg); const b = await need(arg); if (b) { yield* move(b, a.fx ?? .5, a.fy ?? .5); yield* tap(); } }
    else if (a.do === 'point') { yield* bring(arg, 1); const b = await need(arg, 1); if (b) yield* move(b, a.fx ?? .5, a.fy ?? .5); }
    else if (a.do === 'type') { yield* bring(arg); const b = await need(arg); if (b) { yield* move(b, Math.min(.5, 120 / b.w)); yield* tap(); await p.keyboard.press('Control+A'); const v = a.text; const per = cl(1.5 / v.length, .018, .06); let i = 0, n = clk.t; while (i < v.length) { while (i < v.length && n <= clk.t) { await p.keyboard.type(v[i]); if (i % 2 === 0) sounds.push([+clk.t.toFixed(3), 'key']); i++; n += per; } yield; } } }
    else if (a.do === 'key') { await p.keyboard.press(arg); sounds.push([+clk.t.toFixed(3), 'key']); }
    else if (a.do === 'slide') { yield* bring(arg); const b = await need(arg); if (b) { const r = await p.evaluate((q) => { const e = find(q); return e.type === 'range' ? (e.value - e.min) / (e.max - e.min) : null; }, arg); const f0 = r ?? .5, th = 10; const X = (f) => (th + (b.w - 2 * th) * f) / b.w; yield* move(b, X(f0)); await p.mouse.down(); press = .84; sounds.push([+clk.t.toFixed(3), 'click']); from = [...cur]; to = toStage(b.x + b.w * X(a.val), b.y + b.h / 2); t0 = clk.t; dur = 1.1; yield* wait(1.15); await p.mouse.up(); press = 1; } }
    else if (a.do === 'drag') { yield* bring(arg); const b = await need(arg), c = await need(a.text, 1); if (b && c) { yield* move(b); await p.mouse.down(); press = .84; from = [...cur]; to = toStage(c.x + c.w / 2, c.y + c.h / 2); t0 = clk.t; dur = 1; yield* wait(1.05); await p.mouse.up(); press = 1; } }
    else if (a.do === 'zoom') { yield* bring(arg, 1); const b = await need(arg, 1); if (b) { zoomTo(b, a.val || 1.5, clk.t); yield* wait(.9); } }
    else if (a.do === 'wide') { wide(clk.t); yield* wait(.7); }
    else if (a.do === 'scroll') { const r = await p.evaluate((n) => { const d = document.getElementById('f').contentWindow.document; let s = d.scrollingElement; if (s.scrollHeight < s.clientHeight + 8) s = [...d.querySelectorAll('*')].filter((e) => e.scrollHeight > e.clientHeight + 30 && /auto|scroll/.test(getComputedStyle(e).overflowY)).sort((a, b) => b.clientHeight * b.clientWidth - a.clientHeight * a.clientWidth)[0] || s; SC.push(s); return { k: SC.length - 1, a: s.scrollTop, b: Math.max(0, Math.min(s.scrollHeight - s.clientHeight, n === 'end' ? 1e9 : n === 'top' ? 0 : s.scrollTop + +n)) }; }, arg); if (Math.abs(r.a - r.b) > 2) { sc = { ...r, t: clk.t, d: cl(Math.abs(r.b - r.a) / 520, .7, 2.2) }; yield* wait(sc.d + .05); } }
    else if (a.do === 'wait') yield* wait(+arg);
    else bad.push('unknown act ' + a.do);
  }

  const N = Math.round(voice.length * FPS), clk = { t: 0 }, OPEN = voice.scenes[0].length, END = voice.scenes.at(-1).start; let ai = 0; const ff = still ? null : spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', FPS, '-i', '-', '-c:v', 'libx264', '-preset', 'fast', '-crf', '24', '-pix_fmt', 'yuv420p', '-threads', '1', dir + '/silent.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] });
  const mark = new Set(voice.scenes.flatMap((s, i) => (i === 0 || i === voice.scenes.length - 1 ? [Math.round((s.start + s.length * .6) * FPS)] : [Math.round((s.start + s.length * .5) * FPS), Math.round((s.start + s.length - .3) * FPS)]))), T0 = Date.now(); let mi = 0;
  for (let f = 0; f < N; f++) {
    clk.t = f / FPS; const t = clk.t; while (ai < acts.length && acts[ai].at <= t) q.push(acts[ai++]);
    if (!busy && q.length) busy = act(q.shift(), clk); if (busy && (await busy.next()).done) busy = null;
    let moved = false; if (to) { const k = ease((t - t0) / dur); cur = [mix(from[0], to[0], k), mix(from[1], to[1], k) - Math.sin(k * Math.PI) * Math.min(26, Math.abs(to[0] - from[0]) * .05) * (press < 1 ? 0 : 1)]; await p.mouse.move(cur[0], cur[1]); moved = true; if (t - t0 >= dur) to = null; }
    if (vf) { const k = ease((t - vf.t) / vf.d); view = { s: mix(vf.a.s, vf.b.s, k), x: mix(vf.a.x, vf.b.x, k), y: mix(vf.a.y, vf.b.y, k) }; moved = true; if (k >= 1) vf = null; }
    let scroll = null; if (sc) { const k = ease((t - sc.t) / sc.d); scroll = [[sc.k, mix(sc.a, sc.b, k)]]; moved = true; if (k >= 1) sc = null; }
    const si = voice.scenes.findLastIndex((s) => s.start <= t + 1e-6), S = voice.scenes[si], k = si - 1, rip = (t - ripT) / .45; if (rip < 1) moved = true;
    const o = { dt: 1000 / FPS, view, cur, press, rip: rip < 1 ? rip : -1, ripAt, hide: t < OPEN - .1 || t > END, open: ease((OPEN + .25 - t) / .5), end: ease((t - END + .1) / .5), title: plan.scenes[cl(si, 1, main)].title, no: `${cl(k + 1, 1, main)}`, at: k, part: (t - S.start) / S.length, scroll };
    let m; try { m = await p.evaluate((o) => step(o), o); } catch (e) { bad.push('step ' + e.message.slice(0, 80)); }
    if (still) { if (mark.has(f)) fs.writeFileSync(`${dir}/s-${String(mi++).padStart(2, '0')}.jpg`, await snap(70)); if ((o.open > 0 && o.open < 1) || moved) {} continue; }
    const quiet = !moved && same > 2 && f % 4; if (!quiet) { last = await snap(90); shots++; same = prev && last.length === prev.length && last.equals(prev) ? same + 1 : 0; prev = last; }
    if (!ff.stdin.write(last)) await new Promise((r) => ff.stdin.once('drain', r));
  }
  if (q.length || ai < acts.length) bad.push('acts left over: ' + (q.length + acts.length - ai));
  if (ff) { ff.stdin.end(); await new Promise((r) => ff.on('close', r)); fs.writeFileSync(dir + '/sounds.json', JSON.stringify(sounds)); }
  console.log(slug, voice.length + 's', still ? 'stills' : `${shots}/${N} frames`, ((Date.now() - T0) / 1000).toFixed(0) + 's to film', bad.length ? 'PROBLEMS\n  ' + [...new Set(bad)].join('\n  ') : 'clean'); await b.close();
})();
