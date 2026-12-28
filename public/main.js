/* Stillwood, a concept website developed by Shripaad Koduri. Design and code (c) 2026 Shripaad Koduri. All rights reserved.
  Please do not copy or reuse it without written permission. Photos, fonts and libraries belong to their own makers. */
import { Rooms, Slats, Book, Tablet, UP, PHONE, SHARP } from './gl.js';
import * as D from './data.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const H = document.documentElement, MO = H.classList.contains('mo'), FINE = matchMedia('(hover:hover) and (pointer:fine)').matches;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, seg = (x, a, b) => clamp((x - a) / (b - a));
const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); }, out = t => 1 - Math.pow(1 - clamp(t), 3), io = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(2 - 2 * t, 3) / 2; }, expo = t => t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
const mod = (a, n) => ((a % n) + n) % n, icon = n => `<svg aria-hidden="true"><use href="#${n}"/></svg>`, wait = ms => new Promise(r => setTimeout(r, ms));
const E = 'cubic-bezier(.16,1,.3,1)', IO = 'cubic-bezier(.76,0,.2,1)';
const V = { y: 0, w: innerWidth, h: innerHeight, mx: 0, my: 0, tx: 0, ty: 0, open: 0, dir: 0 };

const lenis = MO && window.Lenis ? new window.Lenis({ respectReducedMotion: false, duration: 1.15, easing: t => 1 - Math.pow(1 - t, 3.2), smoothWheel: true, smoothKeyboard: true, virtualScroll: e => steerBy(e), autoRaf: false, anchors: false }) : null;

/* ---------- words */
function words(el, d = 0) {
  const lines = $$('.ln', el), parts = lines.length ? lines : [el]; let i = 0;
  el.setAttribute('aria-label', parts.map(p => p.textContent.trim()).join(' '));
  for (const p of parts) p.innerHTML = p.textContent.trim().split(/\s+/).map(w => `<span class="w" aria-hidden="true" style="--i:${i++};--d:${d}ms"><span>${w.replace('&', '&amp;')}</span></span>`).join(' ');
}
$$('[data-words]').forEach(e => words(e));
{ const h = $('h1 span'); h.innerHTML = [...h.textContent].map((c, i) => `<span style="--d:${(.05 + Math.abs(i - 4) * .055 + i * .012).toFixed(3)}s">${c}</span>`).join(''); }
// new words come up one after another
function say(el, text) {
  if (!MO) { el.textContent = text; return; }
  clearTimeout(el._t); const old = el.firstElementChild; if (old && el._on) old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' });
  el._t = setTimeout(() => {
    el.innerHTML = '<span>' + text.split(' ').map(w => `<span style="display:inline-block">${w}</span>`).join(' ') + '</span>'; el._on = true;
    $$('span span', el).forEach((s, i) => s.animate([{ opacity: 0, transform: 'translateY(.5em)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: Math.min(i * 22, 420), easing: E, fill: 'backwards' }));
  }, old && el._on ? 140 : 0);
}

let LEAF = .37; // screens of scrolling for one leaf of the book
const FLY = 1.18, REST = .12; // screens of scrolling for the way into the tablet, and for the rest in the living room
const SHOW = [1.42, 1.54, 2.28, 2.40, 3.12]; // the photographs: first one full, second comes and is there, third comes and is there

/* ---------- scenes: every page slides over the last, then stands still until the visitor goes on */
const scenes = $$('.s').map(el => {
  const pane = $('.pane', el), s = { el, pane, id: el.id, bg: $('.bg', el), cover: el.classList.contains('cover'), light: el.classList.contains('light'), top: 0, ht: 0, r: -1, c: -1, fn: null };
  if (s.cover) { s.dim = document.createElement('i'); s.dim.className = 'dim'; pane.append(s.dim); }
  return s;
});
const by = id => scenes.find(s => s.id === id);
function measure() {
  LEAF = PHONE.matches ? .5 : .37; V.w = innerWidth; V.h = (MO && $('.pin').offsetHeight) || innerHeight; V.y = lenis ? lenis.scroll : scrollY;
  for (const s of scenes) { s.top = 0; for (let e = s.el; e; e = e.offsetParent) s.top += e.offsetTop; s.ht = s.el.offsetHeight; s.r = s.c = -1; }
  // the changes between two pages: r where the page before rests, a to b the change itself, t how many pixels of scrolling set it off
  const ph = by('rooms').top, sh = n => ph + SHOW[n] * V.h, two = 120, one = 40;
  V.gaps = scenes.slice(1).map((s, i) => { const o = scenes[i]; return { r: i === 0 ? FLY * V.h : o.id === 'rooms' ? sh(4) : o.id === 'book' ? o.top + 5 * LEAF * V.h : o.top, a: i === 0 ? (FLY + REST) * V.h : s.top - V.h, b: s.top, t: two }; });
  V.gaps.push({ r: 0, a: 0, b: FLY * V.h, t: one }, { r: ph, a: ph, b: sh(0), t: one }, { r: sh(0), a: sh(1), b: sh(2), t: two }, { r: sh(2), a: sh(3), b: sh(4), t: two });
}
function step(s) {
  const rel = V.y - s.top, r = clamp(1 + rel / V.h), c = s.cover ? clamp((rel - (s.ht - 2 * V.h)) / V.h) : 0, live = r > 0 && rel < s.ht;
  s.live = live; if (r > (UP.matches ? .24 : .5) && !s.in) { s.in = true; s.pane.classList.add('in'); s.enter && s.enter(); }
  if (!live) return;
  if (r !== s.r || c !== s.c) {
    s.r = r; s.c = c;
    if (s.dim) { s.dim.style.opacity = (c * (s.light ? .30 : .55)).toFixed(3); s.pane.style.opacity = c > .996 ? 0 : ''; }
    // only the first page drifts as it leaves; the others stay where they are
    if (s === scenes[0]) s.pane.style.transform = c > 0 ? `translate3d(0,${(-c * V.h * .075).toFixed(1)}px,0) scale(${(1 - .07 * c).toFixed(5)})` : '';
  }
  s.fn && s.fn(rel, r, c);
}

/* ---------- 01 the tablet, then the living room behind its screen */
const bez = (a, b, c, d) => x => { if (x <= 0) return 0; if (x >= 1) return 1; let t = x; for (let i = 0; i < 6; i++) { const f = ((1 - 3 * c + 3 * a) * t + (3 * c - 6 * a)) * t * t + 3 * a * t - x, g = (3 * (1 - 3 * c + 3 * a) * t + 2 * (3 * c - 6 * a)) * t + 3 * a; if (Math.abs(g) < 1e-5) break; t = clamp(t - f / g); } return ((1 - 3 * d + 3 * b) * t + (3 * d - 6 * b)) * t * t + 3 * b * t; };
const hero = by('top'); let tab = null;
{
  const box = $('.tab'), live = $('.live'), cv = $('canvas', box), still = $('.tab-still'), outs = $$('[data-out]', box), shade = $('.tab-v', box), stages = $$('.live .stage', hero.el), title = $('h1>span', hero.el), soft = [$('.eyebrow', hero.el), $('.hair', hero.el)], down = $('.downarr', hero.el);
  if (MO) try {
    tab = new Tablet(cv, { wide: { src: 'img/bg-tab.webp', w: 1672, h: 941, q: [[.52212, .28009], [.86980, .31163], [.81740, .83649], [.46396, .74821]] }, tall: { src: 'img/bg-tab-p.webp', w: 1108, h: 1810, x: 564, y: -869, q: [[.27886, .62573], [.80353, .64212], [.72445, .91499], [.19110, .86910]] } },
      { map: 'img/tab-map.png', gloss: 'img/tab-gloss.webp', tiles: 'img/tab-tiles.webp', small: 'img/tab-tiles-s.webp', room: 'img/bg-living.webp' });
    tab.ok = tab.load().catch(() => { tab = null; });
  } catch (e) { tab = null; }
  if (!tab) cv.hidden = true;
  hero.size = () => tab && tab.size();
  // where the page itself shows the living room, so the way in ends on exactly the same picture
  const stage = () => { const W = cv.clientWidth, Q = cv.clientHeight, w = Math.max(W, Q * 2560 / 1441) * 1.02, h = w * 1441 / 2560; return { w, h, x: W * (UP.matches ? .31 : .5) - w / 2, y: (Q - h) * .62 }; };
  hero.fn = rel => {
    const t = hero.t = clamp(rel / (FLY * V.h)), q = rel - (FLY + REST) * V.h, p = clamp(q / (.52 * V.h)), z = 1 + .075 * smooth(p), inside = t > (UP.matches ? .992 : .955);
    if (inside !== hero.inside) { hero.inside = inside; hero.el.classList.toggle('shown', inside); live.inert = !inside; }
    if (t !== hero.pt) {
      hero.pt = t; box.style.visibility = t >= 1 ? 'hidden' : ''; const o = 1 - seg(t, .015, .20), k = Math.pow(t, 1.1);
      outs.forEach((e, i) => { e.style.transform = t ? `translate3d(${(-k * V.w * (i === 1 ? -.10 : .16 + i * .03)).toFixed(1)}px,0,0)` : ''; e.style.opacity = t ? o.toFixed(3) : ''; e.style.pointerEvents = o < .3 ? 'none' : ''; });
      shade.style.opacity = (1 - seg(t, .02, .40)).toFixed(3);
    }
    for (const s of stages) s.style.transform = `translate3d(${(-V.mx * V.w * .007).toFixed(1)}px,${(-V.my * V.h * .006).toFixed(1)}px,0) scale(${z.toFixed(4)})`;
    if (p !== hero.p) {
      hero.p = p; const k = Math.pow(p, 1.25);
      title.style.transform = `translate3d(0,${(k * V.h * .345).toFixed(1)}px,0) scale(${(1 - .06 * p).toFixed(4)})`; title.style.opacity = 1 - seg(p, .72, 1);
      soft.forEach(e => { e.style.translate = `0 ${(-p * V.h * .06).toFixed(1)}px`; e.style.opacity = p ? 1 - seg(p, 0, .4) : ''; }); down.style.opacity = p ? 1 - seg(p, 0, .3) : '';
    }
  };
  hero.tick = dt => {
    const t = hero.t || 0; if (t >= 1 || !MO) return; const cam = mix(t, smooth(t), .6), away = V.open;
    if (!tab || !tab.ready) { still.style.transform = `scale(${(1 + (cam * 2.2 + away * 1.9)).toFixed(4)})`; still.style.transformOrigin = UP.matches ? '50% 78%' : '66% 56%'; box.style.opacity = tab ? '' : (1 - seg(t, .55, 1)).toFixed(3); return; }
    if (still.style.transform) still.style.transform = '';
    tab.over = t < .04 && !away && FINE && hero.pt !== undefined && V.in ? tab.hit(V.px, V.py) : -1; box.classList.toggle('tap', tab.over >= 0);
    tab.move(dt, t > .03 || away > .02);
    tab.draw({ cam: cam + (1 - cam) * away * .86, k: [0, 1, 2].map(c => io(seg(t, .20 + c * .055, .60 + c * .055))), gap: io(seg(t, .66, .96)), mx: V.mx, my: V.my, stage: stage() });
  };
  // a tap on a photo goes to the place on the site where it lives; anywhere else, and the arrow, walks in
  const dive = () => scrollY_(hero.top + (FLY + REST * .5) * V.h, { duration: 2.7, ease: bez(.55, 0, .2, 1) }), at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener('pointermove', e => { [V.px, V.py] = at(e); V.in = true; }); cv.addEventListener('pointerleave', () => { V.in = false; });
  cv.addEventListener('click', e => { if ((hero.t || 0) > .04 || V.open) return; const i = tab && tab.ready ? tab.hit(...at(e)) : -1; if (i < 0) { dive(); return; } const [id, n] = D.TILES[i]; if (id === 'collections') { deck.go(n); goTo(coll); } else if (id === 'work') { flow.go(n); goTo(work); } else if (id === 'rooms') goTo(inter, SHOW[2] + .06); else { rooms.show(n); goTo(rooms); } });
  $('[data-dive]').addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); if (MO) dive(); else $('.live').scrollIntoView(); });
}

/* ---------- opening: sofa, vase, doorway, and in */
const SHAPES = [
  'M200 206H86L82 232H64L60 206H40C24 206 14 196 14 180V122C14 104 26 92 44 92 54 92 62 96 68 103V66C68 44 84 30 106 30H294C316 30 332 44 332 66V103C338 96 346 92 356 92 374 92 386 104 386 122V180C386 196 376 206 360 206H340L336 232H318L314 206Z',
  'M200 236H164C112 230 84 198 84 160 84 124 114 104 152 100 172 98 178 88 175 70 172 52 162 42 158 28L157 14H243L242 28C238 42 228 52 225 70 222 88 228 98 248 100 286 104 316 124 316 160 316 198 288 230 236 236Z',
  'M200 236H112V106C112 56 150 16 200 16 250 16 288 56 288 106V236Z'
];
function sample(d, n, x = 200, y = 126) { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); const L = p.getTotalLength(), a = []; for (let i = 0; i < n; i++) { const q = p.getPointAtLength(L * i / n); a.push([q.x - x, q.y - y]); } return a; }
const COL = [[21, 13, 8], [122, 58, 28], [208, 184, 150]], css = c => `rgb(${c.map(Math.round)})`, cm = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
async function opening() {
  const pane = hero.pane, pin = $('.pin', hero.el), ui = $('.open-ui'), bar = $('b', ui), num = $('span', ui), up = () => hero.el.classList.add('tab-in');
  if (!H.classList.contains('opening')) { up(); return; }
  lenis && lenis.stop(); scrollTo(0, 0); V.open = 1;
  let seen = false; try { seen = sessionStorage.getItem('sw') === '1'; sessionStorage.setItem('sw', '1'); } catch (e) {}
  let loaded = false;
  Promise.race([Promise.all([$('.tab-still').decode().catch(() => {}), tab && tab.ok, document.fonts.load('40px "Caslon Display"'), document.fonts.load('40px Baskervville'), document.fonts.load('italic 40px "Stix It"'), document.fonts.load('italic 40px Crimson')]), wait(7500)]).then(() => { loaded = true; });
  const N = 176, S = SHAPES.map(d => sample(d, N)), pull = bez(.5, 0, .12, 1), hold = 3.02, full = 4.32, end = 5.5; let t = seen ? 2.55 : 0, last = performance.now(), fast = 1, shown = 0, open = false;
  const hurry = () => { fast = 3; }; ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(e => addEventListener(e, hurry, { once: true, passive: true }));
  await new Promise(done => {
    (function tick(now) {
      const dt = Math.min(.05, (now - last) / 1000) * fast; last = now;
      t = t < hold && t + dt >= hold && !loaded ? hold - .001 : t + dt;
      // behind the shapes the camera is close to the screen; it steps back as the doorway opens
      V.open = 1 - pull(seg(t, 2.98, 5.35)); if (tab) tab.spin = 6 * Math.pow(1 - seg(t, 0, 5.1), 2.1);
      if (t < full) {
        const W = pane.clientWidth, Q = pane.clientHeight, k = Math.min(Q * .57 / 220, W * .82 / 372);
        const a = expo(seg(t, .10, 1.05)), b = io(seg(t, 1.18, 1.96)), c = io(seg(t, 2.16, 2.90)), g = io(seg(t, hold, full));
        // big enough for the doorway to pass the edges of the screen
        let K = 1; while ((W / 2) ** 2 + Math.max(0, Q / 2 - 24 * K) ** 2 > (86 * K) ** 2 || 108 * K < Q / 2) K *= 1.06; K = K * 1.04;
        const s = g > 0 ? k * Math.pow(K / k, g) : k, sx = seen ? s * mix(.5, 1, expo(seg(t, 2.55, 3.0))) : s * mix(.55, 1, a), sy = seen ? s * mix(.004, 1, expo(seg(t, 2.55, 3.0))) : s * mix(.004, 1, a);
        const cx = W / 2, cy = Q / 2; let P = '';
        for (let i = 0; i < N; i++) { const A = S[0][i], B = S[1][i], C = S[2][i], x = mix(mix(A[0], B[0], b), C[0], c), y = mix(mix(A[1], B[1], b), C[1], c); P += (i ? ',' : '') + (cx + x * sx).toFixed(1) + 'px ' + (cy + y * sy).toFixed(1) + 'px'; }
        pane.style.clipPath = `polygon(${P})`; const col = c > 0 ? cm(COL[1], COL[2], c) : cm(COL[0], COL[1], b); pin.style.background = css(seen ? COL[2] : col); ui.style.color = (seen || c > .5) ? '#2a1a10' : '';
        shown = Math.max(shown, Math.min(1, seg(t, .1, 3.1))); bar.style.transform = `scaleX(${shown})`; num.textContent = Math.round(shown * 100) + '%'; ui.style.opacity = g > .05 ? 0 : 1;
      } else if (!open) { open = true; pane.style.clipPath = ''; pin.style.transition = 'background-color 1.2s'; pin.style.background = ''; H.classList.remove('opening'); H.classList.add('opened'); }
      if (t > 4.36) up(); if (t > 4.9 && lenis) lenis.start();
      if (t < end) requestAnimationFrame(tick); else done();
    })(last);
  });
  V.open = 0; if (tab) tab.spin = 0; setTimeout(() => hero.el.classList.add('tab-ok'), 1500);
}

/* ---------- a ring of cards: drag, arrows, keys, dots */
class Ring {
  constructor(root, els, place, change) {
    Object.assign(this, { root, els, place, change, n: els.length, pos: 0, to: 0, i: -1, last: null, key: '' });
    let x0, y0, p0, id = null, moved = false;
    root.addEventListener('pointerdown', e => { if (e.button) return; x0 = e.clientX; y0 = e.clientY; p0 = this.to; id = e.pointerId; moved = false; });
    root.addEventListener('pointermove', e => { if (id !== e.pointerId) return; const dx = e.clientX - x0; if (!moved) { if (Math.abs(dx) < 7) return; if (Math.abs(dx) < Math.abs(e.clientY - y0)) { id = null; return; } moved = true; root.setPointerCapture(id); } this.drag = true; this.to = p0 - dx / (this.w * .82); });
    const up = e => { if (id !== e.pointerId) return; id = null; if (moved) { const dx = e.clientX - x0; this.to = Math.round(p0 - dx / (this.w * .82) - Math.sign(dx) * (Math.abs(dx) > 34 ? .32 : 0)); } this.drag = false; };
    root.addEventListener('pointerup', up); root.addEventListener('pointercancel', up);
    root.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
    root.addEventListener('dragstart', e => e.preventDefault());
  }
  size() { this.w = this.els[0].offsetWidth || 400; this.key = ''; }
  step(k) { this.to = Math.round(this.to) + k; }
  go(i) { let d = mod(i - Math.round(this.to), this.n); if (d > this.n / 2) d -= this.n; this.to = Math.round(this.to) + d; }
  tick(dt, spread) {
    this.pos = MO ? this.pos + (this.to - this.pos) * (1 - Math.exp(-dt * (this.drag ? 16 : 6.2))) : this.to; if (Math.abs(this.to - this.pos) < .0004) this.pos = this.to;
    const i = mod(Math.round(this.to), this.n); if (i !== this.i) { this.i = i; this.els.forEach((e, k) => { e.classList.toggle('on', k === i); }); this.change(i); }
    const key = this.pos.toFixed(4) + spread.toFixed(3); if (key === this.key) return; this.key = key;
    this.els.forEach((e, k) => { let d = mod(k - this.pos, this.n); if (d > this.n / 2) d -= this.n; this.place(e, d, spread, this.w); });
  }
}
const dots = (box, n, name, go) => { box.innerHTML = Array.from({ length: n }, (_, i) => `<button type="button" aria-label="${name(i)}"></button>`).join(''); $$('button', box).forEach((b, i) => b.addEventListener('click', () => go(i))); return i => $$('button', box).forEach((b, k) => b.setAttribute('aria-current', k === i)); };

/* ---------- 03 collections */
const coll = by('collections'); let deck;
{
  const root = $('.deck'), line = $('.coll-line');
  root.innerHTML = D.COLLECTIONS.map(c => `<article class="card"><div class="card-in"><img src="img/${c.img}.webp" alt="${c.name}" loading="lazy" decoding="async" draggable="false"><i class="gl"></i><div class="card-f"><h3>${c.name}</h3><button class="go" type="button" aria-label="Open ${c.name.toLowerCase()}">${icon('arr')}</button></div><i class="sh"></i></div></article>`).join('');
  const els = $$('.card', root), sh = els.map(e => $('.sh', e)), inn = els.map(e => $('.card-in', e)); let mark = null;
  deck = new Ring(root, els, (e, d, q, w) => {
    const a = Math.abs(d), g = Math.sign(d), i = els.indexOf(e), x = (a < 1 ? a * .70 : .70 + (a - 1) * .46) * w * q, s = a < 1 ? 1 - .2 * a : .8 - .14 * (a - 1);
    e.style.transform = `translate3d(${(g * x).toFixed(1)}px,${((1 - q) * V.h * .16 * (1 + a * .3)).toFixed(1)}px,0) scale(${s.toFixed(4)}) rotate(${(g * a * (1 - q) * 3).toFixed(2)}deg)`;
    e.style.zIndex = 20 - Math.round(a * 4); e.style.opacity = clamp((2.5 - a) * 2.4).toFixed(3); sh[i].style.opacity = Math.min(.62, a * .40).toFixed(3); $('.go', e).tabIndex = a < .5 ? 0 : -1;
  }, i => { mark && mark(i); say(line, D.COLLECTIONS[i].line); });
  mark = dots($('.dots', coll.el), els.length, i => D.COLLECTIONS[i].name, i => deck.go(i));
  els.forEach((e, i) => {
    e.addEventListener('click', () => { if (i !== deck.i) deck.go(i); else openCollection(D.COLLECTIONS[i]); });
    // the front card leans towards the pointer
    if (FINE && MO) {
      e.addEventListener('pointermove', v => { if (i !== deck.i) return; const b = e.getBoundingClientRect(), x = (v.clientX - b.left) / b.width - .5, y = (v.clientY - b.top) / b.height - .5; inn[i].style.transition = 'transform .25s linear'; inn[i].style.transform = `rotateX(${(-y * 8).toFixed(2)}deg) rotateY(${(x * 9).toFixed(2)}deg) translateZ(14px)`; e.style.setProperty('--gx', (x + .5) * 100 + '%'); e.style.setProperty('--gy', (y + .5) * 100 + '%'); });
      e.addEventListener('pointerleave', () => { inn[i].style.transition = `transform 1.1s ${E}`; inn[i].style.transform = ''; });
    }
  });
  coll.tick = dt => deck.tick(dt, MO ? out(UP.matches ? seg(coll.r, .16, .84) : seg(coll.r, .42, 1)) : 1);
}

/* ---------- the plain page: one shape turns into the next, and the last word goes with it */
const idea = by('intro');
{
  const word = $$('.idea .ln:last-child .w').pop(), body = $('.shape .body'), det = $('.shape .det'), N = 180, pts = D.FORMS.map(f => sample(f.d, N, 0, 0)); let i = 0, t = 0, m = 1, from = 0;
  const line = a => 'M' + a.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'Z', rgb = h => [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16));
  word.classList.add('verb'); body.setAttribute('d', D.FORMS[0].d); body.style.fill = D.FORMS[0].c; det.setAttribute('d', D.FORMS[0].k);
  const roll = text => {
    const old = word.firstElementChild, w0 = word.offsetWidth, nw = document.createElement('span'); nw.textContent = text; word.append(nw); const w1 = w0 - old.offsetWidth + nw.offsetWidth, o = { duration: 520, easing: IO, fill: 'forwards' };
    old.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-22%)', opacity: 0, offset: .45 }, { transform: 'translateY(-22%)', opacity: 0 }], o); nw.animate([{ transform: 'translateY(40%)', opacity: 0 }, { transform: 'translateY(30%)', opacity: 0, offset: .35 }, { transform: 'none', opacity: 1 }], o); const a = word.animate([{ width: w0 + 'px' }, { width: w1 + 'px' }], o);
    a.finished.then(() => { old.remove(); a.cancel(); }).catch(() => {});
  };
  idea.tick = dt => {
    if (!MO) return;
    if (m < 1) { m = Math.min(1, m + dt / .62); const k = io(m), A = pts[from], B = pts[i], a = rgb(D.FORMS[from].c), b = rgb(D.FORMS[i].c); body.setAttribute('d', m < 1 ? line(A.map((p, n) => [mix(p[0], B[n][0], k), mix(p[1], B[n][1], k)])) : D.FORMS[i].d); body.style.fill = `rgb(${a.map((v, n) => Math.round(mix(v, b[n], k)))})`; if (m === 1) { det.setAttribute('d', D.FORMS[i].k); det.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260 }); det.style.opacity = 1; } return; }
    if (idea.r < .96 || idea.c > .06) return; t += dt; if (t < 2.3) return; t = 0; from = i; i = (i + 1) % D.FORMS.length; m = 0; det.style.opacity = 0; roll(D.FORMS[i].w);
  };
}

/* ---------- 05 spaces */
const rooms = by('spaces');
{
  const src = ['img/bg-sofa.webp', 'img/r-dining.webp', 'img/r-bed.webp', 'img/r-office.webp'], box = $('.rooms-img'), list = $('.rooms-list'), piece = $('.rooms-n'), line = $('.rooms-l'), th = $('.thumb'), thin = $('.thumb-in'); let i = 0, t = 1, busy = false, next = null, gl = null;
  box.innerHTML = `<img class="on" src="${src[0]}" alt="" loading="lazy" decoding="async">`; list.innerHTML = D.ROOMS.map(r => `<li><button type="button">${r[0]}</button></li>`).join('');
  const bs = $$('button', list);
  const label = first => { bs.forEach((b, k) => b.setAttribute('aria-current', k === i)); say(piece, D.ROOMS[i][1]); say(line, D.ROOMS[i][2]); const n = (i + 1) % 4, e = document.createElement('i'); e.style.backgroundImage = `url(${src[n]})`; if (!first && MO) { e.style.clipPath = 'inset(0 0 0 100%)'; } thin.append(e); if (!first && MO) { e.getBoundingClientRect(); e.style.clipPath = 'inset(0 0 0 0)'; } setTimeout(() => { while (thin.children.length > 1) thin.firstChild.remove(); }, first ? 0 : 1300); th.setAttribute('aria-label', 'Show the ' + D.ROOMS[n][0].toLowerCase()); };
  const show = k => {
    if (k === i && next === null) return; if (busy) { next = k; return; }
    const from = i; i = k; label();
    if (gl && gl.ready && MO) { busy = true; gl.a = from; gl.b = k; gl.t = 0; t = 0; }
    else { const m = document.createElement('img'); m.src = src[k]; m.alt = ''; box.append(m); m.getBoundingClientRect(); m.classList.add('on'); setTimeout(() => { while (box.children.length > 1) box.firstChild.remove(); }, 1200); }
  };
  bs.forEach((b, k) => b.addEventListener('click', () => show(k))); th.addEventListener('click', () => show((i + 1) % 4));
  { let x0 = null, y0 = 0; const el = rooms.pane; el.addEventListener('pointerdown', e => { x0 = e.pointerType === 'mouse' || e.target.closest('button') ? null : e.clientX; y0 = e.clientY; }); el.addEventListener('pointercancel', () => { x0 = null; });
    el.addEventListener('pointerup', e => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(e.clientY - y0) * 1.4) show(mod(i - Math.sign(dx), 4)); }); }
  try { gl = new Rooms($('canvas', rooms.el), src, [0, 0, 0, 0], [.80, .40, .36, .42]); gl.a = gl.b = 0; } catch (e) { gl = null; }
  rooms.show = show; $('.rooms-p .lnk').addEventListener('click', () => { const g = D.ROOMS[i][3]; if (g === 'arc') openArc(); else openCollection(D.COLLECTIONS.find(c => c.id === g)); });
  rooms.near = () => gl && gl.load().catch(() => { gl = null; }); rooms.size = () => gl && gl.size(); rooms.enter = () => label(true);
  rooms.tick = dt => { if (!gl || !gl.ready) return; if (busy) { t = Math.min(1, t + dt / 1.05); gl.t = io(t) * .55 + smooth(t) * .45; gl.dirty = true; if (t >= 1) { busy = false; gl.a = gl.b = i; gl.t = 1; if (next !== null) { const n = next; next = null; show(n); } } } gl.draw(V.mx, V.my); };
}

/* ---------- 06 our work */
const work = by('work'); let flow;
{
  const root = $('.flow'), name = $('.work-name'), glows = $('.glows');
  root.innerHTML = D.STUDIES.map(s => `<article class="shot"><img src="img/${s.img}.webp" alt="${s.alt}" loading="lazy" decoding="async" draggable="false"><i class="sh"></i></article>`).join('');
  glows.innerHTML = D.STUDIES.map(s => `<i style="background:radial-gradient(62% 74% at 50% 48%,${s.tint},transparent 76%)"></i>`).join('');
  const els = $$('.shot', root), sh = els.map(e => $('.sh', e)), gs = $$('i', glows); let mark = null;
  flow = new Ring(root, els, (e, d, q, w) => {
    const a = Math.abs(d), g = Math.sign(d), i = els.indexOf(e), x = (a < 1 ? a * .84 : .84 + (a - 1) * .50) * w * q, m = Math.min(a, 1);
    e.style.transform = `translate3d(${(g * x).toFixed(1)}px,${((1 - q) * V.h * .14).toFixed(1)}px,${(-a * w * .42).toFixed(1)}px) rotateY(${(-g * m * 26 * q).toFixed(2)}deg)`;
    e.style.zIndex = 20 - Math.round(a * 4); e.style.opacity = clamp((2.45 - a) * 2.2).toFixed(3); sh[i].style.opacity = Math.min(.66, a * .44).toFixed(3);
  }, i => { mark && mark(i); say(name, D.STUDIES[i].name); gs.forEach((g, k) => g.classList.toggle('on', k === i)); });
  mark = dots($('.dots', work.el), els.length, i => D.STUDIES[i].name, i => flow.go(i));
  $('.prev', work.el).addEventListener('click', () => flow.step(-1)); $('.next', work.el).addEventListener('click', () => flow.step(1));
  els.forEach((e, i) => e.addEventListener('click', () => { if (i !== flow.i) flow.go(i); else openStudy(i); })); $('.work-t .lnk').addEventListener('click', () => openStudy(flow.i));
  work.tick = dt => flow.tick(dt, MO ? out(UP.matches ? seg(work.r, .16, .84) : seg(work.r, .42, 1)) : 1);
}
addEventListener('keydown', e => { if (document.querySelector('dialog[open]') || /input|textarea/i.test(e.target.tagName)) return; const k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!k) return; const at = s => s.r > .7 && s.c < .3; if (at(coll)) deck.step(k); else if (at(work)) flow.step(k); else if (at(book)) turn(k); });

/* ---------- photographs: fly through, then full screen */
const inter = by('rooms');
{
  const figs = $$('.fly figure', inter.el).map(e => { const c = getComputedStyle(e); return { e, x: +c.getPropertyValue('--x'), y: +c.getPropertyValue('--y'), z: +c.getPropertyValue('--z') }; }), full = $('.full', inter.el), veil = $('.veil', full), sayEl = $('.say', inter.el), roll = $('.roll', inter.el), tt = $$('.roll-t b', roll), pp = $$('.roll-p p', roll), nn = $$('.roll-n b', roll), pr = $('.roll-n i', roll);
  const src = ['img/p-leather.webp', 'img/p-cafe.webp', 'img/p-dining.webp']; let gl = null, flat = null;
  if (MO) try { gl = new Slats($('canvas', inter.el), src, [.42, .62, .5]); } catch (e) { gl = null; flat = src.slice(1).map(s => { const i = new Image(); i.src = s; i.alt = ''; i.style.clipPath = 'inset(50% 0)'; full.insertBefore(i, veil); return i; }); }
  inter.near = () => gl && gl.load().catch(() => {}); inter.size = () => gl && gl.size();
  inter.fn = rel => {
    if (!MO) return; const p = rel / V.h, f = seg(p, -.30, 1.42), W = V.w, Q = V.h, port = UP.matches;
    if (f < 1 || f !== inter.f) {
      inter.f = f;
      sayEl.style.transform = `scale(${(1 + f * .16).toFixed(4)})`; sayEl.style.opacity = (1 - seg(f, .50, .70)).toFixed(3);
      for (const g of figs) {
        const s = 1 / Math.max(.02, 1.06 - Math.pow(f, 1.15) * g.z), x = g.x / 100 * W * (port ? .92 : 1) * s, y = g.y / 100 * Q * s, off = Math.abs(x) > W * .5 + s * W * .12 || Math.abs(y) > Q * .5 + s * W * .12 || s > 7;
        g.e.style.visibility = off ? 'hidden' : 'visible'; if (!off) g.e.style.transform = `translate(-50%,-50%) translate3d(${(x - V.mx * W * .012 * s * g.z).toFixed(1)}px,${(y - V.my * Q * .012 * s * g.z).toFixed(1)}px,0) scale(${(s * .94).toFixed(4)})`;
      }
      const k = mix(port ? .30 : .15, 1, io(seg(f, .20, 1))); full.style.transform = `scale(${k.toFixed(5)})`; full.style.borderRadius = k > .999 ? '' : (18 / k * (1 - seg(k, .8, 1))).toFixed(1) + 'px'; full.style.opacity = seg(f, .20, .32);
    }
    const a = io(seg(p, SHOW[1], SHOW[2])), b = io(seg(p, SHOW[3], SHOW[4])), i = a + b, on = seg(f, .82, 1);
    veil.style.opacity = on; roll.style.opacity = on;
    if (i !== inter.i) { inter.i = i; tt.forEach((e, k) => { e.style.transform = `translateY(${-i * 100}%)`; e.style.opacity = (1 - seg(Math.abs(i - k), .7, .97)).toFixed(3); }); nn.forEach(e => { e.style.transform = `translateY(${-i * 100}%)`; }); pp.forEach((e, k) => { const d = i - k; e.style.opacity = clamp(1 - Math.abs(d) * 2.4); e.style.transform = `translateY(${(-d * 26).toFixed(1)}px)`; e.style.filter = Math.abs(d) > .01 && Math.abs(d) < .5 ? `blur(${(Math.abs(d) * 14).toFixed(1)}px)` : ''; }); }
    pr.style.setProperty('--p', seg(p, 1.2, 3.16).toFixed(3));
    const sl = seg(p, SHOW[1], SHOW[2]) + seg(p, SHOW[3], SHOW[4]);
    if (gl) gl.draw(sl); else if (flat) flat.forEach((m, k) => { m.style.clipPath = `inset(${((1 - io(sl - k)) * 50).toFixed(2)}% 0)`; });
  };
}

/* ---------- the book */
const book = by('book'), NAMES = ['Cover', 'Contents', 'Sit', 'Read', 'Sleep', 'Gather'];
const bookAt = () => clamp((V.y - book.top) / (LEAF * V.h), 0, 5);
function turn(k) { const n = clamp(Math.round(bookAt()) + k, 0, 5); scrollY_(book.top + n * LEAF * V.h, { duration: 1.25 }); }
{
  const cv = $('canvas', book.el), num = $('.book-n'), [pv, nx] = $$('.book-nav button'), leaves = $('.leaves'), still = $('.book-still'); const head = [$('.hl', book.el), $('.aside', book.el)]; let gl = null, peek = 0, over = 0, cur = -1, flat = 0;
  const pages = Array.from({ length: 12 }, (_, i) => `book/${i}.webp`);
  const flatShow = n => { still.hidden = false; still.innerHTML = (n ? [n * 2 - 1, n * 2] : [0]).map(i => `<img src="${pages[i]}" alt="Page ${i}">`).join(''); num.textContent = NAMES[n]; pv.disabled = !n; nx.disabled = n === 5; };
  if (MO) try { gl = new Book(cv, pages); } catch (e) { gl = null; }
  if (!gl) { cv.hidden = true; flatShow(0); }
  pv.addEventListener('click', () => { if (gl) turn(-1); else flatShow(flat = Math.max(0, flat - 1)); }); nx.addEventListener('click', () => { if (gl) turn(1); else flatShow(flat = Math.min(5, flat + 1)); });
  book.near = () => gl && gl.load().then(() => book.size()).catch(() => {}); book.size = () => { if (!gl) return; const t = head[0], n = $('.book-nav'); const air = PHONE.matches ? 0 : V.h * .026; gl.box = [t.offsetTop + t.offsetHeight + 10 + air, parseFloat(getComputedStyle(H).fontSize) * 4.2 + 8, n.offsetTop - 14 - air]; gl.dirty = true; gl.size(); };
  let x0 = null, y0 = 0, s0 = 0, mv = false;
  // on a phone the camera stays close: it follows the leaf to the left page, waits there a moment, then moves across to the right one
  let eye = 0, eyeA = 0, eyeT = 0, was = 0, way = 1, turned = -1e9, look = 0, e0 = 0;
  const watch = raw => {
    const now = performance.now(), dt = Math.min(.05, (now - eyeT) / 1000); eyeT = now; if (Math.abs(raw - was) > .0004) { way = raw > was ? 1 : -1; } was = raw; if (!PHONE.matches) return null;
    const n = Math.min(4, Math.floor(raw)), t = raw - n, moving = Math.abs(raw - Math.round(raw)) > .05; if (moving) { turned = now; look = 0; }
    const goal = moving ? mix(n ? .5 : 0, -.5, smooth(seg(t, .18, .88))) : raw < .5 ? 0 : look || (way > 0 && now - turned < 1100 ? -.5 : .5), k = 1 - Math.exp(-dt * (moving ? 11 : 5.4));
    eyeA += (goal - eyeA) * k; eye += (eyeA - eye) * k; return eye;
  };
  cv.addEventListener('pointerdown', e => { if (e.button) return; x0 = e.clientX; y0 = e.clientY; s0 = V.y; mv = false; e0 = PHONE.matches && Math.abs(bookAt() - Math.round(bookAt())) < .05 && bookAt() > .5 ? eye : 0; });
  cv.addEventListener('pointermove', e => { over = e.clientX > V.w * .56 ? 1 : e.clientX < V.w * .44 ? -1 : 0; if (x0 === null) return; const dx = e.clientX - x0; if (!mv && Math.abs(dx) > 8) { if (Math.abs(dx) < Math.abs(e.clientY - y0)) { x0 = null; return; } mv = true; cv.setPointerCapture(e.pointerId); } if (mv && e0 * dx > 0) return; if (mv) { halt(); const y = clamp(s0 - dx / (V.w * .5) * LEAF * V.h, book.top, book.top + 5 * LEAF * V.h); lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y); } });
  const up = e => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; if (mv && e0 * dx > 0) { if (Math.abs(dx) > 30) look = dx > 0 ? -.5 : .5; return; } if (mv) { const n = clamp(Math.round(bookAt() - Math.sign(dx) * .28), 0, 5); scrollY_(book.top + n * LEAF * V.h, { duration: .9 }); } else turn(e.clientX > V.w / 2 ? 1 : -1); };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', () => { x0 = null; }); cv.addEventListener('pointerleave', () => { over = 0; });
  book.fn = (rel, r, c) => {
    leaves.style.transform = `translate3d(${(-V.mx * 16).toFixed(1)}px,${(-rel * .05 - V.my * 10).toFixed(1)}px,0) rotate(${(Math.sin(performance.now() / 2600) * .7).toFixed(3)}deg)`;
    if (!gl) return; const raw = bookAt(), n = Math.min(4, Math.floor(raw)), q = n + smooth(seg(raw - n, .08, .92)), rest = Math.abs(raw - Math.round(raw)) < .06, hd = 1 - seg(q, .04, .42); if (hd !== book.hd) { book.hd = hd; head.forEach(e => { e.style.translate = `0 ${((hd - 1) * 26).toFixed(1)}px`; e.style.opacity = hd === 1 ? '' : hd.toFixed(3); }); }
    peek += ((over > 0 && rest && raw < 4.9 && FINE ? .045 : 0) - peek) * .09; const k = Math.round(raw);
    if (k !== cur) { cur = k; num.textContent = NAMES[k]; pv.disabled = k === 0; nx.disabled = k === 5; }
    const lean = FINE || V.tilt ? 1 : 0; gl.draw(Math.min(5, q + (peek > .001 ? peek : 0)), V.mx * lean, V.my * lean, out(seg(r, .3, 1)), watch(raw));
  };
}

/* ---------- about: one voice after another */
{
  const about = by('about'), q = $('.kind blockquote'), who = $('.kind figcaption span'), box = $('.kind'); let i = 0, t = 0, still = false;
  const show = k => { i = k; t = 0; say(q, '“' + D.WORDS[k][0] + '”'); say(who, D.WORDS[k][1]); }; if (!MO) show(0); else about.enter = () => show(0);
  box.addEventListener('pointerenter', () => { still = true; }); box.addEventListener('pointerleave', () => { still = false; });
  about.tick = dt => { if (!MO || still || about.r < .96 || about.c > .06) return; t += dt; if (t > 7) show((i + 1) % D.WORDS.length); };
}

/* ---------- the footer: the lamp comes on when you arrive, and answers a click */
{ const foot = by('home'), on = v => foot.el.classList.toggle('lamp-on', v); const rise = () => { foot.pane.classList.add('up'); setTimeout(() => on(true), MO ? 900 : 0); };
  foot.enter = () => { if (!PHONE.matches || !MO) { rise(); return; } const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { o.disconnect(); rise(); } }, { threshold: .30 }); o.observe($('.foot-arch')); setTimeout(() => { if (foot.el.getBoundingClientRect().bottom <= innerHeight + 4) rise(); }, 1500); }; foot.pane.addEventListener('click', e => { if (e.target.closest('.foot-bg')) on(); }); if (!MO) on(true); }

/* ---------- header, links, pointer */
const top_ = $('[data-top]');
const links = $$('.nav a').map(a => [a, a.getAttribute('href').slice(1)]);
function header() {
  const y = V.y, first = scenes[1].top, on = y > first - .62 * V.h, pre = MO ? (hero.t || 0) < .955 && y < first : y < V.h * .6; if (pre !== V.pre) { V.pre = pre; top_.classList.toggle('pre', pre); } if (on !== V.nav) { V.nav = on; top_.classList.toggle('nav-on', on); }
  const off = PHONE.matches && y > scenes[scenes.length - 1].top + 36; if (off !== V.off) { V.off = off; top_.classList.toggle('hide', off); }
  let s = null, here = null; for (const x of scenes) { if (x.top <= y + 44) s = x; if (x.top <= y + V.h * .5) here = x; } const dark = !!(s && s.light); if (dark !== V.dark) { V.dark = dark; top_.classList.toggle('dark', dark); }
  if (here !== V.here) { V.here = here; links.forEach(([a, id]) => { if (here && here.id === id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); }
}
// ---- the glide: wheel, touchpad and keys all move the page in the same even way. Once a page change has begun it runs on
//      at that one speed until the next page is in place: it never slows down half way and never speeds up by itself
const PACE = 1.25; // screens per second: .7 is slow, 1.25 medium, 2 fast
const glide = { on: false, pos: 0, v: 0, raw: 0, goal: 0, dir: 1, gap: null, back: 0, quiet: 0, t: 0, d: 0, tail: false }, halt = () => { glide.on = false; };
function steerBy({ deltaY, event }) {
  const key = event.type === 'keydown'; if (!key && event.type !== 'wheel') return true; // fingers scroll by themselves
  if (event.ctrlKey || lenis.isStopped || event.composedPath().some(n => n.hasAttribute && n.hasAttribute('data-lenis-prevent'))) return true;
  event.preventDefault(); if (key && /^(Home|End)$/.test(event.key)) { goTo(event.key === 'End' ? scenes[scenes.length - 1] : null); return false; }
  if (key) glide.t = 0; steer(key && /^Arrow/.test(event.key) ? Math.sign(deltaY) * 125 : deltaY); return false;
}
function steer(dy) {
  const G = glide, d = Math.sign(dy), now = performance.now(), size = Math.abs(dy); if (!d || jumping || V.open) return;
  // a new push: after a pause, harder than the step before, or the even clicks of a mouse wheel. Anything else is the last swipe fading out
  const fresh = now - G.t > 140 || size > G.d * 1.25 + 3 || (size >= 50 && Math.abs(size - G.d) < 1); G.t = now; G.d = size; G.quiet = 0; rest.done = true; rest.auto = 0;
  if (!G.on) Object.assign(G, { on: true, pos: V.y, raw: V.y, goal: V.y, v: clamp(V.vel || 0, -1, 1), dir: d, gap: null, back: 0 });
  if (G.gap) {
    if (d !== G.dir) { G.back += Math.abs(dy); if (G.back > 24) { G.back = 0; G.dir = d; G.raw = G.goal = d > 0 ? G.gap.b : G.gap.a; } return; } // turned round on the way
    G.back = 0; if (Math.abs(G.goal - G.pos) > .03 * V.h) return; G.gap = null; // already coming, or as good as there
  }
  if (G.tail) { if (!fresh && d === G.dir) return; G.tail = false; } // one swipe, one page
  if (d !== G.dir) { G.dir = d; G.raw = G.pos; } G.raw = clamp(G.raw + dy, 0, lenis.limit); G.goal = aim(G.raw, d > 0);
}
// where a turn of the wheel leads: a change between two pages is always made whole, everything else goes as far as you scroll
function aim(raw, down) {
  const G = glide, near = V.gaps.filter(x => down ? x.b > G.pos + 1 && raw > x.r : x.a < G.pos - 1 && raw < x.b).sort((p, q) => down ? p.a - q.a : q.b - p.b)[0];
  if (near) { if (down ? raw - near.r < near.t : near.b - raw < 40) return down ? Math.min(raw, near.a) : near.b; G.gap = near; G.tail = true; return G.raw = down ? near.b : near.a; }
  const n = (raw - book.top) / (LEAF * V.h); return n > 0 && n < 5 ? book.top + (down ? Math.ceil(n - .15) : Math.floor(n + .15)) * LEAF * V.h : raw;
}
function drive(dt) {
  const G = glide; if (!G.on) return; if (lenis.isStopped) { halt(); Object.assign(rest, { done: false, still: 0, dir: G.dir }); return; }
  G.quiet += dt; if (G.quiet > .2 && !G.gap) G.raw = G.goal;
  const n = Math.ceil(dt / .005), s = dt / n;
  for (let i = 0; i < n; i++) {
    const e = (G.goal - G.pos) / V.h, m = Math.abs(e), cap = PACE + .5 * Math.max(0, m - 1.6), want = Math.sign(e) * Math.min(cap, Math.max(m * 3.5, Math.min(.018, m * 20)));
    let a = (want - G.v) * 15; if (Math.abs(want) > Math.abs(G.v) || want * G.v < 0) a = clamp(a, -2.8 * PACE, 2.8 * PACE); G.v += a * s; G.pos += G.v * s * V.h; // a soft start, one speed, a soft end
  }
  if (Math.abs(G.goal - G.pos) < .4 && Math.abs(G.v) * V.h < 16) { G.pos = G.goal; G.v = 0; if (G.quiet > .25) { G.on = false; G.gap = null; } } // stays awake a moment, so many small touchpad steps add up
  lenis.scrollTo(G.pos, { immediate: true, force: true });
}
const glideTo = (y, gap = null) => { Object.assign(rest, { done: true, auto: 0 }); Object.assign(glide, { on: true, pos: V.y, v: 0, raw: y, goal: y, gap: gap || { a: Math.min(y, V.y), b: Math.max(y, V.y) }, dir: Math.sign(y - V.y) || 1, back: 0, quiet: 0 }); };

// ---- resting: every page waits for you. If a finger (or the scroll bar) stops between two pages, the one you were heading for glides into place
const rest = { by: '', still: 0, done: true, held: false, dir: 1, y: 0, auto: 0 };
addEventListener('touchstart', () => { rest.held = true; halt(); }, { passive: true }); for (const n of ['touchend', 'touchcancel']) addEventListener(n, () => Object.assign(rest, { by: 'touch', held: false, done: false, still: 0 }), { passive: true });
function land(dt) {
  if (!lenis) return; const moved = V.y - rest.y; rest.y = V.y; V.vel = moved / V.h / Math.max(dt, .001); if (glide.on) { rest.still = 0; return; }
  const finger = rest.by === 'touch'; rest.still = Math.abs(moved) < (finger ? 1.1 : .4) ? rest.still + dt : 0; if (Math.abs(moved) > .4) { rest.dir = Math.sign(moved); if (lenis.isScrolling === 'native') rest.done = false; }
  if (rest.done || rest.held || jumping || V.open || lenis.isStopped || performance.now() < rest.auto || rest.still < (finger ? .07 : .3)) return; rest.done = true;
  const down = rest.dir > 0, g = V.gaps.find(x => V.y > x.a + 1 && V.y < x.b - 1); let to = null;
  if (g) to = (down ? V.y - g.a > 60 : g.b - V.y < 60) ? g.b : g.a; // a short push is enough to go on, or back
  else { const n = (V.y - book.top) / (LEAF * V.h); if (n > .02 && n < 4.98) to = book.top + (down ? Math.ceil(n - .2) : Math.floor(n + .2)) * LEAF * V.h; }
  if (to !== null && Math.abs(to - V.y) > 1) glideTo(to, g);
}
function scrollY_(y, o = {}) { halt(); rest.done = true; rest.auto = performance.now() + (o.immediate ? 0 : (o.duration || 1.4) * 1000 + 60); if (lenis) lenis.scrollTo(y, { duration: o.duration || 1.4, easing: o.ease || (t => 1 - Math.pow(1 - t, 3.2)), force: true, immediate: !!o.immediate }); else scrollTo(0, y); }
const jump = document.createElement('div'); jump.className = 'jump'; jump.innerHTML = '<i></i><i></i>'; document.body.append(jump);
let jumping = false;
async function goTo(s, more = 0) {
  const y = s ? s.top + more * V.h : 0; if (!MO) { scrollTo(0, y); return; }
  if (Math.abs(y - V.y) < V.h * 2.2) { if (Math.abs(y - V.y) > 1) glideTo(y); return; }
  if (jumping) return; jumping = true; const [a, b] = jump.children, o = { duration: 620, easing: IO, fill: 'forwards' }; jump.style.visibility = 'visible';
  await Promise.all([a.animate([{ transform: 'translateY(101%)' }, { transform: 'none' }], o).finished, b.animate([{ transform: 'translateY(-101%)' }, { transform: 'none' }], o).finished]);
  scrollY_(y, { immediate: true }); await wait(90); o.duration = 900;
  await Promise.all([a.animate([{ transform: 'none' }, { transform: 'translateY(-101%)' }], o).finished, b.animate([{ transform: 'none' }, { transform: 'translateY(101%)' }], o).finished]); jump.style.visibility = ''; jumping = false;
}
// ---- the menu on phones
const menu = $('.menu'), shut = () => { if (!menu.open || menu.classList.contains('out')) return Promise.resolve(); menu.classList.remove('in'); menu.classList.add('out'); return wait(MO ? 420 : 0).then(() => { menu.close(); menu.classList.remove('out'); lenis && lenis.start(); }); };
$('.burger').addEventListener('click', () => { lenis && lenis.stop(); menu.showModal(); menu.getBoundingClientRect(); menu.classList.add('in'); });
menu.addEventListener('cancel', e => { e.preventDefault(); shut(); }); menu.addEventListener('click', e => { if (e.target.closest('[data-close]')) { e.stopPropagation(); shut(); } });
document.addEventListener('click', async e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; const t = a.getAttribute('href').slice(1), s = t === 'top' ? null : by(t); if (t !== 'top' && !s) return; e.preventDefault(); if (menu.open) await shut(); goTo(s); });
let keyed = false; addEventListener('keydown', e => { keyed = e.key === 'Tab'; }, true); addEventListener('pointerdown', () => { keyed = false; }, true);
$('#main').addEventListener('focusin', e => { if (!keyed || !MO) return; const s = scenes.find(x => x.el.contains(e.target)); if (s && (s.r < .98 || s.c > .02)) scrollY_(s.top, { immediate: true }); });
addEventListener('pointermove', e => { V.tx = e.clientX / V.w * 2 - 1; V.ty = e.clientY / V.h * 2 - 1; }, { passive: true });
if (FINE && MO) {
  $$('.pill,.rnd').forEach(b => { b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.translate = `${((e.clientX - r.left - r.width / 2) * .16).toFixed(1)}px ${((e.clientY - r.top - r.height / 2) * .26).toFixed(1)}px`; b.style.transition = 'translate .2s linear,background .5s,color .5s'; }); b.addEventListener('pointerleave', () => { b.style.transition = `translate .9s ${E},background .5s,color .5s`; b.style.translate = ''; }); });
  const cur = $('.cur'), lab = $('span', cur), tabBox = $('.tab'); let cx = -200, cy = -200, px = cx, py = cy, on = false;
  const which = t => { if (!t || !t.closest || t.closest('button,a,.top')) return ''; if (t.parentElement === tabBox) return tab && tab.over >= 0 ? 'Open' : ''; const c = t.closest('.card,.shot,.book canvas'); if (!c) return ''; if (c.matches('canvas')) return 'Turn'; return c.classList.contains('on') ? 'Open' : 'Drag'; };
  let tgt = null; const label = () => { const w = which(tgt); if (w) { if (!on) { cx = px; cy = py; } lab.textContent = w; } if (!!w !== on) { on = !!w; cur.classList.toggle('on', on); } };
  addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; tgt = e.target; label(); }, { passive: true });
  document.addEventListener('pointerleave', () => { tgt = null; on = false; cur.classList.remove('on'); });
  V.cur = dt => { if (tgt && tgt.parentElement === tabBox) label(); if (!on && Math.abs(px - cx) < 1) return; const k = 1 - Math.exp(-dt * 14); cx += (px - cx) * k; cy += (py - cy) * k; cur.style.transform = `translate3d(${cx.toFixed(1)}px,${cy.toFixed(1)}px,0)`; };
}

/* ---------- side panel */
const drawer = $('.drawer'), dbox = $('.drawer-c');
const P = {
  inquire: () => `<h2 id="dr-t">Tell us about your room</h2><p class="dl">A few lines are enough. What it is for, who uses it, and what is not working today.</p>
    <form novalidate data-inq><fieldset><legend class="vh">What are you looking for?</legend><div class="chips">${['A sofa', 'A chair', 'A table', 'Lighting', 'A whole room'].map((t, i) => `<label><input type="checkbox" name="w" value="${t}"${i ? '' : ' checked'}><span>${t}</span></label>`).join('')}</div></fieldset>
    <div class="fld"><label for="i-n">Your name</label><input id="i-n" name="name" autocomplete="name" aria-describedby="e-n"><em id="e-n"></em></div><div class="fld"><label for="i-e">Email address</label><input id="i-e" name="email" type="email" autocomplete="email" aria-describedby="e-e"><em id="e-e"></em></div><div class="fld"><label for="i-m">About the room</label><textarea id="i-m" name="m" rows="2"></textarea></div>
    <button class="pill lg" type="submit"><span>Send inquiry</span>${icon('arr')}</button></form>`,
  faqs: () => `<h2 id="dr-t">Questions, answered</h2><p class="dl">The five we hear most.</p>` + acc(D.FAQS), care: () => `<h2 id="dr-t">Looking after it</h2><p class="dl">Good furniture asks for very little. Here is the little it asks for.</p>` + acc(D.CARE),
  credits: () => `<h2 id="dr-t">Credits</h2><p class="dl">Stillwood is a concept brand made for a portfolio. The projects, products and quotes are samples. The wide backgrounds were made for this site. The other photographs are free-licence pictures, colour graded to match, with thanks to:</p><ul class="who-list">${D.CREDITS.map(c => `<li><span>${c[0]}</span><small>${c[1]}</small></li>`).join('')}</ul>`
};
const acc = a => a.map(([q, t], i) => `<div class="acc"><button type="button" aria-expanded="${!i}">${q}<i></i></button><div><p>${t}</p></div></div>`).join('');
let back = null;
function openDrawer(k, pick) {
  if (page.open) closePage(true); back = document.activeElement; dbox.innerHTML = P[k](); $('.drawer-in').scrollTop = 0; lenis && lenis.stop(); drawer.classList.remove('out'); drawer.showModal(); drawer.getBoundingClientRect(); drawer.classList.add('in');
  if (pick) $$('.chips input', dbox).forEach(i => { i.checked = i.value === pick; });
  $$('.acc button', dbox).forEach(b => b.addEventListener('click', () => { const on = b.getAttribute('aria-expanded') === 'true'; $$('.acc button', dbox).forEach(x => x.setAttribute('aria-expanded', false)); b.setAttribute('aria-expanded', !on); }));
  const f = $('[data-inq]', dbox); if (f) f.addEventListener('submit', e => {
    e.preventDefault(); const n = f.name_ || f.elements.name, m = f.elements.email, bad = [[n, n.value.trim() ? '' : 'Please add your name.'], [m, /^\S+@\S+\.\S{2,}$/.test(m.value.trim()) ? '' : 'Please add an email address like name@example.com.']];
    bad.forEach(([i, t]) => { i.setAttribute('aria-invalid', !!t); $('#' + i.getAttribute('aria-describedby')).textContent = t; }); const b = bad.find(x => x[1]); if (b) { b[0].focus(); return; }
    const h = document.createElement('div'); h.innerHTML = `<h2 id="dr-t" tabindex="-1" style="outline:0"></h2><p class="dl">This is a concept site, so nothing was sent or saved. On a live site, your note would now be with the studio, and you would hear back within two working days.</p><button class="pill" type="button" data-close><span>Back to the site</span></button>`; $('h2', h).textContent = 'Thank you, ' + n.value.trim().split(' ')[0] + '.'; dbox.replaceChildren(h); $('h2', h).focus();
  });
}
function closeDrawer() { if (!drawer.open || drawer.classList.contains('out')) return; drawer.classList.remove('in'); drawer.classList.add('out'); setTimeout(() => { drawer.close(); drawer.classList.remove('out'); lenis && !page.open && lenis.start(); back && back.focus && back.focus({ preventScroll: true }); }, MO ? 480 : 0); }

/* ---------- full pages: two halves meet, the picture flies across */
const page = $('.page'), pin_ = $('.page-in'); let origin = null, closing = false;
const inset = (o, R) => { const r = o.getBoundingClientRect(), s = Math.max(r.width / R.width, r.height / R.height), w = r.width / s, h = r.height / s; return { transform: `translate(${(r.left + r.width / 2 - R.left - R.width / 2).toFixed(1)}px,${(r.top + r.height / 2 - R.top - R.height / 2).toFixed(1)}px) scale(${s.toFixed(4)})`, clipPath: `inset(${((R.height - h) / 2).toFixed(1)}px ${((R.width - w) / 2).toFixed(1)}px round ${(22 / s).toFixed(1)}px)` }; };
async function openPage(html, tint, from) {
  if (page.open) return; back = document.activeElement; origin = from || null; closing = false; page.style.setProperty('--pg', tint); pin_.innerHTML = html; lenis && lenis.stop(); page.classList.remove('ready'); page.showModal(); pin_.scrollTop = 0;
  const [a, b] = $$('.page-half', page), items = $$('[data-p]', pin_), photo = $('.pg-photo', pin_);
  if (!MO) { a.style.transform = b.style.transform = 'none'; page.classList.add('ready'); return; }
  const o = { duration: 1050, easing: IO, fill: 'forwards' }; a.animate([{ transform: 'translateY(101%)' }, { transform: 'none' }], o); b.animate([{ transform: 'translateY(-101%)' }, { transform: 'none' }], o);
  if (photo) { const R = photo.getBoundingClientRect(); if (from) { from.style.visibility = 'hidden'; photo.animate([inset(from, R), { transform: 'none', clipPath: 'inset(0px 0px round 0px)' }], { duration: 1250, easing: IO }); } else photo.animate([{ clipPath: 'inset(50% 0)' }, { clipPath: 'inset(0% 0)' }], { duration: 1100, delay: 350, easing: IO, fill: 'backwards' }); }
  items.forEach((e, i) => e.animate([{ opacity: 0, transform: 'translateY(34px)', filter: 'blur(8px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 1150, delay: 800 + Math.min(i, 9) * 85, easing: E, fill: 'backwards' }));
  $$('.piece path,.arc-d path.ln_', pin_).forEach((p, i) => { p.setAttribute('pathLength', 1); p.animate([{ strokeDasharray: '1 1.1', strokeDashoffset: 1.02 }, { strokeDasharray: '1 1.1', strokeDashoffset: 0 }], { duration: 1900, delay: 950 + i * 130, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'backwards' }); });
  await wait(900); page.classList.add('ready');
}
async function closePage(quick) {
  if (!page.open || closing) return; closing = true; page.classList.remove('ready'); const [a, b] = $$('.page-half', page), end = () => { if (origin) origin.style.visibility = ''; $$('.page-half', page).forEach(h => { h.getAnimations().forEach(x => x.cancel()); h.style.transform = ''; }); pin_.innerHTML = ''; pin_.getAnimations().forEach(x => x.cancel()); page.close(); closing = false; lenis && !drawer.open && lenis.start(); if (!quick && back && back.focus) back.focus({ preventScroll: true }); };
  if (!MO || quick === true) { end(); return; }
  const photo = $('.pg-photo', pin_), o = { duration: 900, easing: IO, fill: 'forwards' }, seen = origin && pin_.scrollTop < 40 && V.w > V.h;
  $$('.pg-text,.pg-wide', pin_).forEach(e => e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }));
  if (photo) { if (seen) photo.animate([{ transform: 'none', clipPath: 'inset(0px 0px round 0px)' }, inset(origin, photo.getBoundingClientRect())], { duration: 950, easing: IO, fill: 'forwards' }); else photo.animate([{ clipPath: 'inset(0% 0)' }, { clipPath: 'inset(50% 0)' }], { duration: 700, easing: IO, fill: 'forwards' }); }
  a.animate([{ transform: 'none' }, { transform: 'translateY(-101%)' }], o); b.animate([{ transform: 'none' }, { transform: 'translateY(101%)' }], o); await wait(seen ? 960 : 900); end();
}
function openStudy(i) {
  const s = D.STUDIES[i], n = D.STUDIES[(i + 1) % D.STUDIES.length], el = $$('.shot')[i];
  openPage(`<div class="pg-study"><div class="pg-photo"><img src="img/${s.img}.webp" alt="${s.alt}"></div><div class="pg-text"><p class="eyebrow" data-p>Concept study, ${s.kind.toLowerCase()}</p><h2 id="pg-t" data-p>${s.name}</h2><p class="big-l" data-p>${s.line}</p><p data-p>${s.a}</p><dl data-p>${s.facts.map(f => `<div><dt>${f[0]}</dt><dd>${f[1]}</dd></div>`).join('')}</dl><figure data-p><img src="img/${s.x}.webp" alt="${s.xalt}" loading="lazy"></figure><p>${s.b}</p><div class="pg-next"><button class="lnk" type="button" data-next="${(i + 1) % D.STUDIES.length}"><span>Next: ${n.name}</span>${icon('arr')}</button><button class="pill" type="button" data-open="inquire" data-pick="A whole room"><span>Inquire</span>${icon('arr')}</button></div></div></div>`, mixHex(s.tint, '#150d08', .72), el && el.getBoundingClientRect().width ? el : null);
}
const mixHex = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(mix(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), t)).toString(16).padStart(2, '0')).join('');
const PICK = { sofas: 'A sofa', chairs: 'A chair', stools: 'A chair', tables: 'A table', light: 'Lighting' };
function openCollection(c) {
  openPage(`<div class="pg-wide"><div class="pg-top"><h2 id="pg-t" data-p>${c.name}</h2><p data-p>${c.line}</p></div><div class="pieces">${c.pieces.map(p => `<button class="piece" type="button" data-p ${p[1].startsWith('Arc, three') ? 'data-arc' : `data-open="inquire" data-pick="${PICK[c.id]}"`}><svg viewBox="0 0 240 132" aria-hidden="true"><path d="${D.DRAW[p[0]]}"/></svg><div><h3>${p[1]}</h3><span><em>${p[3]}</em><em>${p[2]}</em></span></div></button>`).join('')}</div></div>`, '#4a2412');
}
function openArc() {
  const F = D.FABRICS;
  openPage(`<div class="pg-wide" style="--fab:${F[0][1]};--fab2:${F[0][2]}"><div class="pg-arc"><div class="arc-d" data-p><svg viewBox="0 0 268 146" role="img" aria-label="Front drawing of the Arc Sofa, 242 centimetres wide and 72 centimetres high"><g transform="translate(4 -14)"><path class="plinth" d="M46 113H194V121H46Z"/><path class="fill" d="M32 114C19 114 14 105 14 87 14 61 27 44 56 44H184C213 44 226 61 226 87 226 105 221 114 208 114Z"/><path class="pil" d="M74 74 67.500 53.500C66.500 50 68.500 48 72 48.500L92 50.500C95.500 51 97 53 96 56L92 74Z"/><path class="pil p2" d="M92 74 89.500 60.500 106 54.500C109 53.500 111.500 55 112 57.500L116 74Z"/><path class="ln_ deep" d="M32 114C19 114 14 105 14 87 14 61 27 44 56 44H184C213 44 226 61 226 87 226 105 221 114 208 114Z"/><path class="ln_ deep" d="M43 114V93C43 80 51 74 64 74H176C189 74 197 80 197 93V114M43 94H197M120 74V114"/><path class="ln_ dimn" d="M14 136H226M14 132V140M226 132V140M240 44V121M236 44H244M236 121H244"/><text x="120" y="149" text-anchor="middle">242 cm</text><text x="248" y="85">72</text></g></svg></div>
    <div><h2 id="pg-t" data-p>The Arc Sofa</h2><p data-p style="margin:1.4rem 0 1.8rem;max-width:26em;font-size:1.1rem">One continuous curve, from arm to back to arm. The seat is deep enough to sit sideways, with a book, for the length of an afternoon.</p><div data-p><span style="color:var(--mute)">Cover</span><div class="fabs">${F.map((f, i) => `<button type="button" style="--c:${f[1]}" aria-pressed="${!i}" aria-label="${f[0]}"></button>`).join('')}</div><p class="fab-n" aria-live="polite">${F[0][0]}</p></div><dl data-p style="margin-top:1.4rem"><div><dt>Frame</dt><dd>Kiln-dried ash, oak plinth</dd></div><div><dt>Seat</dt><dd>Springs, foam and feather</dd></div><div><dt>Size</dt><dd>242 × 98 × 72 cm</dd></div></dl><button class="pill lg" type="button" data-p data-open="inquire" data-pick="A sofa"><span>Inquire</span>${icon('arr')}</button></div></div><div class="pg-two"><figure><img src="img/bg-curve.webp" alt="The curved back of the sofa in cream bouclé" loading="lazy"></figure><figure><img src="img/bg-forms.webp" alt="Rounded bouclé forms in low light" loading="lazy"></figure></div></div>`, '#33190d');
  const w = $('.pg-wide', pin_), bs = $$('.fabs button', w); bs.forEach((b, i) => b.addEventListener('click', () => { bs.forEach((x, k) => x.setAttribute('aria-pressed', k === i)); w.style.setProperty('--fab', F[i][1]); w.style.setProperty('--fab2', F[i][2]); say($('.fab-n', w), F[i][0]); }));
}
function openStory() {
  openPage(`<div class="pg-wide"><div class="pg-top"><h2 id="pg-t" data-p>It began with<br>one bad chair.</h2><p data-p>It looked wonderful and nobody ever sat in it. We have been making the opposite ever since.</p></div><div class="pg-story"><figure class="a1" data-p><img src="img/s-bench.webp" alt="Clamp, saw and a wooden toolbox on a carpenter’s bench"></figure><div class="t1" data-p><h3>Drawn first, and drawn again</h3><p>Every piece starts as a pencil line in a notebook. We draw it from the front, the side and the point of view of someone falling asleep in it.</p></div><div class="t2"><h3>Cut slowly</h3><p>Then it becomes a rough chair in cheap wood. We sit in that one for a month. Usually we change the arms.</p></div><figure class="a2"><img src="img/s-router.webp" alt="Hands guiding a router along a wooden edge" loading="lazy"></figure><figure class="a3"><img src="img/s-brush.webp" alt="Oiling a wooden board with a brush" loading="lazy"></figure><div class="t3"><h3>Finished by hand</h3><p>Oil goes on with a brush, along the grain, three times. It takes four days to dry, and nobody has found a way to hurry it.</p></div><div class="t2"><h3>Made to be mended</h3><p>Joints are cut to a fifth of a millimetre and can be opened again. Loosen, mend, tighten, and carry on.</p><button class="pill" type="button" data-open="inquire" style="margin-top:1.8rem"><span>Inquire</span>${icon('arr')}</button></div><figure class="a2"><img src="img/bg-wood.webp" alt="Curved oak joint seen close up" loading="lazy"></figure><figure class="a5"><img src="img/bg-vase.webp" alt="Clay vase on a stone plinth with branch shadows" loading="lazy"></figure></div></div>`, '#2b1a10');
}
document.addEventListener('click', e => {
  const o = e.target.closest('[data-open]'); if (o) { const k = o.dataset.open; if (k === 'arc') openArc(); else if (k === 'story') openStory(); else openDrawer(k, o.dataset.pick); return; }
  if (e.target.closest('[data-arc]')) { closePage(true); openArc(); return; } const n = e.target.closest('[data-next]'); if (n) { const i = +n.dataset.next; flow.go(i); closePage().then(() => { setTimeout(() => openStudy(i), 420); }); return; }
  if (e.target.closest('[data-close]')) { e.target.closest('dialog') === page ? closePage() : closeDrawer(); }
  const s = e.target.closest('[data-soc]'); if (s) toast(`Stillwood is a concept brand, so there is no ${s.dataset.soc} page yet.`);
});
drawer.addEventListener('click', e => { if (e.target === drawer) closeDrawer(); }); drawer.addEventListener('cancel', e => { e.preventDefault(); closeDrawer(); }); page.addEventListener('cancel', e => { e.preventDefault(); closePage(); });
let tm; function toast(t) { const b = $('.toast'); b.textContent = t; b.classList.add('on'); clearTimeout(tm); tm = setTimeout(() => b.classList.remove('on'), 4200); }

/* ---------- the phone itself as a pointer (where the browser allows it) */
if (!FINE && MO && window.DeviceOrientationEvent && !DeviceOrientationEvent.requestPermission) {
  let g0 = null, b0 = 0; addEventListener('deviceorientation', e => {
    if (e.gamma === null || e.beta === null) return; const a = (screen.orientation && screen.orientation.angle) || 0, g = a === 90 ? e.beta : a === 270 ? -e.beta : e.gamma, b = a === 90 ? -e.gamma : a === 270 ? e.gamma : e.beta;
    if (g0 === null) { g0 = g; b0 = b; } g0 += (g - g0) * .012; b0 += (b - b0) * .012; V.tilt = { x: clamp((g - g0) / 15, -1, 1), y: clamp((b - b0) / 15, -1, 1) };
  }, { passive: true });
}

/* ---------- run */
let last = 0;
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000 || .016); if (lenis) { lenis.raf(now); drive(Math.min(.12, (now - last) / 1000 || .016)); } V.y = lenis ? lenis.scroll : scrollY;
  if (!FINE) { const a = now / 1000; V.tx = V.tilt ? V.tilt.x : .55 * Math.sin(a * .43); V.ty = V.tilt ? V.tilt.y : .45 * Math.sin(a * .31 + 1); }
  if (MO) { const k = 1 - Math.exp(-dt * 3.4); V.mx += (V.tx - V.mx) * k; V.my += (V.ty - V.my) * k; }
  if (!FINE && !SHARP.lock && !V.open && now - last < 120) { V.pace = (V.pace || 16) * .96 + (now - last) * .04; V.slow = V.pace > 25 ? (V.slow || 0) + dt : 0; if (V.slow > 1.4 && SHARP.max > 1) { SHARP.max = Math.max(1, SHARP.max - .35); V.slow = 0; V.pace = 16; scenes.forEach(x => x.size && x.size()); } }
  for (const s of scenes) { if (MO) step(s); if (s.near && V.y > s.top - 2.6 * V.h) { const n = s.near; s.near = null; n(); } if (s.tick && (!MO || s.live)) s.tick(dt); }
  last = now; land(dt); header(); V.cur && V.cur(dt); requestAnimationFrame(frame);
}
function resize() { halt(); const s = MO && scenes.filter(x => x.top <= V.y + 2).pop(), k = s && s.ht ? (V.y - s.top) / s.ht : 0; measure(); deck.size(); flow.size(); scenes.forEach(x => x.size && x.size()); if (s && V.y > 4) { const y = s.top + k * s.ht; if (Math.abs(y - V.y) > 1) { if (lenis) { lenis.resize(); lenis.scrollTo(y, { immediate: true, force: true }); } else scrollTo(0, y); V.y = y; } } }
measure(); deck.size(); flow.size(); let rw = innerWidth, rh = innerHeight; addEventListener('resize', () => { if (matchMedia('(pointer:coarse)').matches && innerWidth === rw && Math.abs(innerHeight - rh) < 130) return; rw = innerWidth; rh = innerHeight; resize(); });
document.fonts.ready.then(() => { measure(); deck.size(); flow.size(); }); addEventListener('load', () => { measure(); });
if (!MO) scenes.forEach(s => { s.pane.classList.add('in'); s.enter && s.enter(); s.r = 1; s.c = 0; });
window.__ok = true; window.__sw = { V, scenes, deck, flow, lenis, tab, hero, SHARP, halt, glide };
requestAnimationFrame(frame); opening();
// quietly fetch what comes next, so nothing pops in late
addEventListener('load', () => setTimeout(async () => { for (const i of $$('main img[loading=lazy]')) { try { i.loading = 'eager'; await i.decode(); } catch (e) {} } }, 5200));
