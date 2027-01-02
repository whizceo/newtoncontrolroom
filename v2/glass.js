/* Newton glass: one WebGL layer paints the skyline and bends it through every panel and card ("Clear": sharp, no frost).
   Panels sit on one shared cylinder, so the two shells read as a single curved screen. Buttons use DOM lenses with springs. */
(() => {
const root = document.documentElement, mq = matchMedia('(max-width:900px)'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const cv = document.getElementById('glass'), MAXC = 32;
const gl = cv.getContext('webgl2', {antialias: false, alpha: false, powerPreference: 'high-performance'});
let dirty = 2, U = {}, tex = null, iw = 1, ih = 1, shown = 0, t0 = 0, px = 0, py = 0, tx = 0, ty = 0, rip = [0, 0, 9], ripT = -1e9;
const kick = n => { dirty = Math.max(dirty, n || 2); if (!raf) raf = requestAnimationFrame(frame) };
let raf = 0;

const FS = `#version 300 es
precision highp float;
uniform sampler2D img; uniform vec2 res, isz, par; uniform float dpr, mob, reveal, night; uniform vec2 focus;
uniform vec4 pr[2]; uniform vec4 pa[2]; uniform vec4 pb[2]; // rect x,y,w,h · anchorX,theta,radius,dim · ox,oy,P,bow
uniform vec4 cr[${MAXC}]; uniform vec4 cm[${MAXC}]; uniform int cn; uniform vec4 clip; uniform vec3 rip;
out vec4 o;
float box(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
vec3 back(vec2 p, float lod){
  float s = max(res.x / isz.x, res.y / isz.y) * 1.035; vec2 d = isz * s;
  vec2 uv = (p - res * focus + par) / d + focus;
  return texture(img, clamp(uv, .001, .999), lod).rgb; }
vec2 toLocal(vec2 p, int i){ // screen -> the panel's own flat space
  float a = pa[i].x, th = pa[i].y, ox = pb[i].x, oy = pb[i].y, P = pb[i].z;
  float d = (P * (a - p.x)) / ((p.x - ox) * sin(th) - P * cos(th));
  float s = P / (P + d * sin(th));
  return vec2(a + d, oy + (p.y - oy) / s); }
float shell(vec2 p, int i){ vec2 l = toLocal(p, i); vec4 r = pr[i]; float q = (p.x - res.x * .5) / (res.x * .5); q *= q;
  return box(l - r.xy - r.zw * .5, r.zw * .5 + vec2(0., pb[i].w * q), pa[i].z); }
float bevel(float d, float w){ float t = clamp(1. + d / w, 0., 1.); return 1. - sqrt(max(0., 1. - t * t)); }
void main(){
  vec2 p = vec2(gl_FragCoord.x, res.y * dpr - gl_FragCoord.y) / dpr, q = p; float lod = 0., dim = 1., rim = 0., glow = 0., tint = 0., warm = 0.; vec2 dsp = vec2(0.);
  float rd = distance(p, rip.xy), w = rip.z * 900.; float wave = sin((rd - w) * .045) * exp(-pow((rd - w) / 70., 2.)) * exp(-rip.z * 3.2);
  float sh = 0.;
  for (int i = 0; i < 2; i++){
    if (pr[i].z < 1.) continue;
    float d = shell(p, i);
    sh = max(sh, exp(-max(shell(p - vec2(0., 22.), i), 0.) / 34.) * .42 * step(0., d));
    if (d < 1.2){
      vec2 e = vec2(1., 0.); vec2 n = normalize(vec2(shell(p + e.xy, i) - shell(p - e.xy, i), shell(p + e.yx, i) - shell(p - e.yx, i)) + 1e-5);
      float b = bevel(d, 46.); dsp -= n * b * 92.; dsp += normalize(p - rip.xy + 1e-4) * wave * 16.;
      float L = abs(dot(n, normalize(vec2(-.55, -.84))));
      rim += smoothstep(1.2, 0., d) * smoothstep(-2.1, -.5, d) * (.34 + .95 * pow(L, 3.)) ;
      rim += smoothstep(-15., -3., d) * smoothstep(0., -3., d) * pow(L, 5.) * .16;
      glow += b * b * .10; dim *= mix(1., pa[i].w, smoothstep(0.6, -.6, d)); tint = 1.;
      if (i == 1 || mob > .5){
        vec2 l = toLocal(p, i); float cm_ = mob > .5 ? 1. : smoothstep(clip.x, clip.x + 20., l.y) * smoothstep(clip.y, clip.y - 20., l.y);
        for (int k = 0; k < cn; k++){ vec4 c = cr[k]; vec2 hb = c.zw * .5, lp = l - c.xy - hb; if (abs(lp.x) > hb.x + 1. || abs(lp.y) > hb.y + 30.) continue;
          float cd = box(lp, hb, cm[k].x);
          if (cd < 1.){ vec2 cn_ = normalize(vec2(box(lp + e.xy, hb, cm[k].x) - box(lp - e.xy, hb, cm[k].x), box(lp + e.yx, hb, cm[k].x) - box(lp - e.yx, hb, cm[k].x)) + 1e-5);
            float cb = bevel(cd, 26.); dsp -= cn_ * cb * 58. * cm_; dim *= mix(1., cm[k].y, cm_ * smoothstep(1., -1., cd)); lod = max(lod, cm[k].z * cm_); glow += cb * cb * .09 * cm_; warm = max(warm, cm[k].w * cm_ * (.75 + .4 * lp.y / hb.y));
            dsp -= (lp / max(hb, vec2(1.))) * 5. * cm_; } } }
    } }
  dsp *= reveal; dim = mix(1., dim, reveal);
  vec3 c; float ca = .055; c.r = back(q + dsp * (1. + ca), lod).r; c.g = back(q + dsp, lod).g; c.b = back(q + dsp * (1. - ca), lod).b;
  float lum = dot(c, vec3(.3, .59, .11));
  if (tint > 0.){ c = mix(c, c * c * (3. - 2. * c), .25); c = c / (1. + max(0., lum - .28) * 1.5 * reveal); } // highlights roll off so white text always reads
  c *= dim; c += glow * vec3(.75, .88, 1.) * reveal; c = mix(c, c * .7 + vec3(.34, .085, .02), warm * reveal);
  c += rim * vec3(.96, .98, 1.) * reveal * .8;
  c *= 1. - sh * reveal; if (tint < .5) { float v = length((p / res - .5) * vec2(1.05, 1.)); c *= 1. - .34 * smoothstep(.35, .85, v); }
  o = vec4(c * night, 1.); }`;
const VS = `#version 300 es
void main(){ vec2 v = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(v * 2. - 1., 0., 1.); }`;

function build() {
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error('glass', gl.getShaderInfoLog(x)); return x };
  const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); gl.useProgram(p); gl.bindVertexArray(gl.createVertexArray());
  U = new Proxy({}, {get: (o, k) => o[k] ?? (o[k] = gl.getUniformLocation(p, k))});
}
function photo() {
  const im = new Image(); im.onload = () => { tex && gl.deleteTexture(tex); tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    iw = im.naturalWidth; ih = im.naturalHeight; root.classList.add('gl'); kick(3) };
  im.src = mq.matches ? 'img/phone.webp' : 'img/desk.webp';
}

/* ---- geometry: panels in flat space, cards relative to the content panel ---- */
const TH = {side: 11, main: -4}, PERS = 1700; let P = null, cards = [], view, main, side, app, headH = 0;
root.style.setProperty('--ths', TH.side + 'deg'); root.style.setProperty('--thm', TH.main + 'deg'); root.style.setProperty('--pers', PERS + 'px');
function off(el, stop) { let x = 0, y = 0, e = el; while (e && e !== stop) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent } return [x, y] }
function measure() {
  app = app || document.querySelector('.app'); side = side || document.querySelector('.side'); main = main || document.getElementById('main'); view = view || document.getElementById('view');
  const W = innerWidth, H = innerHeight, ox = W / 2, oy = H / 2;
  if (mq.matches) P = {r: [[0, 0, 0, 0], [-90, -90, W + 180, H + 180]], a: [[0, 0, 0, 1], [0, 0, 1, .62]], b: [[0, 0, 1, 0], [ox, oy, 1e6, 0]]};
  else { const s = [side.offsetLeft, side.offsetTop, side.offsetWidth, side.offsetHeight], m = [main.offsetLeft, main.offsetTop, main.offsetWidth, main.offsetHeight], rad = Math.PI / 180;
    P = {r: [s, m], a: [[s[0] + s[2], TH.side * rad, 40, .74], [m[0], TH.main * rad, 44, .74]], b: [[ox, oy, PERS, 15], [ox, oy, PERS, 15]]} }
  const mob = mq.matches, sel = '#view .glass, #view [data-glass]'; headH = mob ? 0 : view.offsetTop; cards = [];
  const mx = mob ? 0 : main.offsetLeft, my = mob ? 0 : main.offsetTop;
  for (const e of document.querySelectorAll(sel)) { const w = e.offsetWidth, h = e.offsetHeight; if (w < 30 || h < 20) continue; const [x, y] = off(e, mob ? null : main); const k = e.classList;
    cards.push([x + mx, y + my, w, h, parseFloat(getComputedStyle(e).borderTopLeftRadius) || 20, k.contains('accent') ? .95 : .7, k.contains('wait') ? 1 : .6, k.contains('accent') ? .85 : 0]) }
  kick(2);
}
function frame(now) {
  raf = 0; if (!tex || document.hidden) return; if (!P) measure();
  px += (tx - px) * .07; py += (ty - py) * .07; if (Math.abs(tx - px) + Math.abs(ty - py) > .05) dirty = Math.max(dirty, 2);
  const gate = document.body.classList.contains('locked'), goal = gate ? 0 : 1; if (Math.abs(goal - shown) > .002) { shown += (goal - shown) * (calm ? 1 : .055); dirty = Math.max(dirty, 2) } else shown = goal;
  const rt = (now - ripT) / 1000; if (rt < 1.4) dirty = Math.max(dirty, 2);
  const W = innerWidth, H = innerHeight, d = Math.min(devicePixelRatio || 1, W > 1900 ? 1.5 : 2), cw = Math.round(W * d), ch = Math.round(H * d);
  if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; gl.viewport(0, 0, cw, ch) }
  gl.uniform2f(U.res, W, H); gl.uniform2f(U.isz, iw, ih); gl.uniform1f(U.dpr, d); gl.uniform2f(U.par, px, py); gl.uniform1f(U.mob, mq.matches ? 1 : 0); gl.uniform1f(U.reveal, shown); gl.uniform1f(U.night, 1);
  gl.uniform2f(U.focus, .5, mq.matches ? .5 : .62); gl.uniform4fv(U.pr, P.r.flat()); gl.uniform4fv(U.pa, P.a.flat()); gl.uniform4fv(U.pb, P.b.flat());
  const sy = mq.matches ? scrollY : view.scrollTop, vis = cards.filter(c => c[1] - sy < H + 40 && c[1] + c[3] - sy > -40).slice(0, MAXC), A = new Float32Array(MAXC * 4), B = new Float32Array(MAXC * 4);
  vis.forEach((c, i) => { A.set([c[0], c[1] - sy, c[2], c[3]], i * 4); B.set(c.slice(4), i * 4) });
  gl.uniform4fv(U.cr, A); gl.uniform4fv(U.cm, B); gl.uniform1i(U.cn, vis.length);
  const top = P.r[1][1] + headH; gl.uniform4f(U.clip, top - 4, P.r[1][1] + P.r[1][3], 0, 0); gl.uniform3f(U.rip, rip[0], rip[1], Math.max(0, rt));
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  if (--dirty > 0) raf = requestAnimationFrame(frame);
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
addEventListener('pointerdown', e => { const b = e.target.closest && e.target.closest(PRESS); if (!b) return; jelly(b, e); rip = [e.clientX, e.clientY, 0]; ripT = performance.now(); kick(3) }, {passive: true});
addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; tx = (e.clientX / innerWidth - .5) * 14; ty = (e.clientY / innerHeight - .5) * 9; kick(1) }, {passive: true});

function init() {
  measure(); dress();
  view.addEventListener('scroll', () => kick(2), {passive: true}); addEventListener('scroll', () => kick(2), {passive: true});
  addEventListener('resize', () => { again(); setTimeout(() => { document.querySelectorAll('.beaded').forEach(b => b._b && b._b.go(true)); navBead && navBead.go(true) }, 200) });
  addEventListener('hashchange', () => setTimeout(() => navBead && navBead.go(), 0)); document.addEventListener('visibilitychange', () => kick(3)); mq.addEventListener('change', () => { photo(); again() });
  new MutationObserver(m => { if (m.some(x => !(x.target.classList && x.target.classList.contains('bead')))) again() }).observe(view, {childList: true, subtree: true});
  new MutationObserver(again).observe(document.getElementById('nav'), {childList: true});
  new MutationObserver(() => kick(3)).observe(document.body, {attributes: true, attributeFilter: ['class']});
  new ResizeObserver(again).observe(view); if (document.fonts) document.fonts.ready.then(again);
}
window.GLASS = {kick, measure, lens, refresh: again};
if (gl) { build(); photo() } else root.classList.add('nogl'); init();
})();
