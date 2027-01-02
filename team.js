/* NEWTON CRM — Team page. Issac's follow-up agents as staff in a 3D office.
   Overview of the whole team + click a person (3D or card) to zoom into their own performance.
   Read-only: nothing here switches an agent on or sends an email. Real data only (agents + followups + live CRM). */
const TEAM = (() => {
  const THREE_SRC = 'https://cdn.jsdelivr.net/npm/three@0.149.0/build/three.min.js';
  const SKIN = 0xf3a46c, SKIN_D = 0xd9824c;
  // look per agent: shirt, under-shirt, pants, shoes, hair, extras
  const LOOK = {
    flash: {shirt: 0xe42b0c, under: 0xf3efeb, pants: 0x1c1a19, shoe: 0xefe6da, hair: 0x1a1414, cap: 0x141212, glasses: false, beard: false, cup: true},
    reva:  {shirt: 0xff8a3d, under: 0xf6efe6, pants: 0x2a2523, shoe: 0x1a1817, hair: 0x5a2e1a, style: 'long'},
    nadia: {shirt: 0xf3efeb, under: 0xffc38a, pants: 0x55504c, shoe: 0xe42b0c, hair: 0x1b1515, style: 'bun', glasses: true, cup: true},
    tess:  {shirt: 0xffc38a, under: 0xf3efeb, pants: 0x1c1a19, shoe: 0xefe6da, hair: 0xb8542a, style: 'bob'},
    milo:  {shirt: 0x2b2725, under: 0xe42b0c, pants: 0x8e8882, shoe: 0x141212, hair: 0x2a1c16, cap: 0xe42b0c, beard: true},
    dex:   {shirt: 0xb85a1e, under: 0xf3efeb, pants: 0x1c1a19, shoe: 0xefe6da, hair: 0x141212, glasses: true, beard: true, cup: true},
    jada:  {shirt: 0x8f1c08, under: 0xffc38a, pants: 0xf3efeb, shoe: 0x1a1817, hair: 0x120e0e, style: 'long', glasses: false},
    ray:   {shirt: 0x8e8882, under: 0x1c1a19, pants: 0x2b2725, shoe: 0xe42b0c, hair: 0x3a2a20, glasses: true},
    cora:  {shirt: 0xe42b0c, under: 0xf3efeb, pants: 0x141212, shoe: 0x141212, hair: 0x1b1515, style: 'bob', glasses: true},
    scout: {shirt: 0xf3efeb, under: 0xb85a1e, pants: 0x2a2523, shoe: 0x1a1817, hair: 0x6b4a2e, style: 'bun', glasses: true},
    echo:  {shirt: 0xff8a3d, under: 0x1c1a19, pants: 0x55504c, shoe: 0xefe6da, hair: 0x141212, style: 'long'},
    argo:  {shirt: 0x55504c, under: 0xffc38a, pants: 0x1c1a19, shoe: 0xefe6da, hair: 0x2a1c16, beard: true},
    noah:  {shirt: 0xb9b0a7, under: 0xffc38a, pants: 0x8e8882, shoe: 0x141212, hair: 0x3a2a20, glasses: true, beard: true},
  };
  const TARGET = {reply: .10, book: .03};   // score = 50% answers vs 10% of emails + 50% calls won vs 3% of emails
  const LATER = ['tess', 'milo', 'dex', 'jada', 'ray'];   // planned, not needed now: one line at the bottom, no desk
  let sb = null, PLAN = [], A = [], S = {}, DESK = {}, Q = {}, EV = [], BOX = {}, evolv = false, sel = null, three = null;

  const css = `
#team{display:grid;gap:14px}
#team .stage{position:relative;height:min(62vh,600px);min-height:380px;border-radius:18px;overflow:hidden;border:1px solid var(--line2);
  background:radial-gradient(900px 420px at 50% 0%,rgba(228,43,12,.18),transparent 70%),#0b0a0a}
#team canvas{display:block;width:100%;height:100%;cursor:grab;touch-action:pan-y}
#team .tag{position:absolute;left:0;top:0;transform:translate(-50%,-100%);pointer-events:auto;cursor:pointer;white-space:nowrap;text-align:center;
  font:600 10.5px var(--mono);letter-spacing:.12em;padding:5px 9px;border-radius:999px;background:rgba(10,9,9,.78);border:1px solid var(--line2);
  backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);transition:opacity .25s,border-color .2s}
#team .tag i{display:block;font:400 9px var(--mono);letter-spacing:.06em;color:var(--mute);font-style:normal;margin-top:1px}
#team .tag b::before{content:'';display:inline-block;width:6px;height:6px;border-radius:50%;background:var(--dim);margin-right:6px;vertical-align:1px}
#team .tag.on b::before{background:var(--ok);box-shadow:0 0 8px var(--ok)}
#team .tag:hover,#team .tag.sel{border-color:var(--sig)}
#team .stage.zoom .tag{opacity:0;pointer-events:none}
#team .hud{position:absolute;left:16px;top:14px;right:16px;display:flex;justify-content:space-between;gap:10px;pointer-events:none}
#team .hud .pill{pointer-events:auto}
#team .hint2{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);font:10px var(--mono);color:var(--ink2);padding:5px 12px;border-radius:999px;background:rgba(10,9,9,.7);white-space:nowrap;letter-spacing:.1em;pointer-events:none;transition:opacity .3s}
#team .stage.zoom .hint2{opacity:0}
#team .det{position:absolute;top:12px;right:12px;bottom:12px;width:min(410px,calc(100% - 24px));overflow-y:auto;padding:18px 18px 16px;border-radius:16px;
  background:rgba(12,10,10,.86);border:1px solid var(--line2);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);
  transform:translateX(calc(100% + 24px));transition:transform .45s cubic-bezier(.2,.8,.2,1);scrollbar-width:thin}
#team .stage.zoom .det{transform:none}
#team .det .x{position:absolute;top:12px;right:12px;font:10px var(--mono);letter-spacing:.1em;padding:6px 10px;border-radius:999px;border:1px solid var(--line2);background:none;color:var(--ink2);cursor:pointer}
#team .det .x:hover{border-color:var(--sig);color:var(--ink)}
#team .tm-n{font:600 26px var(--sans);letter-spacing:-.01em}
#team .dr{font:10px var(--mono);letter-spacing:.16em;text-transform:uppercase;color:var(--amber);margin-top:2px}
#team .tm-st{display:inline-flex;align-items:center;gap:7px;font:10px var(--mono);padding:5px 10px;border-radius:999px;border:1px solid var(--line2);color:var(--mute);margin-top:10px}
#team .tm-st::before{content:'';width:6px;height:6px;border-radius:50%;background:var(--dim)}
#team .tm-st.on{color:var(--ok);border-color:rgba(95,211,154,.4)}#team .tm-st.on::before{background:var(--ok);box-shadow:0 0 8px var(--ok)}
#team .job{color:var(--ink2);font-size:13px;margin:12px 0 4px}
#team .k{font:9.5px var(--mono);letter-spacing:.14em;text-transform:uppercase;color:var(--mute);margin:16px 0 8px}
#team .flow{display:grid;grid-template-columns:auto 1fr;gap:6px 10px;font-size:12px;color:var(--ink2)}
#team .flow span{font:9.5px var(--mono);color:var(--mute);letter-spacing:.08em;text-transform:uppercase;padding-top:2px}
#team .kg{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
#team .kg div{border:1px solid var(--line);border-radius:12px;padding:9px 10px;background:rgba(255,255,255,.02)}
#team .kg b{display:block;font:500 18px var(--sans);letter-spacing:-.02em;white-space:nowrap}
#team .kg i{display:block;font:9px/1.35 var(--mono);margin-top:3px;color:var(--mute);font-style:normal;letter-spacing:.08em;text-transform:uppercase}
#team .tm-ring{display:flex;gap:14px;align-items:center}
#team .tm-ring p{font-size:12px;color:var(--ink2)}
#team .desk{display:grid;gap:6px}
#team .desk div{display:flex;justify-content:space-between;gap:10px;font-size:12.5px;padding:7px 10px;border:1px solid var(--line);border-radius:10px;background:rgba(255,255,255,.015)}
#team .desk em{font:10px var(--mono);color:var(--mute);font-style:normal;white-space:nowrap}
#team .none{font-size:12px;color:var(--mute);padding:8px 0}
#team .ov{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:12px}
#team .ov .glass{padding:14px 16px}
#team .ov b{display:block;font:500 26px var(--sans);letter-spacing:-.02em;margin-top:6px}
#team .ov i{display:block;font:9.5px/1.4 var(--mono);letter-spacing:.14em;text-transform:uppercase;color:var(--mute);font-style:normal}
#team .ov p{font-size:11.5px;color:var(--mute);margin-top:2px}
#team .roster{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
#team .card{padding:14px 15px 13px;cursor:pointer;transition:transform .2s,border-color .2s}
#team .card:hover{transform:translateY(-2px);border-color:rgba(228,43,12,.5)}
#team .card .ct{display:flex;gap:11px;align-items:center}
#team .av{width:42px;height:42px;border-radius:12px;flex:none;display:grid;place-items:center;font:600 15px var(--sans);color:#160b07}
#team .card h4{font:600 14px var(--sans);letter-spacing:.04em}
#team .card .rl{font:9.5px var(--mono);color:var(--mute);letter-spacing:.1em;text-transform:uppercase}
#team .card .now{font-size:12px;color:var(--ink2);margin:10px 0 9px;min-height:36px}
#team .card .mx{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;border-top:1px solid var(--line);padding-top:9px}
#team .card .mx b{display:block;font:500 15px var(--sans)}
#team .card .mx i{display:block;font:8.5px/1.35 var(--mono);margin-top:2px;color:var(--mute);font-style:normal;letter-spacing:.06em;text-transform:uppercase}
#team .tm-bar{height:4px;border-radius:4px;background:rgba(255,255,255,.06);margin-top:10px;overflow:hidden}
#team .tm-bar span{display:block;height:100%;background:linear-gradient(90deg,var(--sig),var(--amber));border-radius:inherit}
#team .lb{width:100%;border-collapse:collapse;font-size:12.5px}
#team .lb th{font:9.5px var(--mono);letter-spacing:.12em;text-transform:uppercase;color:var(--mute);text-align:right;font-weight:400;padding:0 10px 9px}
#team .lb th:first-child,#team .lb td:first-child,#team .lb th:nth-child(2),#team .lb td:nth-child(2){text-align:left}
#team .lb td{padding:10px;border-top:1px solid var(--line);text-align:right;font-variant-numeric:tabular-nums}
#team .lb tr{cursor:pointer}#team .lb tbody tr:hover td{background:rgba(255,255,255,.025)}
#team .tn{font-size:12px;color:var(--mute);padding:4px 2px}
@media(max-width:1100px){#team .ov{grid-template-columns:repeat(3,minmax(0,1fr))}#team .roster{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:700px){#team .stage{height:auto;min-height:0}#team canvas{height:330px}#team .det{position:relative;inset:auto;width:auto;margin:0 10px 10px;transform:none;display:none}
  #team .stage.zoom .det{display:block}#team .ov{grid-template-columns:repeat(2,minmax(0,1fr))}#team .roster{grid-template-columns:1fr}#team .lb .hm{display:none}}`;

  /* ---------- helpers ---------- */
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const n = v => (v || 0).toLocaleString('en-US');
  const pct = (a, b) => b ? (100 * a / b).toFixed(1) + '%' : '—';
  const cname = c => c ? c.full_name || [c.first_name, c.last_name].filter(Boolean).join(' ') || c.company || c.email : '';
  const ago = iso => { if (!iso) return ''; const h = (Date.now() - new Date(iso)) / 36e5; return h < 1 ? Math.max(1, Math.round(h * 60)) + 'm' : h < 48 ? Math.round(h) + 'h' : Math.round(h / 24) + 'd' };
  const hex = c => '#' + c.toString(16).padStart(6, '0');
  const score = s => s.sent ? Math.round(50 * Math.min(1, s.replies / s.sent / TARGET.reply) + 50 * Math.min(1, s.booked / s.sent / TARGET.book)) : null;
  const ring = (v, size = 64) => { const r = size / 2 - 5, L = 2 * Math.PI * r, f = v == null ? 0 : v / 100;
    return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="5"/>
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--sig)" stroke-width="5" stroke-linecap="round" stroke-dasharray="${L * f} ${L}" opacity="${f ? 1 : 0}" transform="rotate(-90 ${size / 2} ${size / 2})"/>
      <text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle" fill="var(--ink)" font-family="Inter,sans-serif" font-size="${size / 4}" font-weight="500">${v == null ? '—' : v}</text></svg>` };
  // speed: for agents that answer owners (FLASH). Goal: answered within 3 minutes of the owner writing.
  const GOAL = 180, mmss = s => s == null ? '—' : s < 60 ? Math.round(s) + 's' : s < 5400 ? Math.floor(s / 60) + 'm ' + String(Math.round(s % 60)).padStart(2, '0') + 's' : Math.round(s / 3600) + 'h';
  const fast = a => a.id === 'flash';
  const speed = id => { const e = EV.filter(x => x.agent === id && x.kind === 'sent' && x.secs != null).sort((x, y) => x.at.localeCompare(y.at)), v = e.map(x => x.secs);
    return {e, n: v.length, avg: v.length ? v.reduce((t, x) => t + x, 0) / v.length : null, best: v.length ? Math.min(...v) : null, slow: v.length ? Math.max(...v) : null, in3: v.length ? Math.round(100 * v.filter(x => x <= GOAL).length / v.length) : null} };
  const problems = id => EV.filter(x => (id === 'noah' || x.agent === id) && (x.kind === 'problem' || x.kind === 'held')).sort((x, y) => y.at.localeCompare(x.at));
  // every number of one person, from the emails really sent and the answers that came back to each of them
  const GOOD = ['yes', 'call'], NO = ['plain_no', 'stop', 'angry', 'no_reason'];
  const avgOf = v => v.length ? v.reduce((t, x) => t + x, 0) / v.length : null, p0 = (a, b) => b ? Math.round(100 * a / b) + '%' : '—';
  const long = x => x == null ? '—' : x < 5400 ? mmss(x) : x < 172800 ? (x / 3600).toFixed(1) + 'h' : Math.round(x / 86400) + 'd';
  const stat = id => { const e = EV.filter(x => x.agent === id && x.kind === 'sent'), back = e.filter(x => x.replied_at), k = l => back.filter(x => l.includes(x.reply_kind)).length, secs = e.map(x => x.secs).filter(x => x != null);
    return {e, sent: e.length, back: back.length, good: k(GOOD), calls: k(['call']), no: k(NO), later: k(['later']), owners: new Set(e.map(x => x.email || x.who)).size, avg: avgOf(secs), slow: secs.length ? Math.max(...secs) : null,
      in24: p0(secs.filter(x => x <= 86400).length, secs.length), wait: avgOf(back.map(x => (new Date(x.replied_at) - new Date(x.at)) / 1000)), step: i => e.filter(x => x.step === i), held: problems(id).filter(x => x.kind === 'held').length, bad: problems(id).filter(x => x.kind === 'problem').length} };
  // how many owners each person has now: SCOUT counts pages still to send, the others the owners they follow
  const load_ = id => Q[id] && id !== 'flash' ? Number(id === 'scout' ? Q[id].queued : Q[id].people) : (DESK[id] || []).length;
  const when = iso => { const t = new Date(iso); return t <= new Date() ? 'now' : t.toLocaleString('en-US', {timeZone: 'America/Chicago', weekday: 'short', hour: 'numeric', minute: '2-digit'}) + ' Texas' };
  // [label, number] for each person. The first 4 are on the card, all of them in the panel
  const nums = a => { const q = stat(a.id), sp = speed(a.id), desk = load_(a.id), inside = evolv ? [['Held for us', q.held], ['Problems', q.bad]] : [], woke = i => p0(q.step(i).filter(x => x.replied_at).length, q.step(i).length);
    const common = [['Wrote back', q.back], ['Answer rate', p0(q.back, q.sent)], ['Positive answers', q.good], ['Positive rate', p0(q.good, q.sent)], ['Calls won', q.calls], ['Said no', q.no], ['Said later', q.later], ['Owner replies in', long(q.wait)]];
    if (a.id === 'flash') return [['Answered', q.sent], ['Average', mmss(sp.avg)], ['In 3 min', sp.in3 == null ? '—' : sp.in3 + '%'], ['Positive rate', p0(q.good, q.sent)], ['Fastest', mmss(sp.best)], ['Slowest', mmss(sp.slow)], ...common.filter(x => x[0] !== 'Positive rate'), ...inside];
    if (a.id === 'scout') return [['Pages sent', q.sent], ['Positive rate', p0(q.good, q.sent)], ['Calls won', q.calls], ['In 24 hours', q.in24], ['Average time', long(q.avg)], ['Slowest', long(q.slow)], ...common.filter(x => !['Positive rate', 'Calls won'].includes(x[0])), ['To prepare', desk], ...inside];
    if (a.id === 'argo') return [['Answered', q.sent], ['Turned to yes', q.good], ['Success rate', p0(q.good, q.sent)], ['Calls won', q.calls], ['Average time', long(q.avg)], ['Owners', q.owners], ...common.filter(x => !['Positive answers', 'Positive rate', 'Calls won'].includes(x[0])), ['Owners now', desk], ...inside];
    if (a.id === 'echo') return [['Emails', q.sent], ['Calls won', q.calls], ['Owners', q.owners], ['Answer rate', p0(q.back, q.sent)], ['Calls per owner', p0(new Set(q.e.filter(x => x.reply_kind === 'call').map(x => x.email)).size, q.owners)], ['Emails per owner', q.owners ? (q.sent / q.owners).toFixed(1) : '—'], ['Average time', long(q.avg)], ...common.filter(x => !['Answer rate', 'Calls won'].includes(x[0])), ['Owners now', desk], ...inside];
    if (a.id === 'reva') return [['Follow-ups', q.sent], ['Woken up', q.back], ['Wake-up rate', p0(q.back, q.sent)], ['Calls won', q.calls], ['After 1st', woke(1)], ['After 2nd', woke(2)], ['After 3rd', woke(3)], ['Owners', q.owners], ...common.filter(x => !['Wrote back', 'Answer rate', 'Calls won'].includes(x[0])), ['Owners now', desk], ...inside];
    if (a.id === 'nadia') return [['Notes sent', q.sent], ['On her list', desk], ['Woken up', q.good], ['Calls won', q.calls], ['Wake-up rate', p0(q.good, q.owners)], ...common.filter(x => !['Positive answers', 'Calls won', 'Positive rate'].includes(x[0])), ...inside];
    if (a.id === 'cora') { const so = EV.filter(x => x.kind === 'sorted'), all = EV.filter(x => x.kind === 'sent' && x.replied_at), src = evolv ? so.map(x => x.reason) : all.map(x => x.reply_kind), c = l => src.filter(x => l.includes(x)).length, v = so.map(x => x.secs).filter(x => x != null);
      return [[evolv ? 'Replies sorted' : 'Replies read', src.length], ['Positive', c(GOOD)], ['Calls won', c(['call'])], ['Said no', c(NO)], ['Said later', c(['later'])], ...(evolv ? [['Out of office', c(['away'])], ['Needed us', c(['person'])], ['Average time', long(avgOf(v))], ['Slowest', long(v.length ? Math.max(...v) : null)]] : [])] }
    if (a.id === 'noah') { const P = problems('noah'), wk = Date.now() - 7 * 864e5, top = Object.entries(P.reduce((t, x) => (t[x.agent] = (t[x.agent] || 0) + 1, t), {})).sort((x, y) => y[1] - x[1])[0];
      return [['Caught', P.length], ['Problems', P.filter(x => x.kind === 'problem').length], ['Held for us', P.filter(x => x.kind === 'held').length], ['Last 7 days', P.filter(x => new Date(x.at) > wk).length], ['Most from', top ? top[0].toUpperCase() : '—'], ['Last one', P[0] ? day(P[0].at) : '—']] }
    return [['Sent', q.sent], ['Wrote back', q.back], ['Calls won', q.calls], ['Desk', desk]] };
  const grid = l => `<div class="kg">${l.map(([k, v]) => `<div><b>${esc(typeof v === 'number' ? n(v) : v)}</b><i>${esc(k)}</i></div>`).join('')}</div>`;
  const KIND = {yes: 'positive', call: 'wants a call', later: 'not now', no_reason: 'no, with a reason', plain_no: 'no', stop: 'asked to stop', angry: 'angry', away: 'out of office', person: 'needs a person'};
  const day = iso => new Date(iso).toLocaleDateString('en-US', {month: 'short', day: 'numeric'});
  const speedChart = e => { const r = e.slice(-20), top = Math.max(240, Math.min(900, ...[Math.max(0, ...r.map(x => x.secs))])), y = v => 96 - 84 * Math.min(v, top) / top, w = 252 / Math.max(8, r.length);
    return `<svg viewBox="0 0 300 116" width="100%" role="img" aria-label="Seconds from the owner's message to the answer, last ${r.length} answers">
      <line x1="40" x2="296" y1="96" y2="96" stroke="rgba(255,255,255,.14)"/><line x1="40" x2="296" y1="${y(GOAL)}" y2="${y(GOAL)}" stroke="var(--mute)" stroke-dasharray="3 4"/>
      <text x="34" y="${y(GOAL) + 3}" text-anchor="end" fill="var(--mute)" font-size="9">3 min</text><text x="34" y="99" text-anchor="end" fill="var(--mute)" font-size="9">0</text>
      ${r.map((x, i) => `<rect x="${44 + i * w}" y="${y(x.secs)}" width="${Math.min(22, w - 3)}" height="${Math.max(2, 96 - y(x.secs))}" rx="2" fill="${x.secs <= GOAL ? 'var(--amber)' : 'var(--sig)'}"><title>${esc(x.who || '')} · ${mmss(x.secs)} · ${day(x.at)}</title></rect>`).join('')}
      ${r.length ? `<text x="44" y="111" fill="var(--mute)" font-size="9">${day(r[0].at)}</text>${r.length > 7 ? `<text x="296" y="111" text-anchor="end" fill="var(--mute)" font-size="9">${day(r[r.length - 1].at)}</text>` : ''}` : ''}</svg>` };
  const status = a => a.active ? '<span class="tm-st on">Working</span>' : '<span class="tm-st">Trained · not switched on</span>';

  /* ---------- data ---------- */
  async function events() {   // the database gives 1,000 rows at a time: read them all, so no number is ever cut
    const all = [];
    for (let i = 0; i < 30; i++) { const r = await sb.from('agent_events').select('agent,kind,who,email,at,secs,reason,replied_at,reply_kind,mode,step').order('at', {ascending: false}).order('key').range(i * 1000, i * 1000 + 999);
      if (r.error) return r; all.push(...r.data); if (r.data.length < 1000) break }
    return {data: all} }
  async function load() {
    const since14 = new Date(Date.now() - 14 * 864e5).toISOString(), c = 'id,full_name,first_name,last_name,email,company';
    const {data: {session}} = await sb.auth.getSession();
    evolv = session?.user?.email === 'info@evolv.one';   // problems: the database returns them to this login only
    // conversations run by CORA: the database returns them to info@ only
    const [dk, jb] = await Promise.all([sb.rpc('agent_desk'), evolv ? sb.from('agent_jobs').select('agent,owner,due_at').eq('status', 'queued').order('due_at').limit(1000) : {data: []}]);
    Q = Object.fromEntries((dk.data || []).map(x => [x.agent, x]));
    const cv = evolv ? (await sb.from('agent_convos').select('owner,who,box,stage,last_in_at').limit(2000)).data || [] : [];
    BOX = {}; cv.forEach(x => { BOX[x.box] = (BOX[x.box] || 0) + 1 });
    const [ag, fu, wt, dl, nu, ns, ev] = await Promise.all([
      sb.from('agents').select('*').order('sort'),
      sb.from('followups').select('agent,status,step,due_at,sent_at,opened_at,replied_at,booked_at,contact_id').limit(10000),
      sb.from('v_waiting').select('id,full_name,first_name,email,company,last_inbound_at'),
      sb.from('deals').select(`stage,updated_at,contacts(${c},last_inbound_at,last_outbound_at,tags)`).eq('pipeline', 'seller').is('lost_reason', null),
      sb.from('contacts').select(c).contains('tags', ['nurture']).limit(500),
      sb.from('activities').select(`at,contacts(${c})`).eq('type', 'no_show').gte('at', since14),
      events(),
    ]);
    const err = [ag, fu, wt, dl, nu, ns, ev].find(r => r.error);
    if (err) throw new Error(err.error.message);
    PLAN = ag.data.filter(a => LATER.includes(a.id)); A = ag.data.filter(a => !LATER.includes(a.id) && (evolv || a.id !== 'noah')); EV = ev.data;   // NOAH's work is internal
    S = Object.fromEntries(A.map(a => [a.id, {sent: 0, opened: 0, replies: 0, booked: 0, queued: 0, days: Array(30).fill(0)}]));
    for (const f of fu.data) { const s = S[f.agent]; if (!s) continue;
      if (f.status === 'queued' || f.status === 'approved') s.queued++;
      if (f.sent_at) { s.sent++; const d = Math.floor((Date.now() - new Date(f.sent_at)) / 864e5); if (d < 30) s.days[29 - d]++ }
      if (f.opened_at) s.opened++; if (f.replied_at) s.replies++; if (f.booked_at) s.booked++ }
    for (const e of EV) if (e.kind === 'sent' && S[e.agent]) { const s = S[e.agent]; s.sent++; const d = Math.floor((Date.now() - new Date(e.at)) / 864e5); if (d < 30) s.days[29 - d]++ }
    A.forEach(a => { const s = S[a.id], q = stat(a.id); s.replies += q.back; s.booked += q.calls; s.good = q.good; s.score = fast(a) ? speed(a.id).in3 : ['cora', 'noah'].includes(a.id) ? null : score(s) });
    // FLASH only answers a reply in its first 15 minutes, so older ones are never on his desk (they stay in Pipeline / Overview)
    // who is on each desk right now — straight from the CRM, whatever the agent's switch says
    const deals = dl.data.filter(d => d.contacts && !(d.contacts.tags || []).includes('not_interested')), at = st => deals.filter(d => st.includes(d.stage));
    const EARLY = ['Interested', 'Discovery Call Held', 'Seller Qualified'], cut = Date.now() - 3 * 864e5;
    DESK = {
      flash: wt.data.filter(c => Date.now() - new Date(c.last_inbound_at) < 15 * 60e3).map(c => ({c, w: 'waiting ' + ago(c.last_inbound_at)})),
      reva: at(EARLY).filter(d => { const o = d.contacts.last_outbound_at, i = d.contacts.last_inbound_at; return o && new Date(o) < cut && (!i || new Date(o) > new Date(i)) })
        .map(d => ({c: d.contacts, w: 'quiet ' + ago(d.contacts.last_outbound_at)})),
      nadia: nu.data.map(c => ({c, w: 'not now'})),
      tess: at(['Discovery Call Booked']).map(d => ({c: d.contacts, w: 'call booked'})),
      milo: ns.data.filter(x => x.contacts).map(x => ({c: x.contacts, w: 'missed ' + ago(x.at)})),
      dex: at(['Documents Requested']).map(d => ({c: d.contacts, w: 'since ' + ago(d.updated_at)})),
      jada: at(['Listing Agreement Signed', 'Listing Live']).map(d => ({c: d.contacts, w: d.stage === 'Listing Live' ? 'listing live' : 'signed'})),
      ray: [],
    };
    const due = {}; (jb.data || []).forEach(x => { due[x.agent + x.owner] ??= x.due_at });
    for (const id of ['scout', 'echo', 'argo', 'reva', 'nadia']) DESK[id] = cv.filter(x => x.stage === id && (id !== 'scout' || due[id + x.owner]))
      .map(x => ({c: {id: x.owner, full_name: x.who || x.owner, email: x.owner}, w: due[id + x.owner] ? 'writes ' + when(due[id + x.owner]) : 'waiting for the owner'}));
  }
  const nowLine = a => { const d = {length: load_(a.id)}, nx = Q[a.id] && Q[a.id].next_at;
    if (a.id === 'ray') return 'Starts when Issac has a business phone line.';
    if (a.id === 'cora') return 'Reads every reply and gives it to the right person.';
    if (a.id === 'noah') return 'Watches everyone. Writes to us when something goes wrong.';
    const one = d.length === 1, what = {flash: one ? 'owner waiting for an answer' : 'owners waiting for an answer', reva: one ? 'owner gone quiet' : 'owners gone quiet',
      nadia: one ? 'owner on "not now"' : 'owners on "not now"', tess: one ? 'call to confirm' : 'calls to confirm', milo: one ? 'missed call to rebook' : 'missed calls to rebook',
      dex: one ? 'deal waiting on documents' : 'deals waiting on documents', jada: one ? 'signed owner to thank' : 'signed owners to thank',
      scout: one ? 'estimate to prepare' : 'estimates to prepare', echo: one ? 'owner in conversation' : 'owners in conversation', argo: one ? 'concern to answer' : 'concerns to answer'}[a.id];
    return d.length ? `${d.length} ${what}${a.active && nx ? ' · next email ' + when(nx) : ''}${a.active ? '' : ' · on hold until switched on'}` : 'Nothing on the desk right now.' };

  /* ---------- page ---------- */
  async function render(client, v) {
    sb = client; sel = null;
    v.innerHTML = '<div class="hint">Loading the team…</div>';
    try { await load() } catch (e) { v.innerHTML = `<div class="err">Team failed to load · ${esc(e.message)}</div>`; return }
    const tot = A.reduce((t, a) => { const s = S[a.id]; t.sent += s.sent; t.rep += s.replies; t.bk += s.booked; t.good += s.good || 0; t.q += s.queued; if (!fast(a)) t.fu += s.sent; return t }, {sent: 0, rep: 0, bk: 0, q: 0, fu: 0, good: 0});
    const sp = speed('flash'), on = A.filter(a => a.active).length, desk = new Set(Object.values(DESK).flat().map(x => x.c.id)).size, ts = score({sent: tot.fu, replies: tot.rep, booked: tot.bk});
    const rank = [...A].sort((a, b) => (S[b.id].score ?? -1) - (S[a.id].score ?? -1) || S[b.id].sent - S[a.id].sent || a.sort - b.sort);
    v.innerHTML = `<style>${css}</style><div id="team">
      <div class="stage" id="t-stage"><canvas id="t-cv"></canvas><div id="t-tags"></div>
        <div class="hud"><span class="pill">${A.length} people · ${on} working</span><span class="pill">${on ? 'Live' : 'Nothing is sent until you switch someone on'}</span></div>
        <div class="hint2">Click anyone to see how they're doing · drag to look around</div>
        <aside class="det" id="t-det"></aside></div>
      <div class="ov">
        ${[['Working', on + ' / ' + A.length, on === A.length ? 'everyone is on' : on + ' on, the others ready'], ['Speed to answer', mmss(sp.avg), 'FLASH, average · goal 3 min'], ['Emails sent', n(tot.sent), 'by the whole team'],
          ['Wrote back', n(tot.rep), pct(tot.rep, tot.sent) + ' of emails'], ['Positive answers', n(tot.good), pct(tot.good, tot.sent) + ' of emails'], ['Calls won', n(tot.bk), 'owners who want to talk']]
          .map(([k, b, p], i) => `<section class="glass${i === 5 ? ' kpi accent' : ''}" style="min-height:0"><i>${k}</i><b>${b}</b><p>${p}</p></section>`).join('')}
        ${evolv ? [['Interested', 'interested', 'owners in conversation'], ['Maybe later', 'maybe', 'to write again one day'], ['Out of office', 'out_of_office', 'to write when they are back'], ['Archive', 'not_interested', 'kept, never written again']]
          .map(([k, b, p]) => `<section class="glass" style="min-height:0"><i>${k} · internal</i><b>${BOX[b] || 0}</b><p>${p}</p></section>`).join('') : ''}
      </div>
      <div class="roster">${A.map(a => { const s = S[a.id], L = LOOK[a.id] || {};
        return `<section class="glass card" data-a="${a.id}"><div class="ct"><div class="av" style="background:${hex(L.shirt || 0xe42b0c)}">${esc(a.name[0])}</div>
          <div><h4>${esc(a.name)}</h4><div class="rl">${esc(a.role)}</div></div><div style="margin-left:auto">${ring(s.score, 40)}</div></div>
          <div class="now">${esc(nowLine(a))}</div>
          <div class="mx">${nums(a).slice(0, 4).map(([k, v]) => `<div><b>${esc(typeof v === 'number' ? n(v) : v)}</b><i>${esc(k)}</i></div>`).join('')}</div>
          <div class="tm-bar"><span style="width:${s.score || 0}%"></span></div></section>` }).join('')}</div>
      <section class="glass panel" style="padding:16px 18px"><h3 style="font-weight:500;margin-bottom:4px">Performance ranking</h3>
        <p class="tn" style="margin-bottom:12px">Score out of 100: half owners who write back (goal 10% of emails), half calls won (goal 3%). Starts with each person's first email. FLASH is scored on speed: answers sent within 3 minutes. CORA${evolv ? ' and NOAH write' : ' writes'} to no owner, so no score.</p>
        <div style="overflow-x:auto"><table class="lb"><thead><tr><th>#</th><th>Person</th><th>Sent</th><th class="hm">Wrote back</th><th class="hm">Answer rate</th><th>Positive</th><th class="hm">Positive rate</th><th>Calls</th><th>Score</th></tr></thead>
        <tbody>${rank.map((a, i) => { const s = S[a.id], no = ['cora', 'noah'].includes(a.id), x = v => no ? '—' : v;
          return `<tr data-a="${a.id}"><td>${s.score == null ? '—' : i + 1}</td><td><b>${esc(a.name)}</b> <span style="color:var(--mute)">· ${esc(a.role)}</span></td><td>${x(n(s.sent))}</td><td class="hm">${x(n(s.replies))}</td><td class="hm">${x(pct(s.replies, s.sent))}</td><td>${x(n(s.good))}</td><td class="hm">${x(pct(s.good, s.sent))}</td><td>${x(n(s.booked))}</td><td>${s.score ?? '—'}</td></tr>` }).join('')}</tbody></table></div></section>
      ${PLAN.length ? `<p class="tn">Planned, not needed now: ${PLAN.map(a => esc(a.name) + ' (' + esc(a.role.toLowerCase()) + ')').join(' · ')}</p>` : ''}
    </div>`;
    v.querySelectorAll('[data-a]').forEach(e => e.onclick = () => { focus(e.dataset.a); document.getElementById('t-stage').scrollIntoView({behavior: 'smooth', block: 'start'}) });
    await world();
  }

  function perf(a) {
    const q = speed(a.id), s = S[a.id], st = stat(a.id), no = ['cora', 'noah'].includes(a.id), p = problems(a.id), who = x => esc(x.who || 'Everyone');
    const head = fast(a) ? `<div class="k">How fast he answers</div><div class="tm-ring">${ring(q.in3)}<p>${q.n ? `${q.in3}% of answers went out within 3 minutes of the owner writing.` : 'Starts with his first answer.'}</p></div>${q.n ? speedChart(q.e) : ''}<div style="height:12px"></div>`
      : `<div class="k">Numbers</div>${no ? '' : `<div class="tm-ring" style="margin-bottom:12px">${ring(s.score)}<p>${s.score == null ? 'No emails yet. The score starts with the first one.' : `${pct(s.replies, s.sent)} of emails got an answer (goal 10%) · ${pct(s.booked, s.sent)} became a call (goal 3%).`}</p></div>`}`;
    const last = a.id === 'cora' ? EV.filter(x => x.kind === 'sorted').slice(0, 8).map(x => ({x, t: KIND[x.reason] || x.reason, at: x.at})) : st.e.filter(x => x.replied_at).sort((x, y) => y.replied_at.localeCompare(x.replied_at)).slice(0, 8).map(x => ({x, t: KIND[x.reply_kind] || 'answered', at: x.replied_at}));
    return head + grid(nums(a))
      + (a.id === 'noah' || (a.id === 'cora' && !evolv) ? '' : `<div class="k">${a.id === 'cora' ? 'Last replies she sorted' : 'Last answers to ' + esc(a.name)}</div><div class="desk">${last.length ? last.map(({x, t, at}) => `<div><span>${who(x)}<br><small style="color:var(--mute)">${esc(t)}</small></span><em>${day(at)}</em></div>`).join('') : '<p class="none">None yet.</p>'}</div>`)
      + (evolv && a.id !== 'cora' ? `<div class="k">${a.id === 'noah' ? 'What he caught' : 'Problems'} · only Evolv sees this</div><div class="desk">${p.length ? p.slice(0, 10).map(x => `<div><span>${a.id === 'noah' ? esc((x.agent || '').toUpperCase()) + ' · ' : ''}${who(x)}<br><small style="color:var(--mute)">${esc(x.reason || '')}</small></span><em>${day(x.at)}</em></div>`).join('') : '<p class="none">None so far.</p>'}</div>` : '');
  }

  function detail(a) {
    const s = S[a.id], d = DESK[a.id] || [], mx = Math.max(1, ...s.days);
    const spark = `<svg viewBox="0 0 300 54" width="100%" height="54" preserveAspectRatio="none">${s.days.map((x, i) => `<rect x="${i * 10 + 1}" y="${50 - 46 * x / mx}" width="8" height="${Math.max(1.5, 46 * x / mx)}" rx="2" fill="${x ? 'var(--sig)' : 'rgba(255,255,255,.08)'}"/>`).join('')}</svg>`;
    return `<button class="x" id="t-x">← TEAM</button>
      <div class="tm-n">${esc(a.name)}</div><div class="dr">${esc(a.role)}</div>${status(a)}
      <p class="job">${esc(a.job)}</p>
      <div class="k">How they work</div>
      <div class="flow"><span>Starts</span><div>${esc(a.trigger)}</div><span>Sends</span><div>${esc(a.cadence || '—')}</div><span>Stops</span><div>${esc(a.stops)}</div></div>
      ${perf(a)}
      ${['cora', 'noah'].includes(a.id) ? '' : `<div class="k">Emails sent · last 30 days</div>${spark}`}
      ${['cora', 'noah'].includes(a.id) ? '' : `<div class="k">On the desk now · ${load_(a.id)}</div>
      <div class="desk">${d.length ? d.slice(0, 12).map(x => `<div><span>${esc(cname(x.c))}</span><em>${esc(x.w)}</em></div>`).join('') + (d.length > 12 ? `<p class="none">+ ${d.length - 12} more</p>` : '')
        : `<p class="none">${a.id === 'ray' ? 'Starts with the phone line.' : load_(a.id) ? 'In automatic follow-up.' : 'Nobody right now.'}</p>`}</div>`}`;
  }

  /* ---------- 3D office ---------- */
  function loadThree() {
    if (window.THREE) return Promise.resolve();
    return new Promise((ok, no) => { const s = document.createElement('script'); s.src = THREE_SRC; s.onload = ok; s.onerror = () => no(new Error('3D engine failed to load')); document.head.appendChild(s) });
  }

  async function world() {
    const cv = document.getElementById('t-cv'), stage = document.getElementById('t-stage');
    try { await loadThree() } catch (e) { cv.replaceWith(Object.assign(document.createElement('div'), {className: 'none', style: 'padding:40px', textContent: e.message})); return }
    const T = window.THREE; if (T.ColorManagement) T.ColorManagement.legacyMode = false;  // hex colours are sRGB
    const R = new T.WebGLRenderer({canvas: cv, antialias: true, alpha: false});
    R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
    R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = .95;
    const scene = new T.Scene(); scene.background = new T.Color(0x0d0b0a); scene.fog = new T.Fog(0x0d0b0a, 16, 34);
    const cam = new T.PerspectiveCamera(38, 1, .1, 100);
    const M = (c, o = {}) => new T.MeshStandardMaterial({color: c, flatShading: true, roughness: .78, metalness: .02, ...o});
    const box = (w, h, d, m, x = 0, y = 0, z = 0, p = scene) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; p.add(b); return b };
    const cyl = (rt, rb, h, seg, m, x = 0, y = 0, z = 0, p = scene) => { const b = new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; p.add(b); return b };

    // lights: warm key, red rim, soft fill
    scene.add(new T.HemisphereLight(0xffe4cf, 0x1a0e0a, .7));
    const key = new T.DirectionalLight(0xffe1c4, 1.25); key.position.set(5, 11, 8); key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, {left: -12, right: 12, top: 10, bottom: -6}); key.shadow.bias = -.0004; scene.add(key);
    const rim = new T.PointLight(0xe42b0c, 2.2, 22); rim.position.set(-6, 4.5, -5); scene.add(rim);
    const amb = new T.PointLight(0xff8a3d, 1.1, 18); amb.position.set(7, 3.5, -3); scene.add(amb);

    // room
    const floor = box(30, .2, 22, M(0x1d1714), 0, -.1, 0); floor.castShadow = false;
    const grid = new T.GridHelper(30, 30, 0x3a2219, 0x261a15); grid.position.y = .01; scene.add(grid);
    box(30, 9, .3, M(0x16110f), 0, 4.4, -8.5).castShadow = false;            // back wall
    box(.3, 9, 22, M(0x130f0d), -15, 4.4, 0).castShadow = false;             // side wall
    for (let i = 0; i < 5; i++) {                                              // window strip with Austin dusk
      box(3.6, 3.2, .05, M(0x2a130b, {emissive: 0xff6a2a, emissiveIntensity: .16 - i * .015}), -9.6 + i * 4.8, 4.8, -8.33);
      box(.12, 3.4, .1, M(0x0a0808), -7.75 + i * 4.8, 4.8, -8.3);
    }
    // the N on the wall
    const sig = M(0xe42b0c, {emissive: 0xe42b0c, emissiveIntensity: .9});
    box(.22, 1.4, .1, sig, 9.2, 5.1, -8.28); box(.22, 1.4, .1, sig, 10.1, 5.1, -8.28); const dg = box(.22, 1.62, .1, sig, 9.65, 5.1, -8.28); dg.rotation.z = .58;
    box(3.2, .03, .03, M(0xff8a3d, {emissive: 0xff8a3d, emissiveIntensity: .8}), 9.65, 4.1, -8.28);
    // rug
    box(14, .02, 7.5, M(0x2b1a14), 0, .01, .6).castShadow = false;
    // ceiling lamps
    for (const x of [-6, 0, 6]) { cyl(.02, .02, 2.6, 4, M(0x111111), x, 7.7, -1.5); const sh = cyl(.35, .7, .45, 8, M(0x1a1515), x, 6.3, -1.5);
      cyl(.5, .5, .02, 8, M(0xffd8b0, {emissive: 0xffc38a, emissiveIntensity: 1.4}), x, 6.07, -1.5); sh.castShadow = false }
    // plants (low-poly pots)
    const plant = (x, z, s = 1) => { cyl(.32 * s, .25 * s, .55 * s, 7, M(0xe9ddd0), x, .27 * s, z);
      for (let i = 0; i < 4; i++) { const l = new T.Mesh(new T.IcosahedronGeometry(.42 * s - i * .05, 0), M([0x3f5b3a, 0x4b6b42, 0x34502f][i % 3])); l.position.set(x + Math.sin(i * 2) * .15, (.8 + i * .32) * s, z + Math.cos(i * 2) * .15); l.castShadow = true; scene.add(l) } };
    plant(-13, -6.5, 1.3); plant(13, -6.5, 1.1); plant(-13, 4, 1); plant(12.6, 3.5, 1.2);
    // sofa + coffee bar for life
    box(3.4, .55, 1.1, M(0x2c2523), -11, .45, -1.8); box(3.4, .8, .3, M(0x2c2523), -11, .95, -2.25); box(1.2, .25, .5, M(0xe42b0c), -11.6, .85, -1.75);
    box(2.6, 1.1, .8, M(0x231d1b), 11.2, .55, -6.6); cyl(.2, .2, .45, 8, M(0x8e8882, {metalness: .5, roughness: .3}), 10.6, 1.33, -6.6);

    // desks: rows of 4
    const ids = A.map(a => a.id), spots = ids.map((_, i) => ({x: -6.6 + (i % 4) * 4.4, z: -3.2 + Math.floor(i / 4) * 4.8}));
    const wood = M(0x3a2c24), leg = M(0x141212), scr = M(0x1a120e, {emissive: 0xff8a3d, emissiveIntensity: .55});
    spots.forEach(({x, z}, i) => {
      box(2.6, .1, 1.2, wood, x, 1.05, z - .55); for (const dx of [-1.2, 1.2]) box(.08, 1, 1.1, leg, x + dx, .52, z - .55);
      box(1.3, .78, .06, M(0x0e0c0b), x - .15, 1.62, z - .95); const s = box(1.2, .68, .02, scr, x - .15, 1.62, z - .91); s.castShadow = false;
      box(.1, .3, .1, leg, x - .15, 1.2, z - .97); box(.7, .03, .25, M(0x2a2523), x - .15, 1.12, z - .45);
      if (!['milo', 'jada', 'nadia', 'dex'].includes(ids[i])) cyl(.06, .05, .14, 7, M(0xe9ddd0), x + .85, 1.17, z - .5);  // mug on desk
      if (!['milo', 'dex'].includes(ids[i])) return;
      const ch = new T.Group(); ch.position.set(x + .9, 0, z - .1); scene.add(ch);  // chair pushed aside (nobody sitting)
      box(.6, .1, .6, M(0x231d1b), 0, .62, 0, ch); box(.6, .7, .08, M(0x231d1b), 0, 1, -.28, ch); cyl(.04, .04, .55, 6, leg, 0, .32, 0, ch); ch.rotation.y = .5;
    });

    // personal desk stuff, so no two desks look alike
    const FX = [], paper = M(0xf3efeb), ink = M(0x111010);
    function decor(id, x, z) {
      const top = 1.1, mesh = (geo, m, px, py, pz) => { const o = new T.Mesh(geo, m); o.position.set(px, py, pz); o.castShadow = true; scene.add(o); return o };
      const plant = (px, pz, h) => { cyl(.1, .08, .18, 7, M(0xe9ddd0), px, top + .09, pz); mesh(new T.IcosahedronGeometry(h, 0), M(0x4f6b3c, {flatShading: true}), px, top + .18 + h * .8, pz) };
      const deskPhone = (px, pz) => { box(.26, .06, .2, ink, px, top + .03, pz); const hs = box(.24, .05, .07, M(0x1f1b19), px, top + .09, pz - .05); hs.rotation.z = .05;
        const led = box(.03, .015, .03, M(0x330000, {emissive: 0xe42b0c, emissiveIntensity: 0}), px + .09, top + .065, pz + .06); return led };
      if (id === 'flash') {                                             // two screens + headset: lives on the keyboard
        box(1.0, .62, .06, M(0x0e0c0b), x + .95, 1.6, z - .85).rotation.y = -.4; const s2 = box(.92, .54, .02, scr, x + .935, 1.6, z - .815); s2.rotation.y = -.4; s2.castShadow = false;
        mesh(new T.TorusGeometry(.1, .022, 6, 14, Math.PI), ink, x + .8, top + .02, z - .35).rotation.x = -Math.PI / 2;
      } else if (id === 'reva') {                                       // notebook, pen, sticky notes on the screen
        box(.3, .02, .4, paper, x + .5, top + .01, z - .3).rotation.y = .3; cyl(.012, .012, .26, 5, M(0xe42b0c), x + .58, top + .03, z - .3).rotation.z = Math.PI / 2;
        [[0xffc38a, -.62, 1.88], [0xff8a3d, -.62, 1.76], [0xffc38a, .32, 1.92]].forEach(([c, dx, y]) => box(.1, .1, .01, M(c), x - .15 + dx, y, z - .9));
      } else if (id === 'nadia') {                                      // stack of books + plant
        [[0x8e1d0b, .05], [0xffc38a, -.1], [0x55504c, .15]].forEach(([c, r], k) => box(.36, .07, .26, M(c), x + .55, top + .035 + k * .07, z - .55).rotation.y = r);
        plant(x + 1.0, z - .95, .17);
      } else if (id === 'tess') {                                       // desk calendar + phone
        const cal = new T.Group(); cal.position.set(x + .55, top, z - .35); scene.add(cal);
        for (const sgn of [-1, 1]) { const pnl = box(.26, .2, .01, paper, 0, .09, sgn * .04, cal); pnl.rotation.x = sgn * .35 } box(.27, .05, .02, M(0xe42b0c), 0, .2, 0, cal);
        deskPhone(x + .95, z - .7);
      } else if (id === 'milo') {                                       // alarm clock + thermos
        const clock = cyl(.1, .1, .07, 10, M(0xe42b0c), x + .6, top + .11, z - .6); clock.rotation.x = Math.PI / 2; cyl(.08, .08, .075, 10, paper, x + .6, top + .11, z - .6).rotation.x = Math.PI / 2;
        cyl(.06, .06, .3, 8, M(0x55504c), x + .95, top + .15, z - .8);
      } else if (id === 'dex') {                                        // paper stacks, tray, archive box under the desk
        [[.5, .2], [.75, .12], [1.0, .26]].forEach(([dx, h]) => box(.26, h, .34, paper, x + dx, top + h / 2, z - .45).rotation.y = (dx - .7) * .3);
        box(.36, .05, .28, M(0xff8a3d), x + .7, top + .025, z - .9); box(.55, .38, .42, M(0xb85a1e), x + .6, .19, z - .6);
      } else if (id === 'jada') {                                       // flowers, a gift, a framed photo
        cyl(.06, .08, .22, 7, M(0xe9ddd0), x + .95, top + .11, z - .75);
        [[0xe42b0c, 0, .0], [0xffc38a, .06, .05], [0xff8a3d, -.06, -.03]].forEach(([c, dx, dz]) => mesh(new T.IcosahedronGeometry(.055, 0), M(c, {flatShading: true}), x + .95 + dx, top + .3, z - .75 + dz));
        box(.22, .18, .22, M(0xff8a3d), x + .55, top + .09, z - .35); box(.23, .03, .05, M(0xffc38a), x + .55, top + .19, z - .35); box(.05, .03, .23, M(0xffc38a), x + .55, top + .19, z - .35);
        const fr = box(.2, .16, .02, M(0x1f1b19), x + .45, top + .1, z - .85); fr.rotation.x = -.2; box(.16, .12, .01, M(0xffc38a), x + .45, top + .1, z - .84).rotation.x = -.2;
      } else if (id === 'ray') {                                        // ringing desk phone + headset
        const led = deskPhone(x + .6, z - .4); FX.push(t => { led.material.emissiveIntensity = Math.sin(t * 7) > .2 ? 2.2 : 0 });
        mesh(new T.TorusGeometry(.1, .022, 6, 14, Math.PI), ink, x + 1.0, top + .02, z - .8).rotation.x = -Math.PI / 2;
      }
    }
    spots.forEach(({x, z}, i) => decor(ids[i], x, z));

    // people
    const P = [];
    // office chair (5-star base); the seat tilts back for people leaning back
    const chair = (cx, cz, ry, tilt = 0) => { const c = new T.Group(); c.position.set(cx, 0, cz); c.rotation.y = ry; scene.add(c);
      cyl(.04, .04, .42, 6, leg, 0, .23, 0, c); for (let k = 0; k < 5; k++) { const sp = box(.34, .04, .06, leg, Math.cos(k * 1.257) * .15, .04, Math.sin(k * 1.257) * .15, c); sp.rotation.y = -k * 1.257 }
      const st = new T.Group(); st.position.y = .47; st.rotation.x = tilt; c.add(st);
      box(.6, .08, .6, M(0x231d1b), 0, 0, .08, st); box(.6, .72, .08, M(0x231d1b), 0, .42, -.24, st);
      const ph = Math.random() * 6; FX.push(t => { c.rotation.y = ry + Math.sin(t * .35 + ph) * .05 }); return c };
    const LEG = (g, hr, kr, hl = hr, kl = kr, spread = 0) => { const L = g.userData.legs; L.r.h.rotation.set(hr, 0, -spread); L.r.k.rotation.x = kr; L.l.h.rotation.set(hl, 0, spread); L.l.k.rotation.x = kl };
    // sit someone on a chair; tilt < 0 = leaning back. Hips stay on the seat, thighs level.
    const seat = (g, cx, cz, ry, tilt = 0) => { const c = chair(cx, cz, ry, tilt); c.add(g); g.rotation.order = 'YXZ';
      g.position.set(0, .55 - .93 * Math.cos(tilt), -.93 * Math.sin(tilt) + .02); g.rotation.x = tilt; const hip = -Math.PI / 2 - tilt; LEG(g, hip, Math.PI / 2); return hip };
    function place(id, g, x, z) {
      if (['flash', 'scout', 'echo', 'argo'].includes(id)) seat(g, x - .15, z + .12, Math.PI - .2);                                    // at the keyboard
      else if (id === 'reva') { const h = seat(g, x - 1.0, z + .55, -1.2, -.12); LEG(g, h, Math.PI / 2, h + .18, Math.PI / 2 - .4, .06) }   // swivelled out, writing
      else if (id === 'nadia') { seat(g, x - 1.45, z + .2, Math.PI - .9, -.35); LEG(g, -1.92, 0, -1.86, .08, .03) }  // feet up on the desk, reading
      else if (id === 'tess' || id === 'cora') seat(g, x - .5, z + .6, Math.PI + .6, -.08);                             // turned to the screen, tablet
      else if (id === 'milo') { scene.add(g); g.rotation.order = 'YXZ'; g.position.set(x + 1.0, 1.2 - .93, z - .3); g.rotation.y = 1.35;  // sitting on the desk corner
        LEG(g, -Math.PI / 2 + .2, Math.PI / 2 - .15, -Math.PI / 2 + .05, Math.PI / 2 + .25, .05) }
      else if (id === 'dex') { scene.add(g); g.position.set(x + 1.65, 0, z + .4); g.rotation.y = -2.35 }  // bringing files to his desk
      else if (id === 'jada') seat(g, x + 1.0, z + .6, Math.PI / 2 - .15, -.05);                       // turned to wave at RAY
      else if (id === 'ray') { const h = seat(g, x - .35, z + .55, Math.PI - 1.0, -.22); LEG(g, h, Math.PI / 2, h + .25, Math.PI / 2 - .55, .1) }  // leaning back on the phone
      else { scene.add(g); g.position.set(x - .9, 0, z + .35) }
    }
    A.forEach((a, i) => { const g = person(T, M, box, cyl, LOOK[a.id] || LOOK.flash, a.gender, ACT[a.id] || 'idle');
      place(a.id, g, spots[i].x, spots[i].z); Object.assign(g.userData, {id: a.id, base: g.rotation.y, y0: g.position.y, ph: i * 1.3, keep: true}); P.push(g);
      scene.updateMatrixWorld(true); const w = new T.Vector3(); g.userData.legs.r.h.getWorldPosition(w);
      const halo = new T.Mesh(new T.RingGeometry(.45, .55, 28), new T.MeshBasicMaterial({color: 0xe42b0c, transparent: true, opacity: 0})); halo.rotation.x = -Math.PI / 2; halo.position.set(w.x, .03, w.z); scene.add(halo); g.userData.halo = halo });

    // name tags
    const tags = document.getElementById('t-tags');
    tags.innerHTML = A.map(a => `<div class="tag${a.active ? ' on' : ''}" data-t="${a.id}"><b>${esc(a.name)}</b><i>${esc(a.role)}</i></div>`).join('');
    tags.querySelectorAll('.tag').forEach(t => t.onclick = () => focus(t.dataset.t));

    // camera rig
    const HOME = {p: A.length > 8 ? new T.Vector3(0, 8.6, 17.5) : new T.Vector3(0, 5.2, 12.5), t: A.length > 8 ? new T.Vector3(0, .6, .6) : new T.Vector3(0, 1.5, -1)};
    const cur = {p: HOME.p.clone(), t: HOME.t.clone()}, goal = {p: HOME.p.clone(), t: HOME.t.clone()};
    let yaw = 0, drag = null, hover = null;
    const ray = new T.Raycaster(), mouse = new T.Vector2();
    const pick = e => { const r = cv.getBoundingClientRect(); mouse.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(mouse, cam);
      const h = ray.intersectObjects(P, true)[0]; if (!h) return null; let o = h.object; while (o && !o.userData.id) o = o.parent; return o };
    cv.addEventListener('pointerdown', e => { drag = {x: e.clientX, yaw, moved: false} });
    const up = e => { if (!drag || !cv.isConnected) return; const moved = drag.moved; drag = null; if (moved) return;
      const o = pick(e); if (o) focus(o.userData.id); else if (sel) focus(null) }; addEventListener('pointerup', up);
    cv.addEventListener('pointermove', e => { if (drag) { const dx = e.clientX - drag.x; if (Math.abs(dx) > 4) drag.moved = true; if (!sel) yaw = Math.max(-.6, Math.min(.6, drag.yaw - dx * .004)); return }
      const o = pick(e); hover = o ? o.userData.id : null; cv.style.cursor = o ? 'pointer' : 'grab' });

    three = {
      go(id) {
        const g = P.find(x => x.userData.id === id);
        if (!g) { goal.p.copy(HOME.p); goal.t.copy(HOME.t); return }
        const w = new T.Vector3(); g.getWorldPosition(w); const side = innerWidth > 700 ? -1.15 : 0;  // keep the person left of the side panel
        goal.t.set(w.x - side * 1.1, 1.25, w.z); goal.p.set(w.x - side * 1.1 + .3, 3.1, w.z + 3.9);  // high enough to clear the front-row monitors
      },
    };

    const size = () => { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; R.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < 700 ? 50 : 38; cam.updateProjectionMatrix() };
    size(); const ro = new ResizeObserver(size); ro.observe(cv);
    const clk = new T.Clock(), v3 = new T.Vector3();
    (function tick() {
      if (!cv.isConnected) { ro.disconnect(); removeEventListener('pointerup', up); R.dispose(); three = null; return }   // page changed: stop the loop
      requestAnimationFrame(tick);
      const dt = Math.min(.1, clk.getDelta()), t = clk.elapsedTime, k = 1 - Math.pow(.0016, dt);
      // home view drifts slowly; yaw from dragging
      if (!sel) { const r = HOME.p.z, a = yaw + Math.sin(t * .12) * .06; goal.p.set(Math.sin(a) * r, HOME.p.y, Math.cos(a) * r) }
      cur.p.lerp(goal.p, Math.min(1, k * 2.4)); cur.t.lerp(goal.t, Math.min(1, k * 2.4)); cam.position.copy(cur.p); cam.lookAt(cur.t);
      for (const g of P) { const u = g.userData, on = u.id === sel || u.id === hover;
        g.position.y = u.y0 + Math.sin(t * 1.6 + u.ph) * .006; g.rotation.y = u.base + Math.sin(t * .5 + u.ph) * (u.keep ? .03 : .08) + (u.id === sel && !u.keep ? -u.base : 0) * .9;
        u.head.rotation.y = Math.sin(t * .7 + u.ph) * (u.look ? .07 : .18); u.head.rotation.x = (u.look || 0) + Math.sin(t * .9 + u.ph) * .04; if (u.anim) u.anim(t + u.ph);
        u.halo.material.opacity += ((on ? .85 : 0) - u.halo.material.opacity) * .15; u.halo.scale.setScalar(1 + Math.sin(t * 3) * .04) }
      for (const f of FX) f(t);
      R.render(scene, cam);
      // tags follow heads
      const W = cv.clientWidth, H = cv.clientHeight;
      const placed = [];  // keep labels from sitting on top of each other
      tags.querySelectorAll('.tag').forEach(el => { const g = P.find(x => x.userData.id === el.dataset.t); if (!g) return; g.userData.head.getWorldPosition(v3); v3.y += .55; v3.project(cam);
        const px = (v3.x * .5 + .5) * W; let py = (-v3.y * .5 + .5) * H; const tw = el.offsetWidth || 120, th = (el.offsetHeight || 34) + 4;
        for (let k = 0; k < 4; k++) { const hit = placed.find(q => Math.abs(q.x - px) < (q.w + tw) / 2 && Math.abs(q.y - py) < th); if (!hit) break; py = hit.y + th }
        placed.push({x: px, y: py, w: tw});
        el.style.transform = `translate(${px}px,${py}px) translate(-50%,-100%)`; el.style.display = v3.z < 1 ? '' : 'none';
        el.classList.toggle('sel', el.dataset.t === hover) });
    })();
  }

  // a low-poly person, ~1.8 tall, standing like the reference: one hand in a pocket, coffee in the other
  // what each person is doing at their desk (small, looping, job-related)
  const ACT = {flash: 'type', reva: 'write', nadia: 'read', tess: 'tablet', milo: 'coffee', dex: 'files', jada: 'wave', ray: 'phone', cora: 'tablet', scout: 'type', noah: 'files', echo: 'type', argo: 'type'};
  function act(T, M, box, cyl, g, r, l, kind, dark) {
    const U = g.userData, set = (arm, ax, az, ex, ez = 0) => { arm.a.rotation.set(ax, 0, az); arm.e.rotation.set(ex, 0, ez) };
    const hold = (arm, ax = -.35, inn = .3, ex = -1.3) => set(arm, ax, -arm.s * inn, ex);
    const board = (w, h, m, y, z, tilt) => { const b = new T.Group(); b.position.set(0, y, z); b.rotation.x = tilt; g.add(b); box(w, .025, h, m, 0, 0, 0, b); return b };
    if (kind === 'type') {                       // at the keyboard
      hold(r, -1.3, .14, -.3); hold(l, -1.3, .14, -.3); U.look = .18;
      U.anim = t => { r.e.rotation.x = -.3 + Math.max(0, Math.sin(t * 15)) * .09; l.e.rotation.x = -.3 + Math.max(0, Math.sin(t * 15 + 1.7)) * .09 };
    } else if (kind === 'write') {               // clipboard + pen
      hold(l, -.35, .32, -1.3); hold(r, -.3, .38, -1.2); U.look = .32;
      const b = board(.3, .4, M(0x3a2c24), 1.36, .43, .55); box(.26, .01, .34, M(0xf3efeb), 0, .018, .01, b);
      cyl(.012, .012, .16, 5, M(0xe42b0c), 0, -.02, .06, r.h).rotation.x = .9;
      U.anim = t => { r.a.rotation.z = -.38 + Math.sin(t * 6) * .05; r.e.rotation.x = -1.2 + Math.sin(t * 9) * .05 };
    } else if (kind === 'read') {                // open book
      hold(r, -.35, .3, -1.35); hold(l, -.35, .3, -1.35); U.look = .34;
      const b = new T.Group(); b.position.set(0, 1.4, .44); b.rotation.x = .75; g.add(b);
      for (const s of [-1, 1]) { const c = box(.19, .02, .27, M(0x8e1d0b), s * .095, 0, 0, b); c.rotation.z = -s * .22; const pg = box(.17, .012, .25, M(0xf3efeb), s * .09, .02, 0, b); pg.rotation.z = -s * .22 }
      U.anim = t => { b.rotation.x = .75 + Math.sin(t * .8) * .04 };
    } else if (kind === 'tablet') {              // checking the calendar on a tablet
      hold(l, -.38, .3, -1.3); hold(r, -.3, .42, -1.15); U.look = .3;
      const b = board(.26, .36, M(0x111010), 1.37, .43, .6); box(.22, .01, .3, M(0x1a120e, {emissive: 0xff8a3d, emissiveIntensity: .7}), 0, .015, 0, b);
      U.anim = t => { r.e.rotation.x = -1.15 - Math.max(0, Math.sin(t * 3.2)) * .12 };
    } else if (kind === 'coffee') {              // sipping a coffee, other hand in the pocket
      hold(r, -.2, .1, -1.4); set(l, .2, l.s * .3, .35, -l.s * .5);
      const c = new T.Group(); c.position.set(0, -.02, .07); r.h.add(c);
      cyl(.075, .058, .2, 8, M(0xc79a6a), 0, .02, 0, c); cyl(.08, .08, .035, 8, dark, 0, .14, 0, c);
      U.anim = t => { const k = Math.pow(Math.max(0, Math.sin(t * .9)), 6); r.a.rotation.x = -.2 - k * .55; r.e.rotation.x = -1.4 - k * .75; U.look = -k * .15;
        c.rotation.x = -(r.a.rotation.x + r.e.rotation.x) };
    } else if (kind === 'files') {               // carrying a pile of folders
      hold(r, -.3, .36, -1.45); hold(l, -.3, .36, -1.45);
      [[0xff8a3d, .02], [0xf3efeb, -.04], [0xb85a1e, .05], [0xffc38a, -.02]].forEach(([c, rot], k) => { const f = box(.38, .045, .28, M(c), 0, 1.36 + k * .05, .36); f.rotation.y = rot; g.add(f) });
    } else if (kind === 'wave') {                // waving, a small gift in the other hand
      set(r, 0, r.s * 2.45, 0); hold(l, -.25, -.05, -1.0);
      box(.14, .14, .14, M(0xff8a3d), 0, -.04, .08, l.h); box(.15, .03, .04, M(0xffc38a), 0, .03, .08, l.h);
      U.anim = t => { r.e.rotation.z = Math.sin(t * 6) * .4 - .15; r.a.rotation.z = r.s * 2.45 + Math.sin(t * 6) * .05 };
    } else if (kind === 'phone') {               // on the phone, free hand talking
      set(r, -.25, r.s * .25, -.35, r.s * 2.75); hold(l, -.25, .1, -1.0);
      box(.05, .17, .09, dark, 0, -.02, .02, r.h);
      U.anim = t => { l.a.rotation.x = -.25 + Math.sin(t * 1.4) * .14; l.e.rotation.x = -1.0 + Math.sin(t * 2.1) * .12; U.look = .05 };
    }
  }

  function person(T, M, box, cyl, L, gender, act_) {
    const g = new T.Group(), f = gender === 'f', skin = M(SKIN), skinD = M(SKIN_D), shirt = M(L.shirt), under = M(L.under), pants = M(L.pants), shoe = M(L.shoe), hair = M(L.hair), dark = M(0x111010);
    const sw = f ? .9 : 1;  // slimmer frame
    // shoes + rolled cuffs
    const legJ = s => { const h = new T.Group(); h.position.set(s * .13 * sw, .93, 0); g.add(h); cyl(.1, .092, .46, 7, pants, 0, -.22, 0, h);
      const k = new T.Group(); k.position.y = -.44; h.add(k); cyl(.09, .095, .3, 7, pants, 0, -.14, 0, k); cyl(.105, .1, .14, 7, pants, 0, -.27, 0, k);
      box(.21, .03, .37, M(0xf3efeb), 0, -.36, .04, k); box(.2, .13, .36, shoe, 0, -.425, .04, k); return {h, k} };
    g.userData.legs = {r: legJ(1), l: legJ(-1)};
    box(.46 * sw, .18, .26, pants, 0, .98, 0, g);                                                // hips
    const torso = cyl(.25 * sw, .23 * sw, .6, 6, under, 0, 1.36, 0, g); torso.scale.z = .62;        // under-shirt
    for (const s of [-1, 1]) { const p = box(.2 * sw, .62, .3, shirt, s * .16 * sw, 1.37, -.005, g); p.rotation.z = s * .04 }  // open shirt panels
    box(.5 * sw, .1, .3, shirt, 0, 1.64, -.01, g);                                              // shoulders/collar
    for (const s of [-1, 1]) { const c = box(.12, .04, .12, shirt, s * .1, 1.71, .1, g); c.rotation.y = s * .5 }
    // arms: shoulder -> elbow -> hand, so people can hold and do things
    const arm = s => { const a = new T.Group(); a.position.set(s * .32 * sw, 1.6, 0); g.add(a); cyl(.085, .08, .3, 6, shirt, 0, -.13, 0, a);
      const e = new T.Group(); e.position.y = -.27; a.add(e); cyl(.062, .055, .34, 6, skin, 0, -.17, 0, e);
      const h = new T.Group(); h.position.y = -.39; e.add(h); box(.1, .12, .1, skinD, 0, 0, .01, h);
      a.rotation.set(.1, 0, s * .14); return {a, e, h, s} };
    const r = arm(1), l = arm(-1);
    act(T, M, box, cyl, g, r, l, act_, dark);
    // neck + head
    cyl(.07, .08, .1, 6, skinD, 0, 1.73, 0, g);
    const head = new T.Group(); head.position.set(0, 1.95, 0); head.scale.setScalar(1.22); g.add(head); g.userData.head = head;
    const hd = cyl(.15, .12, .3, 6, skin, 0, 0, 0, head); hd.scale.z = .95;
    box(.04, .06, .05, skinD, 0, -.01, .145, head);                                                    // nose
    for (const s of [-1, 1]) { box(.035, .03, .02, dark, s * .055, .035, .14, head); box(.05, .07, .04, skinD, s * .15, 0, 0, head);  // eyes, ears
      box(.06, .015, .02, M(L.hair), s * .058, .075, .14, head) }                                       // brows
    if (L.glasses) { for (const s of [-1, 1]) { const fr = box(.085, .06, .012, dark, s * .058, .035, .155, head); fr.material = dark } box(.04, .012, .012, dark, 0, .04, .157, head) }
    if (L.beard) { box(.27, .12, .05, hair, 0, -.1, .1, head); for (const s of [-1, 1]) box(.05, .16, .2, hair, s * .13, -.04, .02, head) }
    if (f) {
      box(.31, .1, .3, hair, 0, .15, -.01, head); box(.31, .2, .08, hair, 0, .02, -.13, head);
      for (const s of [-1, 1]) box(.05, .17, .25, hair, s * .155, .04, -.02, head);
      if (L.style === 'long') box(.3, .45, .09, hair, 0, -.18, -.12, head);
      if (L.style === 'bun') { const b = new T.Mesh(new T.IcosahedronGeometry(.085, 0), hair); b.position.set(0, .2, -.12); b.castShadow = true; head.add(b) }
      if (L.style === 'bob') for (const s of [-1, 1]) box(.06, .2, .26, hair, s * .155, -.09, -.02, head);
    } else if (L.cap) { box(.32, .12, .31, M(L.cap), 0, .16, 0, head); box(.26, .025, .16, M(L.cap), 0, .11, .2, head) }
    else { box(.31, .09, .3, hair, 0, .155, -.005, head); box(.31, .14, .06, hair, 0, .07, -.13, head) }
    return g;
  }

  function focus(id) {
    sel = id || null;
    const stage = document.getElementById('t-stage'), det = document.getElementById('t-det');
    if (!stage) return;
    stage.classList.toggle('zoom', !!sel);
    if (three) three.go(sel);
    if (sel) { const a = A.find(x => x.id === sel); det.innerHTML = detail(a); det.scrollTop = 0; det.querySelector('#t-x').onclick = () => focus(null) }
  }

  return {render};
})();
