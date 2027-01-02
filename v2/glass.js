/* Newton glass ("Clear": sharp, no frost, flat).
   Two layers share one shader: #glass stays fixed (photo + the two panels); #sheets lives INSIDE the scrolling page and
   holds the glass of every card, so a card's glass and its outline are moved by the same scroll and cannot come apart. */
(() => {
const root = document.documentElement, mq = matchMedia('(max-width:900px)'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const cv = document.getElementById('glass'), sv = document.createElement('canvas'); sv.id = 'sheets'; sv.setAttribute('aria-hidden', 'true');
let dirty = 2, full = true, iw = 1, ih = 1, shown = 0, px = 0, py = 0, tx = 0, ty = 0, rip = [0, 0, 9], ripT = -1e9, raf = 0;
const kick = (n, scrollOnly) => { dirty = Math.max(dirty, n || 2); if (!scrollOnly) full = true; if (!raf) raf = requestAnimationFrame(frame) };

const FS = `#version 300 es
precision highp float;
uniform sampler2D img; uniform vec2 res, isz, par, org, cvs; uniform float dpr, mob, reveal, sheet; uniform vec3 rip;
uniform vec4 pr[2], pa[2]; // panels: rect x,y,w,h · radius, dim
uniform vec4 cr, cm;       // card: rect in screen px · radius, dim, warm
out vec4 o;
float box(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
vec2 nrm(vec2 p, vec2 b, float r){ vec2 e = vec2(1., 0.); return normalize(vec2(box(p + e.xy, b, r) - box(p - e.xy, b, r), box(p + e.yx, b, r) - box(p - e.yx, b, r)) + 1e-5); }
vec3 back(vec2 p){
  float s = max(res.x / isz.x, res.y / isz.y) * 1.035; vec2 d = isz * s;
  return texture(img, clamp((p - res * .5 + par) / d + .5, .001, .999), -.6).rgb; }
float bevel(float d, float w){ float t = clamp(1. + d / w, 0., 1.); return 1. - sqrt(max(0., 1. - t * t)); }
void main(){
  vec2 p = vec2(gl_FragCoord.x, cvs.y - gl_FragCoord.y) / dpr + org; float dim = 1., rim = 0., glow = 0., tint = 0., warm = 0., sh = 0., al = 1.; vec2 dsp = vec2(0.);
  float rd = distance(p, rip.xy), w = rip.z * 900.; float wave = sin((rd - w) * .045) * exp(-pow((rd - w) / 70., 2.)) * exp(-rip.z * 3.2);
  for (int i = 0; i < 2; i++){
    if (pr[i].z < 1.) continue;
    vec2 hb = pr[i].zw * .5, lp = p - pr[i].xy - hb; float d = box(lp, hb, pa[i].x);
    sh = max(sh, exp(-max(box(lp - vec2(0., 22.), hb, pa[i].x), 0.) / 34.) * .42 * step(0., d));
    if (d < 1.2){
      vec2 n = nrm(lp, hb, pa[i].x); float b = bevel(d, 40.), L = abs(dot(n, normalize(vec2(-.55, -.84))));
      dsp -= n * b * 92.; dsp += normalize(p - rip.xy + 1e-4) * wave * 16.; tint = 1.;
      rim += smoothstep(1.2, 0., d) * smoothstep(-2.1, -.5, d) * (.34 + .95 * pow(L, 3.)) + smoothstep(-15., -3., d) * smoothstep(0., -3., d) * pow(L, 5.) * .16;
      glow += b * b * .10; dim *= mix(1., pa[i].y, smoothstep(.6, -.6, d)); } }
  if (sheet > .5){
    vec2 hb = cr.zw * .5, lp = p - cr.xy - hb; float d = box(lp, hb, cm.x); if (d > .6) discard;
    float b = bevel(d, 30.); dsp -= nrm(lp, hb, cm.x) * b * 76.; dsp -= lp / max(hb, vec2(1.)) * 7.;
    al = smoothstep(.6, -.6, d); dim *= cm.y; glow += b * b * .10; warm = cm.z * (.75 + .4 * lp.y / hb.y); rim = 0.; }
  dsp *= reveal; dim = mix(1., dim, reveal);
  vec3 c; float ca = .05; c.r = back(p + dsp * (1. + ca)).r; c.g = back(p + dsp).g; c.b = back(p + dsp * (1. - ca)).b;
  float lum = dot(c, vec3(.3, .59, .11));
  if (tint > 0.) c /= 1. + max(0., lum - .26) * mix(1.7, 1.75, mob) * reveal; // only the highlights roll off, so white text reads and the photo stays sharp
  if (tint > 0.) c = max(vec3(0.), mix(vec3(dot(c, vec3(.3, .59, .11))), c, mix(1.2, 1.7, mob * reveal)));
  c *= dim; c += glow * vec3(.86, .93, 1.) * reveal; c = mix(c, c * .7 + vec3(.34, .085, .02), warm * reveal);
  c += rim * reveal * .8; c *= 1. - sh * reveal;
  if (tint < .5){ float v = length((p / res - .5) * vec2(1.05, 1.)); c *= 1. - .3 * smoothstep(.35, .85, v); }
  al *= sheet > .5 ? reveal : 1.; o = vec4(c * al, al); }`;
const VS = `#version 300 es
uniform vec4 quad; // clip-space x0,y0,x1,y1
void main(){ vec2 v = vec2(gl_VertexID & 1, gl_VertexID >> 1); gl_Position = vec4(mix(quad.xy, quad.zw, v), 0., 1.); }`;

function layer(c, alpha) {
  const gl = c.getContext('webgl2', {antialias: false, alpha, premultipliedAlpha: true, powerPreference: 'high-performance'}); if (!gl) return null;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error('glass', gl.getShaderInfoLog(x)); return x };
  const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); gl.useProgram(p); gl.bindVertexArray(gl.createVertexArray());
  if (alpha) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA) }
  return {c, gl, tex: null, U: new Proxy({}, {get: (o, k) => o[k] ?? (o[k] = gl.getUniformLocation(p, k))})};
}
const A = layer(cv, false), B = A && layer(sv, true);
function photo() {
  const im = new Image(); im.onload = () => { for (const {gl} of [A, B].map(l => (l.tex && l.gl.deleteTexture(l.tex), l.tex = l.gl.createTexture(), l))) {
    const t = gl === A.gl ? A.tex : B.tex; gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v) }
    iw = im.naturalWidth; ih = im.naturalHeight; root.classList.add('gl'); kick(3) };
  im.src = mq.matches ? 'img/phone.webp?v=3' : 'img/desk.webp?v=3';
}

/* ---- geometry: two flat panels; cards in the page's own scroll coordinates ---- */
const OVER = 420, DIM = {desk: .66, phone: .62, card: .48}, seen = new WeakSet(); let P = null, cards = [], view, main, side, anchor = 0, bottom = 0, ro;
function off(el, stop) { let x = 0, y = 0, e = el; while (e && e !== stop) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent } return [x, y] }
function measure() {
  side = side || document.querySelector('.side'); main = main || document.getElementById('main'); view = view || document.getElementById('view');
  if (B && sv.parentNode !== view) view.prepend(sv);
  const W = cv.clientWidth || innerWidth, H = cv.clientHeight || innerHeight, r = e => [e.offsetLeft, e.offsetTop, e.offsetWidth, e.offsetHeight];
  P = mq.matches ? {r: [[0, 0, 0, 0], [-90, -90, W + 180, H + 180]], a: [[0, 1, 0, 0], [1, DIM.phone, 0, 0]]} : {r: [r(side), r(main)], a: [[40, DIM.desk, 0, 0], [44, DIM.desk, 0, 0]]};
  cards = []; bottom = 0;
  for (const e of view.querySelectorAll('.glass,[data-glass]')) { if (ro && !seen.has(e)) { seen.add(e); ro.observe(e) }
    const w = e.offsetWidth, h = e.offsetHeight; if (w < 30 || h < 20 || e.closest('.kb')) continue; const [x, y] = off(e, view), hot = e.classList.contains('accent');
    cards.push([x, y, w, h, parseFloat(getComputedStyle(e).borderTopLeftRadius) || 20, hot ? .95 : DIM.card, hot ? .85 : 0, 0]); bottom = Math.max(bottom, y + h) }
  kick(2);
}
function common(l, W, H, d, rt) { const {gl, U} = l; gl.viewport(0, 0, l.c.width, l.c.height);
  gl.uniform2f(U.res, W, H); gl.uniform2f(U.isz, iw, ih); gl.uniform1f(U.dpr, d); gl.uniform2f(U.cvs, l.c.width, l.c.height); gl.uniform2f(U.par, px, py); gl.uniform1f(U.mob, mq.matches ? 1 : 0); gl.uniform1f(U.reveal, shown);
  gl.uniform4fv(U.pr, P.r.flat()); gl.uniform4fv(U.pa, P.a.flat()); gl.uniform3f(U.rip, rip[0], rip[1], Math.max(0, rt)) }
function size(c, w, h) { if (c.width !== w || c.height !== h) { c.width = w; c.height = h; return true } }
function frame(now) {
  raf = 0; if (!A || !A.tex || document.hidden) return; if (!P) measure();
  px += (tx - px) * .07; py += (ty - py) * .07; if (Math.abs(tx - px) + Math.abs(ty - py) > .05) { dirty = Math.max(dirty, 2); full = true }
  const goal = document.body.classList.contains('locked') ? 0 : 1; if (Math.abs(goal - shown) > .002) { shown += (goal - shown) * (calm ? 1 : .055); dirty = Math.max(dirty, 2); full = true } else shown = goal;
  const rt = (now - ripT) / 1000; if (rt < 1.4) { dirty = Math.max(dirty, 2); full = true }
  const W = cv.clientWidth, H = cv.clientHeight, d = Math.min(devicePixelRatio || 1, W > 1900 ? 1.5 : 2);
  if (size(cv, Math.round(W * d), Math.round(H * d)) || full) { common(A, W, H, d, rt); A.gl.uniform4f(A.U.quad, -1, -1, 1, 1); A.gl.drawArrays(A.gl.TRIANGLE_STRIP, 0, 4) }
  sheets(W, H, d, rt); if (--dirty > 0) raf = requestAnimationFrame(frame); else full = false;
}
function sheets(W, H, d, rt) {
  const mob = mq.matches, box = view.getBoundingClientRect(), st = mob ? -box.top : view.scrollTop, seenH = mob ? H : view.clientHeight, w = view.clientWidth, h = Math.ceil(Math.min(seenH + OVER * 2, bottom + 2));
  if (!cards.length || h < 20) { sv.style.display = 'none'; return } sv.style.display = '';
  const max = Math.max(0, bottom + 2 - h); if (st < anchor + 90 || st + seenH > anchor + h - 90 || anchor > max) anchor = Math.round(Math.max(0, Math.min(max, st - OVER)));
  if (size(sv, Math.round(w * d), Math.round(h * d)) || sv._w !== w) { sv._w = w; sv.style.width = w + 'px'; sv.style.height = h + 'px' } if (sv._a !== anchor) { sv._a = anchor; sv.style.top = anchor + 'px' }
  const {gl, U} = B, ox = box.left, oy = box.top - (mob ? 0 : st); common(B, W, H, d, rt); gl.uniform1f(U.sheet, 1); gl.uniform2f(U.org, ox, oy + anchor); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  for (const c of cards) { const y = c[1] - anchor; if (y > h || y + c[3] < 0) continue; const X = v => (v / w) * 2 - 1, Y = v => 1 - (v / h) * 2;
    gl.uniform4f(U.cr, c[0] + ox, c[1] + oy, c[2], c[3]); gl.uniform4f(U.cm, c[4], c[5], c[6], 0); gl.uniform4f(U.quad, X(c[0] - 1), Y(y + c[3] + 1), X(c[0] + c[2] + 1), Y(y - 1)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4) }
}

/* ---- DOM lens: real refraction of whatever is behind (Chromium); a bright clear bead elsewhere ---- */
const REF = CSS.supports('backdrop-filter', 'url(#a)') && /Chrom/.test(navigator.userAgent), svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), made = {};
svg.setAttribute('style', 'position:absolute;width:0;height:0'); svg.setAttribute('color-interpolation-filters', 'sRGB'); document.body.append(svg);
function lens(w, h, r, k = 26) {
  w = Math.round(w / 4) * 4; h = Math.round(h / 2) * 2; if (!REF || w < 12 || h < 12) return ''; const id = `l${w}_${h}_${k}`; if (made[id]) return `url(#${id})`;
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), I = g.createImageData(w, h); r = Math.min(r, w / 2, h / 2); const bw = Math.min(h * .42, 22);
  const sd = (x, y) => { const a = Math.abs(x - w / 2) - w / 2 + r, b = Math.abs(y - h / 2) - h / 2 + r; return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - r };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const d = sd(x + .5, y + .5), t = Math.max(0, Math.min(1, 1 + d / bw)), b = 1 - Math.sqrt(1 - t * t); let nx = sd(x + 1.5, y + .5) - sd(x - .5, y + .5), ny = sd(x + .5, y + 1.5) - sd(x + .5, y - .5); const l = Math.hypot(nx, ny) || 1, i = (y * w + x) * 4;
    I.data[i] = 127.5 - nx / l * b * 127; I.data[i + 1] = 127.5 - ny / l * b * 127; I.data[i + 2] = 128; I.data[i + 3] = 255 }
  g.putImageData(I, 0, 0);
  const ch = (s, m, n) => `<feDisplacementMap in="SourceGraphic" in2="m" scale="${s}" xChannelSelector="R" yChannelSelector="G" result="d${n}"/><feColorMatrix in="d${n}" values="${m}" result="c${n}"/>`;
  svg.insertAdjacentHTML('beforeend', `<filter id="${id}" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feImage href="${c.toDataURL()}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="m"/>${ch(k * 1.15, '1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0', 1)}${ch(k, '0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0', 2)}${ch(k * .85, '0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0', 3)}<feBlend in="c1" in2="c2" mode="screen" result="x"/><feBlend in="x" in2="c3" mode="screen"/></filter>`);
  made[id] = 1; return `url(#${id})`;
}

/* ---- the travelling bead: a spring that stretches like a drop while it moves ---- */
const last = {};
class Bead {
  constructor(box, key, pick) { this.box = box; this.key = key; this.pick = pick; this.el = document.createElement('i'); this.el.className = 'bead'; this.el.setAttribute('aria-hidden', 'true'); box.append(this.el); box.classList.add('beaded');
    const p = last[key]; this.s = p ? {...p} : null; this.v = {x: 0, y: 0, w: 0, h: 0}; this.raf = 0; this.go(!p) }
  to() { const a = this.pick(this.box); return a && a.offsetWidth ? {x: a.offsetLeft, y: a.offsetTop, w: a.offsetWidth, h: a.offsetHeight} : null }
  go(now) { const t = this.to(); if (!t) { this.el.style.opacity = 0; return } this.t = t; this.el.style.opacity = 1; if (!this.s || now || calm) { this.s = {...t}; this.v = {x: 0, y: 0, w: 0, h: 0}; this.paint(); return }
    this.el.classList.add('live'); this.pt = performance.now(); if (!this.raf) this.raf = requestAnimationFrame(n => this.step(n)) }
  step(n) { this.raf = 0; let dt = Math.min(.032, (n - this.pt) / 1000) || .016; this.pt = n; let e = 0;
    for (let i = 0; i < 4; i++) for (const k of ['x', 'y', 'w', 'h']) { const a = (this.t[k] - this.s[k]) * 260 - this.v[k] * 21; this.v[k] += a * dt / 4; this.s[k] += this.v[k] * dt / 4 }
    for (const k of ['x', 'y', 'w', 'h']) e += Math.abs(this.t[k] - this.s[k]) + Math.abs(this.v[k]) * .02;
    if (e < .3) { this.s = {...this.t}; this.v = {x: 0, y: 0, w: 0, h: 0}; this.el.classList.remove('live') } else if (this.box.isConnected) this.raf = requestAnimationFrame(x => this.step(x)); this.paint() }
  paint() { const {x, y, w, h} = this.s, sx = Math.min(.34, Math.abs(this.v.x) / 2600), sy = Math.min(.5, Math.abs(this.v.y) / 1900); last[this.key] = {...this.s};
    Object.assign(this.el.style, {width: this.t.w + 'px', height: this.t.h + 'px', transform: `translate(${x + (w - this.t.w) / 2}px,${y + (h - this.t.h) / 2}px) scale(${(w / this.t.w) * (1 + sx - sy * .22)},${(h / this.t.h) * (1 + sy - sx * .35)})`});
    const f = lens(this.t.w, this.t.h, 99, this.t.w / this.t.h < 1.7 ? 7 : 30); if (f && f !== this.f) { this.f = f; this.el.style.backdropFilter = f } }
}
let navBead = null; const on = b => b.querySelector(':scope > .on');
function dress() {
  const nav = document.getElementById('nav'); if (nav && nav.children.length && !nav.querySelector('.bead')) navBead = new Bead(nav, 'nav', on);
  document.querySelectorAll('#view .seg').forEach((s, i) => { if (!s.querySelector(':scope > .bead') && on(s)) s._b = new Bead(s, location.hash + i, on) });
}
let mt = 0; const again = () => { clearTimeout(mt); mt = setTimeout(() => { dress(); measure() }, 30) };

/* press: glass squashes under the finger and rings back */
const PRESS = 'button,.btn,.nav a,a.pill,.card,[data-t].tag,summary';
function jelly(el, e) { if (calm) return; const r = el.getBoundingClientRect(), dx = ((e.clientX - r.left) / r.width - .5) * 2, dy = ((e.clientY - r.top) / r.height - .5) * 2, k = Math.min(1, 90 / Math.max(r.width, r.height));
  el.animate([{scale: '1 1', translate: '0 0'}, {scale: `${1 + .10 * k} ${1 - .13 * k}`, translate: `${dx * 3}px ${dy * 2}px`, offset: .16}, {scale: `${1 - .06 * k} ${1 + .09 * k}`, translate: `${-dx * 1.5}px 0`, offset: .38}, {scale: `${1 + .03 * k} ${1 - .04 * k}`, offset: .6}, {scale: `${1 - .012 * k} ${1 + .016 * k}`, offset: .8}, {scale: '1 1', translate: '0 0'}], {duration: 720, easing: 'ease-out'}) }
addEventListener('pointerdown', e => { const b = e.target.closest && e.target.closest(PRESS); if (!b) return; b.classList.contains('glass') || jelly(b, e); rip = [e.clientX, e.clientY, 0]; ripT = performance.now(); kick(3) }, {passive: true});
addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; tx = (e.clientX / innerWidth - .5) * 14; ty = (e.clientY / innerHeight - .5) * 9; kick(1) }, {passive: true});

function init() {
  ro = new ResizeObserver(() => again()); measure(); dress();
  view.addEventListener('scroll', () => kick(2, true), {passive: true}); addEventListener('scroll', () => kick(2, true), {passive: true});
  addEventListener('resize', () => { again(); setTimeout(() => { document.querySelectorAll('.beaded').forEach(b => b._b && b._b.go(true)); navBead && navBead.go(true) }, 200) });
  addEventListener('hashchange', () => setTimeout(() => navBead && navBead.go(), 0)); document.addEventListener('visibilitychange', () => kick(3)); mq.addEventListener('change', () => { photo(); again() });
  new MutationObserver(m => { if (m.some(x => !(x.target.classList && x.target.classList.contains('bead')))) again() }).observe(view, {childList: true, subtree: true});
  new MutationObserver(again).observe(document.getElementById('nav'), {childList: true});
  new MutationObserver(() => kick(3)).observe(document.body, {attributes: true, attributeFilter: ['class']});
  ro.observe(view); if (document.fonts) document.fonts.ready.then(again);
}
window.GLASS = {kick, measure, lens, refresh: again};
if (B) photo(); else root.classList.add('nogl'); init();
})();
