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
    const cv = document.getElementById('t-cv'), tags = document.getElementById('t-tags');
    try { await loadThree() } catch (e) { cv.replaceWith(Object.assign(document.createElement('div'), {className: 'none', style: 'padding:40px', textContent: e.message})); return }
    const T = window.THREE; if (T.ColorManagement) T.ColorManagement.legacyMode = false;
    tags.innerHTML = A.map(a => `<div class="tag${a.active ? ' on' : ''}" data-t="${a.id}"><b>${esc(a.name)}</b><i>${esc(a.role)}</i></div>`).join('');
    tags.querySelectorAll('.tag').forEach(t => t.onclick = () => focus(t.dataset.t));
    three = CREW.world({T, cv, tags, crew: A, sel: () => sel, focus});
    const pic = CREW.portraits(T, A.map(a => a.id)); document.querySelectorAll('#team .card[data-a] .av').forEach(e => { const id = e.closest('[data-a]').dataset.a; e.textContent = ''; e.classList.add('face'); e.style.background = `url(${pic[id]}) 50% 50%/cover, rgba(255,255,255,.1)` });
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
