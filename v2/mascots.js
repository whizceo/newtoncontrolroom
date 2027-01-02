/* The Newton crew: round head, round body, long legs. One colour and one signature piece each. Needs window.THREE. */
window.CREW = (() => {
const LOOK = {
  flash: {c: 0xf0441f, d: 0x20242a, hat: 'cap'},        // answers every reply: runner's cap
  reva:  {c: 0xf3a0ae, d: 0x9c3f58, hat: 'beret'},      // writes the briefs: beret
  nadia: {c: 0x36a7a0, d: 0x0f4d4f, hat: 'glasses'},    // reads everything: round glasses, bun
  cora:  {c: 0xf6c353, d: 0x8c5a0c, hat: 'fedora'},     // runs the floor: fedora
  scout: {c: 0x7d9b57, d: 0x38491f, hat: 'explorer'},   // finds owners: explorer hat
  echo:  {c: 0x9a8be0, d: 0x453a8c, hat: 'phones'},     // follows up: headphones
  argo:  {c: 0x3f7fd0, d: 0x143a74, hat: 'captain'},    // steers the deal: captain's hat
  noah:  {c: 0xece5da, d: 0x3b4650, hat: 'beanie'},     // our own: beanie
};
const css = id => '#' + (LOOK[id] || LOOK.flash).c.toString(16).padStart(6, '0');

function mascot(T, L) {
  const g = new T.Group(), skin = new T.MeshPhysicalMaterial({color: L.c, roughness: .62, sheen: .55, sheenRoughness: .4, sheenColor: new T.Color(L.c).lerp(new T.Color(0xffffff), .55), clearcoat: .12, clearcoatRoughness: .6}),
    ink = new T.MeshPhysicalMaterial({color: 0x07080a, roughness: .12, clearcoat: 1, clearcoatRoughness: .04}), felt = new T.MeshPhysicalMaterial({color: L.d, roughness: .8, sheen: 1, sheenRoughness: .5, sheenColor: new T.Color(L.d).lerp(new T.Color(0xffffff), .35)}),
    cream = new T.MeshPhysicalMaterial({color: 0xf7f1e6, roughness: .55, clearcoat: .3}), gold = new T.MeshStandardMaterial({color: 0xf0b95a, metalness: 1, roughness: .24});
  const add = (geo, m, x = 0, y = 0, z = 0, p = g) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o };
  const lathe = (pts, n = 64) => new T.LatheGeometry(new T.SplineCurve(pts.map(p => new T.Vector2(p[0], p[1]))).getPoints(48).map(v => new T.Vector2(Math.max(0, v.x), v.y)), n);
  const legs = {};
  for (const s of [-1, 1]) { const h = new T.Group(); h.position.set(s * .2, 1.16, 0); g.add(h); legs[s < 0 ? 'l' : 'r'] = h;
    add(lathe([[0, .05], [.125, .02], [.115, -.25], [.098, -.62], [.1, -.92], [.132, -1.06], [.168, -1.125], [.15, -1.155], [0, -1.16]], 40), skin, 0, 0, 0, h).scale.z = 1.06 }
  const torso = new T.Group(); torso.position.y = 1.5; g.add(torso); const body = add(new T.SphereGeometry(.56, 72, 56), skin, 0, 0, 0, torso); body.scale.set(1, .96, .96);
  const head = new T.Group(); head.position.y = 2.36; g.add(head); const H = .4; add(new T.SphereGeometry(H, 72, 56), skin, 0, 0, 0, head).scale.set(1.04, .98, 1);
  const eyes = [-1, 1].map(s => { const e = add(new T.SphereGeometry(.052, 32, 24), ink, s * .125, .015, .338, head); e.scale.set(.86, 1.22, .62); e.rotation.y = s * .34;
    const gl = add(new T.SphereGeometry(.013, 12, 10), new T.MeshBasicMaterial({color: 0xffffff}), .012, .024, .045, e); gl.castShadow = false; return e });
  const top = new T.Group(); head.add(top);
  const torus = (R, r, m, x, y, z, p = top, arc = Math.PI * 2) => add(new T.TorusGeometry(R, r, 20, 72, arc), m, x, y, z, p);
  const dome = (r, a, m, y, sy = 1, p = top) => { const o = add(new T.SphereGeometry(r, 64, 32, 0, Math.PI * 2, 0, a), m, 0, y, 0, p); o.scale.y = sy; m.side = T.DoubleSide; return o };
  if (L.hat === 'cap') { top.rotation.x = -.16; dome(.397, 1.36, felt, .01, 1.02); torus(.388, .016, cream, 0, .09, 0).rotation.x = Math.PI / 2; add(new T.SphereGeometry(.03, 20, 16), cream, 0, .42, 0, top);
    const b = add(new T.SphereGeometry(.29, 48, 24), felt, 0, .125, .36, top); b.scale.set(1, .07, .86); b.rotation.x = .1;
    const z = new T.Shape(); [[.03, .1], [-.055, -.01], [-.008, -.01], [-.03, -.1], [.055, .02], [.008, .02]].forEach((p, i) => i ? z.lineTo(...p) : z.moveTo(...p)); const bolt = add(new T.ExtrudeGeometry(z, {depth: .02, bevelEnabled: true, bevelSize: .006, bevelThickness: .006, bevelSegments: 3}), gold, 0, .27, .305, top); bolt.rotation.x = -.62 }
  if (L.hat === 'beret') { top.rotation.set(-.06, 0, -.24); const b = add(new T.SphereGeometry(.42, 64, 40), felt, .05, .285, -.03, top); b.scale.set(1.06, .36, 1.02); torus(.31, .034, felt, 0, .2, 0).rotation.x = Math.PI / 2; const st = add(new T.CapsuleGeometry(.018, .06, 8, 16), felt, .05, .46, -.03, top); st.rotation.z = -.3 }
  if (L.hat === 'glasses') { for (const s of [-1, 1]) { const r = torus(.108, .0145, gold, s * .148, .02, .398, head); r.rotation.y = s * .24; const gl = add(new T.CircleGeometry(.104, 40), new T.MeshPhysicalMaterial({color: 0xffffff, transparent: true, opacity: .13, roughness: .03, clearcoat: 1}), s * .148, .02, .4, head); gl.rotation.y = s * .24; gl.castShadow = false;
      const arm = add(new T.CapsuleGeometry(.009, .3, 6, 12), gold, s * .345, .04, .23, head); arm.rotation.set(Math.PI / 2, 0, s * .36) } torus(.034, .0115, gold, 0, .035, .412, head, Math.PI);
    dome(.386, 1.0, ink, .0, 1.0).rotation.x = -.3; const bun = add(new T.SphereGeometry(.155, 48, 36), ink, 0, .47, -.1, top); bun.scale.y = .88 }
  if (L.hat === 'fedora') { top.rotation.set(-.1, 0, .09); const brim = add(lathe([[.2, .0], [.4, -.012], [.56, .03], [.6, .07], [.585, .085], [.42, .018], [.2, .03]]), felt, 0, .17, 0, top); brim.scale.z = .96; felt.side = T.DoubleSide;
    add(lathe([[.365, 0], [.35, .12], [.315, .27], [.24, .335], [.1, .3], [0, .285]]), felt, 0, .17, 0, top); add(new T.CylinderGeometry(.366, .378, .075, 72, 1, true), cream, 0, .225, 0, top) }
  if (L.hat === 'explorer') { top.rotation.x = -.1; const brim = add(lathe([[.3, .03], [.42, -.005], [.58, -.06], [.6, -.045], [.43, .025], [.3, .06]]), cream, 0, .15, 0, top); cream.side = T.DoubleSide; dome(.385, 1.5, cream, .15, .92); add(new T.CylinderGeometry(.386, .39, .06, 72, 1, true), felt, 0, .2, 0, top); add(new T.SphereGeometry(.03, 20, 16), felt, 0, .505, 0, top) }
  if (L.hat === 'phones') { const b = torus(.45, .026, ink, 0, .01, -.01, head, Math.PI); b.scale.y = 1.06; for (const s of [-1, 1]) { const c = add(new T.CylinderGeometry(.135, .135, .085, 48), ink, s * .445, -.005, 0, head); c.rotation.z = Math.PI / 2; const p = torus(.095, .038, felt, s * .4, -.005, 0, head); p.rotation.y = Math.PI / 2; const r = torus(.075, .01, gold, s * .492, -.005, 0, head); r.rotation.y = Math.PI / 2 }
    const mic = add(new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(-.45, -.06, .05), new T.Vector3(-.45, -.2, .33), new T.Vector3(-.15, -.19, .41)), 32, .009, 10), ink, 0, 0, 0, head); add(new T.SphereGeometry(.028, 20, 16), ink, -.145, -.19, .413, head) }
  if (L.hat === 'captain') { top.rotation.set(-.14, 0, -.07); add(new T.CylinderGeometry(.385, .368, .12, 72), felt, 0, .2, 0, top); torus(.386, .012, gold, 0, .155, 0).rotation.x = Math.PI / 2; const t = add(new T.SphereGeometry(.47, 64, 40), cream, 0, .325, -.01, top); t.scale.set(1, .27, 1);
    const v = add(new T.SphereGeometry(.27, 48, 24), ink, 0, .135, .33, top); v.scale.set(1.05, .075, .74); v.rotation.x = .24; const a = torus(.036, .011, gold, 0, .215, .395); add(new T.CapsuleGeometry(.01, .085, 6, 12), gold, 0, .215, .4, top) }
  if (L.hat === 'beanie') { top.rotation.x = -.14; dome(.398, 1.34, felt, .01, 1.1); for (let i = 0; i < 30; i++) { const a = i / 30 * 6.2832, r = add(new T.CapsuleGeometry(.026, .07, 6, 10), felt, Math.sin(a) * .388, .13, Math.cos(a) * .388, top) } add(new T.SphereGeometry(.085, 32, 24), cream, 0, .5, 0, top) }
  top.scale.setScalar(1.08); top.position.z = -.012; eyes.forEach(e => { e.position.z = .366; e.position.x *= 1.12; e.scale.multiplyScalar(1.12) }); g.userData = {head, torso, body, legs, eyes, top, skin, blink: 1 + Math.random() * 4, hop: -9, hx: 0, hy: 0}; return g;
}

function studio(T, R) { // softboxes for reflections: big cool sky above, warm street light below, two strips
  const s = new T.Scene(), q = (w, h, c, k, p) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide})); m.position.set(...p); m.lookAt(0, 0, 0); s.add(m) };
  s.add(new T.Mesh(new T.SphereGeometry(20, 32, 16), new T.MeshBasicMaterial({color: 0x39464f, side: T.BackSide}))); q(9, 6, 0xffffff, 5, [0, 9, 4]); q(3, 10, 0xe9f4ff, 6, [-10, 2, 3]); q(3, 10, 0xffe6cf, 4, [10, 2, 2]); q(16, 5, 0xffa061, .9, [0, -8, 5]);
  const pm = new T.PMREMGenerator(R), t = pm.fromScene(s, .03).texture; pm.dispose(); return t }
function lights(T, scene, k = 1) { scene.add(new T.HemisphereLight(0xdcecf5, 0x54392a, .38 * k)); const key = new T.DirectionalLight(0xfff3e4, 1.5 * k); key.position.set(-4, 9, 7); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, {left: -10, right: 10, top: 6, bottom: -4, near: 1, far: 30}); key.shadow.bias = -.0003; key.shadow.normalBias = .02; key.shadow.radius = 7; scene.add(key);
  const rim = new T.DirectionalLight(0xbfe2ff, 1.1 * k); rim.position.set(6, 5, -7); scene.add(rim); return key }
function renderer(T, cv) { const R = new T.WebGLRenderer({canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: false}); R.setClearAlpha(0); R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = .74; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; return R }

const shots = {};
function portraits(T, ids) { // a head-and-shoulders photo of each one, for the cards
  const need = ids.filter(i => !shots[i]); if (need.length) { const c = document.createElement('canvas'), R = renderer(T, c); R.setSize(220, 220, false); const s = new T.Scene(); s.environment = studio(T, R); lights(T, s); const cam = new T.PerspectiveCamera(22, 1, .1, 50); cam.position.set(.35, 2.5, 4.3); cam.lookAt(0, 2.27, 0);
    for (const id of need) { const g = mascot(T, LOOK[id] || LOOK.flash); g.rotation.y = .12; s.add(g); R.render(s, cam); shots[id] = c.toDataURL('image/png'); s.remove(g) } R.dispose(); R.forceContextLoss && R.forceContextLoss() }
  return shots }

/* stage: the crew on glass discs, in an arc that follows the curved screen */
function world({T, cv, tags, crew, sel, focus}) {
  const R = renderer(T, cv), scene = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, .1, 120); R.setPixelRatio(Math.min(devicePixelRatio, 2)); scene.environment = studio(T, R); const keyL = lights(T, scene);
  
  const blobTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 4, 64, 64, 64); r.addColorStop(0, 'rgba(0,0,0,.75)'); r.addColorStop(.5, 'rgba(0,0,0,.28)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c) })();
  const P = crew.map((a, i) => { const L = LOOK[a.id] || LOOK.flash, root = new T.Group(), g = mascot(T, L), u = g.userData; root.add(g); scene.add(root);
    const disc = new T.Mesh(new T.CylinderGeometry(.74, .78, .12, 96), new T.MeshPhysicalMaterial({color: 0xdff0fa, transparent: true, opacity: .2, roughness: .05, clearcoat: 1, envMapIntensity: 1.7})); disc.position.y = .06; disc.receiveShadow = true; root.add(disc);
    const ring = new T.Mesh(new T.TorusGeometry(.745, .012, 12, 120), new T.MeshBasicMaterial({color: new T.Color(L.c).lerp(new T.Color(0xffffff), .25), transparent: true, opacity: .75})); ring.rotation.x = Math.PI / 2; ring.position.y = .122; root.add(ring);
    const blob = new T.Mesh(new T.PlaneGeometry(1.15, .8), new T.MeshBasicMaterial({map: blobTex, transparent: true, depthWrite: false})); blob.rotation.x = -Math.PI / 2; blob.position.y = .126; root.add(blob);
    g.position.y = .125; Object.assign(u, {id: a.id, root, ring, blob, ph: i * 1.37}); return g });
  const cur = {p: new T.Vector3(0, 2.6, 24), t: new T.Vector3(0, 1.4, 0)}, goal = {p: new T.Vector3(), t: new T.Vector3()}, home = {p: new T.Vector3(), t: new T.Vector3()}; let yaw = 0, drag = null, hover = null, W = 1, H = 1, mx = 0, my = 0;
  const size = () => { W = cv.clientWidth; H = cv.clientHeight; if (!W || !H) return; R.setSize(W, H, false); cam.aspect = W / H; const n = P.length, rows = W < 700 ? 2 : 1, per = Math.ceil(n / rows), sp = rows > 1 ? 1.75 : 1.86;
    P.forEach((g, i) => { const r = Math.floor(i / per), c = i % per, m = r === rows - 1 ? n - per * r : per, x = (c - (m - 1) / 2) * sp, z = x * x * .026 + (rows > 1 ? (r ? 1.7 : -1.7) : 0); g.userData.root.position.set(x, rows > 1 && !r ? .95 : 0, z); g.userData.root.rotation.y = -x * .075 });
    const need = (per * sp + (rows > 1 ? .5 : .8)) / cam.aspect, tall = rows > 1 ? 6.4 : 4.25, span = Math.max(need, tall), d = span / 2 / Math.tan(cam.fov * Math.PI / 360) + (rows > 1 ? 1.7 : 1); home.p.set(0, rows > 1 ? 4.6 : 2.5, d); home.t.set(0, rows > 1 ? 1.95 : 1.62, 0); cam.updateProjectionMatrix() };
  const ray = new T.Raycaster(), m2 = new T.Vector2(); const pick = e => { const r = cv.getBoundingClientRect(); m2.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(m2, cam); let o = (ray.intersectObjects(P, true)[0] || {}).object; while (o && !o.userData.id) o = o.parent; return o };
  const look = e => { const r = cv.getBoundingClientRect(); mx = ((e.clientX - r.left) / r.width * 2 - 1); my = -((e.clientY - r.top) / r.height * 2 - 1) }; addEventListener('pointermove', look, {passive: true});
  cv.addEventListener('pointerdown', e => { drag = {x: e.clientX, yaw, moved: false} }); const up = e => { if (!drag) return; const mv = drag.moved; drag = null; if (mv) return; const o = e.target === cv && pick(e); if (o) focus(o.userData.id); else if (e.target === cv && sel()) focus(null) }; addEventListener('pointerup', up);
  cv.addEventListener('pointermove', e => { if (drag) { const dx = e.clientX - drag.x; if (Math.abs(dx) > 4) drag.moved = true; if (!sel()) yaw = Math.max(-.5, Math.min(.5, drag.yaw - dx * .003)); return } const o = pick(e), id = o ? o.userData.id : null; if (id && id !== hover) o.userData.hop = clk.elapsedTime; hover = id; cv.style.cursor = o ? 'pointer' : 'grab' });
  size(); cur.p.copy(home.p).add(new T.Vector3(0, .8, 5)); cur.t.copy(home.t); const ro = new ResizeObserver(size); ro.observe(cv); const clk = new T.Clock(), v = new T.Vector3(), calm = matchMedia('(prefers-reduced-motion:reduce)').matches; let seen = true; const io = new IntersectionObserver(x => seen = x[0].isIntersecting); io.observe(cv);
  const api = {go(id) { const g = P.find(x => x.userData.id === id); api.id = g ? id : null; if (g) g.userData.hop = clk.elapsedTime }, stop: null};
  (function tick() { if (!cv.isConnected) { ro.disconnect(); io.disconnect(); removeEventListener('pointerup', up); removeEventListener('pointermove', look); R.dispose(); R.forceContextLoss && R.forceContextLoss(); return } requestAnimationFrame(tick); const dt = Math.min(.1, clk.getDelta()), t = clk.elapsedTime; if (!seen) return;
    const s = P.find(g => g.userData.id === api.id); if (s) { s.userData.root.getWorldPosition(v); const sh = W > 700 ? 1.05 : 0; goal.t.set(v.x + sh, v.y + 1.62, v.z); goal.p.set(v.x + sh + .25, v.y + 2.15, v.z + (W > 700 ? 8.2 : 9.6)) } else { const a = yaw + (calm ? 0 : Math.sin(t * .14) * .035), r = home.p.z; goal.p.set(Math.sin(a) * r, home.p.y, Math.cos(a) * r); goal.t.copy(home.t) }
    const k = 1 - Math.exp(-dt * 3.6); cur.p.lerp(goal.p, k); cur.t.lerp(goal.t, k); cam.position.copy(cur.p); cam.lookAt(cur.t);
    for (const g of P) { const u = g.userData, on = u.id === api.id || u.id === hover, b = Math.sin(t * 1.9 + u.ph), h = t - u.hop; let y = 0, sq = 1 + b * .008;
      if (h < .95) { const q = h / .95; if (q < .16) sq = 1 - .11 * Math.sin(q / .16 * Math.PI / 2); else if (q < .72) { const a = (q - .16) / .56; y = 4 * a * (1 - a) * .36; sq = 1 + .05 * Math.sin(a * Math.PI) } else sq = 1 - .09 * Math.sin((q - .72) / .28 * Math.PI) }
      g.position.y = .125 + y; g.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)); u.torso.rotation.z = Math.sin(t * .9 + u.ph) * .03; u.torso.position.y = 1.5 + b * .012; u.head.position.y = 2.36 + Math.sin(t * 1.9 + u.ph - .7) * .03 + (h < .95 && y ? y * .28 : 0);
      u.root.getWorldPosition(v); v.y += 2.4; v.project(cam); const dx = Math.max(-1, Math.min(1, (mx - v.x) * 1.1)), dy = Math.max(-1, Math.min(1, (my - v.y) * .8)); const f = 1 - Math.exp(-dt * 6); u.hx += (dx * .62 - u.hx) * f; u.hy += (-dy * .32 - u.hy) * f; u.head.rotation.set(u.hy, u.hx, Math.sin(t * .8 + u.ph) * .05);
      u.legs.l.rotation.x = y * -.9 + Math.sin(t * .9 + u.ph) * .018; u.legs.r.rotation.x = y * .9 - Math.sin(t * .9 + u.ph) * .018; u.legs.l.rotation.z = -.02; u.legs.r.rotation.z = .02;
      if (t > u.blink) u.blink = t + 2.2 + Math.random() * 4; const bl = u.blink - t < .14 ? .1 : 1; u.eyes.forEach(e => e.scale.y += (1.37 * bl - e.scale.y) * .55); u.ring.material.opacity += ((on ? 1 : .55) - u.ring.material.opacity) * .12; u.ring.scale.setScalar(on ? 1 + Math.sin(t * 4) * .012 : 1); u.blob.material.opacity = 1 - y * 1.6 }
    R.render(scene, cam); const placed = [];
    tags.querySelectorAll('.tag').forEach(el => { const g = P.find(x => x.userData.id === el.dataset.t); if (!g) return; g.userData.root.getWorldPosition(v); v.y += 3.16; v.project(cam); const px = (v.x * .5 + .5) * W; let py = (-v.y * .5 + .5) * H; el.style.transform = `translate(${px}px,${Math.max(py, el.offsetHeight + 6)}px) translate(-50%,-100%)`; el.style.opacity = api.id && el.dataset.t !== api.id ? 0 : 1; el.classList.toggle('sel', el.dataset.t === hover) });
  })();
  return api;
}
return {LOOK, css, mascot, portraits, world};
})();
