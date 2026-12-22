{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = x => x * x * (3 - 2 * x);

/* ---------- content ---------- */
const NUMS = [
  ['98%', 'accuracy on auto-filed tickets', 'December dry run of LDM ticket triage, which filed 74% on its own.'],
  ['4.4 days', 'median time from event to decision', 'Down from 33.9 days. Team result, November snapshot.'],
  ['1.5 s', 'wait to load a reviewer’s picks', 'In LAVA, down from 25–30 seconds.'],
  ['50%+', 'drop in active bug-scan tickets', 'Team result, after rescanning everything older than four weeks.'],
];
const WORK = [
  ['May to December', 'VLM and LLM triage for AEB', 'Wrote the design and helped take it from proof of concept to production. The models read drive-data summaries and images from automatic emergency braking events, then write the label to Polaris. Only predictions with at least 90% confidence are tagged automatically.', '#FFB49A'],
  ['October to December', 'LAVA and LDM ticket triage', 'Moved LDM ticket classification into scheduled LAVA runs that draw on past tickets and send uncertain cases to a person.', '#C9BCFF'],
  ['November to December', 'LAVA rulings for critical drive events', 'Created the review checklist, a shared format for decisions and automatic import of finished reviews, then made LAVA much faster to use.', '#9FE3C4'],
  ['August to December', 'Bug-scanner tickets, automated and audited', 'Built the path from bug scan to SYSINT ticket, with routing, duplicate detection and false-positive labels. Then audited earlier tickets against the current code.', '#FFE3EC'],
  ['All year', 'Coredump triage and weekly report', 'Sent a weekly report to about 60 autonomy engineers. Added stack traces to the dashboard and fixed a version mismatch in the data behind it.', '#FFE07A'],
  ['October to December', 'Triage quality and Tagging Audit dashboards', 'Built the audit, review-queue and accuracy views for the triage team, and coached the team on repeat mistakes.', '#FFB49A'],
];
const INTRO = 'This year I put vision and language models to work on autonomy triage: sorting tickets, labeling events and sending people only the cases that need judgment.';
const nums = `<ul class="nums">${NUMS.map(([b, s, n], i) => `<li style="--i:${i}"><b>${b}</b><strong>${s}</strong><small>${n}</small></li>`).join('')}</ul>`;
const ROLLED = `<p class="t">In 2026, AI takes the first pass</p><p>${INTRO}</p>${nums}
  <div class="roll" id="roll"><div class="sheet" id="sheet"><div><ul>${WORK.map(([w, t, d]) => `<li><h4>${t}</h4><p class="when">${w}</p><p>${d}</p></li>`).join('')}</ul></div></div>
  <button class="tube" type="button" aria-expanded="false" aria-controls="sheet"><span>Unroll the six projects</span></button></div>`;
const POINTER = '<p class="t">2026: AI takes the first pass</p><p>Six projects from this year have <a href="#projects-2026" id="tosep">their own section</a> after my career history.</p>';
$('#separate').innerHTML = `<div class="head"><h2>In 2026, AI takes the first pass</h2><p>${INTRO}</p></div>${nums}
  <div class="cards">${WORK.map(([w, t, d, c]) => `<article class="fold"><div class="leaf"><div class="face" style="--f:${c === '#FFE07A' ? '#fff' : c}"><p class="when">${w}</p><h4>${t}</h4></div><div class="leaf"><div class="face"><p>${d}</p></div></div></div></article>`).join('')}</div>`;

const BUILDS = [
  ['sort', '#C9BCFF', 'AEB true/false-positive triage', '85–90% less manual load', 'A production Python pipeline that classifies true and false positives for perception and planner events. It handles work that once took each person about 70–80 events a day.', [], ['Python', 'SciKit-Learn', 'Pandas', 'REST APIs']],
  ['route', '#FFB49A', 'JIRA issue routing with NLP', 'High-accuracy routing', 'Product spec and proof of concept for assigning autonomy features in JIRA with a DistilBERT model. Issues reach the right owner before an engineer touches them.', [], ['Python', 'DistilBERT', 'SciKit-Learn', 'Tkinter']],
  ['map', '#FFE07A', 'DriveQ', 'Fleet-scale analytics', 'A fleet assignment and management portal on MongoDB and Databricks, covering utilization, coverage and AV performance for weekend drive programs.', ['Sorts triggered log data into its symptoms, on demand or automatically.', 'Finds root causes with rule-based models over an MCAP streaming service, recently joined by VLMs that review camera frames and video.', 'Turns auto-tagged events into new datasets every week.'], ['MongoDB', 'Databricks', 'Python', 'MCAP', 'VLMs']],
  ['dash', '#FFE3EC', 'Executive safety dashboards', 'KPIs leadership can decide on', 'On-road performance and safety KPIs: phantom braking and false-positive AEB per 1,000 miles, lane departures, DTO, disengagements and LCoC acceptance rates.', [], ['Databricks', 'Tableau', 'Streamlit', 'SQL']],
];
$('#pops').innerHTML = BUILDS.map(([a, c, t, m, d, pts, st]) => `<article class="popcard"><div class="popart" style="--c:${c}" aria-hidden="true">${POPS[a]()}</div><div class="poptext"><h3>${t}</h3><p class="m">${m}</p><p>${d}</p>${pts.length ? `<ul>${pts.map(p => `<li>${p}</li>`).join('')}</ul>` : ''}<p class="chips">${st.map(s => `<span>${s}</span>`).join('')}</p></div></article>`).join('');

$('#hang').innerHTML = [
  ['Trading', 'Options Arena Auto-Trader', 'Turns Telegram signals into live options orders through Robinhood MCP, with a staged rollout and risk guards.', 'Python, MCP, Telegram API'],
  ['Trading', '$100K Options Backtest Engine', 'Backtests the arena strategy against real historical options-chain data before a dollar goes live.', 'Python, Pandas, market data APIs'],
  ['Trading', 'Smart Trading Signal Bot', 'A smart-money structure engine with BOS/CHoCH detection, CVD, multi-timeframe analysis and options strategies.', 'Python, TradingView', 'Smart_Trading_Signal_Bot'],
  ['AI agents', 'career-ops AI Pipeline', 'A job-search system on Claude Code: offer scoring, CV generation, portal scanning and batch agents.', 'Node.js, Claude Code, Playwright', 'career-ops'],
  ['Autonomy', 'Sensor Fusion Suite', 'Lidar obstacle detection, radar target generation, an unscented Kalman filter and 3D object tracking.', 'C++, PCL, OpenCV', 'SFND_Lidar_Obstacle_Detection'],
  ['Autonomy', 'Self-Driving Car Projects', 'Advanced lane finding, a CNN traffic-sign classifier and an A* route planner from the nanodegree.', 'Python, TensorFlow, OpenCV', 'CarND-Advanced-Lane-Finding'],
].map(([c, t, d, s, r]) => `<li><p class="cat">${c}</p><h3>${t}</h3><p>${d}</p><p class="st">${s}</p>${r ? `<a href="https://github.com/hariperla/${r}" aria-label="${t} on GitHub">See it on GitHub</a>` : ''}</li>`).join('');

$('#strips').innerHTML = [
  ['Languages', '#FFB49A', 'Python, MATLAB, C and C++, SQL'],
  ['AI and ML', '#FFE07A', 'Pandas, SciKit-Learn, NLP with DistilBERT, model evaluation'],
  ['Data and cloud', '#9FE3C4', 'Databricks, Tableau, Streamlit, MongoDB, AWS'],
  ['Autonomy', '#C9BCFF', 'AEB, ACC and HWA, KPI and metrics design, Polaris, Foxglove, simulation triage'],
  ['Leadership', '#FFE3EC', 'JIRA, Confluence, Agile, program management, executive communication, specs and proofs of concept'],
  ['Also', '#FFF1B8', 'Jenkins, Git, REST APIs, Tkinter, Luau, HIL testing, Stateflow'],
].map(([t, c, s]) => `<div class="strip" style="--c:${c}"><h3>${t}</h3><p>${s}</p></div>`).join('');

$('#toys').innerHTML = TOYS.map(([t, a]) => `<button class="toy" type="button">${svg(180, 180, a)}${t}</button>`).join('');
$$('.toy').forEach(t => t.onclick = () => { t.classList.remove('go'); void t.offsetWidth; t.classList.add('go'); });
$('#rosette').innerHTML = ROSETTE;
$$('.scene').forEach(s => s.innerHTML = SCENES[s.dataset.art]());

/* ---------- opening scene ---------- */
$('#name').innerHTML = (n => 'Hari Charan Perla'.split(' ').map(w => `<span class="w" aria-hidden="true">${[...w].map(l => `<i style="--n:${n++}">${l}</i>`).join('')}</span>`).join(' '))(0);
const hill = (f, c, extra = '', w = 1600, h = 900) => {
  let d = `M-60 ${h + 80}`; for (let x = -60; x <= w + 60; x += 20) d += `L${x} ${f(x).toFixed(1)}`; d += `L${w + 60} ${h + 80}Z`;
  return `<svg class="hill" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMax slice"><path d="${d}" transform="translate(7 -13)" fill="${INK}" opacity=".07"/><path d="${d}" transform="translate(4 -6)" fill="${INK}" opacity=".09"/>${extra.split('|')[0]}<path d="${d}" fill="${c}" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>${extra.split('|')[1] || ''}</svg>`;
};
const road = x => 752 + 22 * Math.sin(x / 210 + 1) + 10 * Math.sin(x / 97);
const f1 = x => 590 + 44 * Math.sin(x / 190) + 18 * Math.sin(x / 71), f2 = x => 652 + 34 * Math.sin(x / 230 + 2), f3 = x => 700 + 30 * Math.sin(x / 170 + 4), f5 = x => 838 + 20 * Math.sin(x / 150 + 2);
let roadD = ''; for (let x = -60; x <= 1660; x += 20) roadD += `${x < 0 && !roadD ? 'M' : 'L'}${x} ${(road(x) + 34).toFixed(1)}`;
const LAYERS = [
  [.10, hill(f1, '#E9E2FF')],
  [.24, hill(f2, '#C9BCFF', [[250, 60, 66, '#fff', '#C2185B'], [318, 48, 48, '#FFE3EC', '#E5484D'], [600, 54, 60, '#FFF1B8', '#C2185B'], [662, 70, 92, '#fff', '#E5484D'], [890, 58, 64, '#FFE4D6', '#C2185B'], [956, 46, 44, '#fff', '#FF9F1C'], [1210, 66, 80, '#fff', '#E5484D'], [1284, 52, 54, '#FFF1B8', '#C2185B']].map(([x, w, h, c, r]) => house(x, f2(x + w / 2) + 16, w, h, c, r)).join(''))],
  [.42, hill(f3, '#FFB49A', [[120, .8], [440, .9], [505, .65], [775, .72], [1090, .9], [1420, .8], [1480, .6]].map(([x, s]) => tree(x, f3(x) + 6, s)).join(''))],
  [.8, hill(road, '#9FE3C4', palm(700, road(700) + 8, .9) + palm(960, road(960) + 8, 1.1) + palm(180, road(180) + 8, 1.15) + palm(1380, road(1380) + 8, 1) + `|<path d="${roadD}" fill="none" stroke="#fff" stroke-width="40"/><path d="${roadD}" fill="none" stroke="#4A4163" stroke-width="33"/><path d="${roadD}" fill="none" stroke="#FFE07A" stroke-width="3" stroke-dasharray="22 20"/>`), 'truck'],
  [1.5, hill(f5, '#1E7A52', [40, 112, 178, 260, 372, 470, 566, 610, 668, 742, 800, 862, 930, 1010, 1100, 1190, 1296, 1370, 1452, 1530, 1590].map((x, i) => `<path d="M${x} ${f5(x) + 30}Q${x + 6} ${f5(x)} ${x} ${f5(x) - 24}" stroke="#1E5A40" stroke-width="5" fill="none"/>` + marigold(x, f5(x) - 18 - (i * 37 % 26), 26 + (i * 13 % 14), [0, 1, 0, 2, 1, 3][i % 6])).join('') + '|')],
];
$('#layers').innerHTML = LAYERS.map(([k, s, t], i) => `<div class="layer"><div class="pop" style="--i:${i}">${s}${t ? '<div class="rig" id="rig"></div>' : ''}</div></div>`).join('');
const layers = $$('.layer');

$('#clouds').innerHTML = [[4, 40, 190, 0], [58, 15, 150, 5], [78, 47, 210, 9], [38, 52, 130, 3]].map(([x, y, w, d]) => `<div class="cloud" style="left:${x}%;top:${y}%;animation-delay:-${d}s">${cloudArt(w)}</div>`).join('');

/* kites with tails that ripple */
const KC = [['#C2185B', '#FF9F1C', '#FFC93C', '#E5484D'], ['#1E7A52', '#9FE3C4', '#FFE07A', '#3FA377'], ['#7C67D6', '#C9BCFF', '#FFB49A', '#E5487D']];
const kiteMk = k => `<g class="kb">${kiteArt(...KC[k])}</g><path class="tl" fill="none" stroke="#C2185B" stroke-width="3"/>${KC[k].map(c => `<g class="bw">${bow(c)}</g>`).join('')}`;
const KITES = [[74, 30, 1, 0], [90, 13, .62, 1], [57, 45, .5, 2]];
$('#kites').innerHTML = KITES.map(([x, y, s, k]) => `<div class="kite" style="left:${x}%;top:${y}%"><svg width="1" height="1"><g>${kiteMk(k)}</g></svg></div>`).join('');
$('#rig').innerHTML = `<svg width="1" height="1"><path id="tow" fill="none" stroke="${INK}" stroke-opacity=".55" stroke-width="2"/><g id="tk">${truckArt()}</g><g id="towk">${kiteMk(0)}</g></svg>`;
const tail = (root, t, len = 150, wind = 0) => {
  let d = 'M0 80'; const P = [];
  for (let i = 1; i <= 10; i++) { const u = i / 10, x = Math.sin(t * 2.6 - u * 5) * 26 * u - wind * u * u * 70, y = 80 + len * u; d += `L${x.toFixed(1)} ${y.toFixed(1)}`; P.push([x, y]); }
  root.tl.setAttribute('d', d);
  root.bw.forEach((b, i) => { const p = P[i * 2 + 2]; b.setAttribute('transform', `translate(${p[0].toFixed(1)} ${p[1].toFixed(1)}) rotate(${(Math.sin(t * 2.6 - i) * 30).toFixed(1)})`); });
};
const parts = r => ({ r, tl: $('.tl', r), bw: $$('.bw', r) });
if (innerWidth < 801) { const k = $$('.kite'); k[0].style.cssText = 'left:86%;top:31.5%'; k[1].remove(); k[2].remove(); }
const kites = $$('.kite').map((e, i) => ({ e, ...parts(e), g: $('svg>g', e), s: KITES[i][2], p: i * 2.1 }));
const rig = $('#rig'), tow = $('#tow'), tk = $('#tk'), towk = { ...parts($('#towk')) }, spokes = $$('.sp', tk);

/* ---------- things sized to the window ---------- */
let W, H, S, phone;
const garland = () => {
  const n = Math.max(2, Math.round(W / 270)), sw = W / n; let o = '';
  for (let i = 0; i < n; i++) {
    const x0 = i * sw, dip = 46, m = 11; let a = '';
    for (let j = 0; j <= m; j++) { const u = j / m; a += marigold(x0 + u * sw, 12 + dip * 4 * u * (1 - u), j % 2 ? 11 : 13.5, j % 4 === 2 ? 2 : j % 2); }
    let l = ''; for (const u of [.25, .5, .75]) l += mango(x0 + u * sw, 16 + dip * 4 * u * (1 - u), .62, (u - .5) * -20);
    o += `<g class="swag" style="animation-delay:${-i * .8}s">${l}${a}</g>`;
  }
  for (let i = 0; i <= n; i++) o += `<g class="swag" style="animation-delay:${-i * .5}s">${mango(i * sw, 40, .8)}${marigold(i * sw, 14, 17, 3)}${marigold(i * sw, 38, 12, 1)}</g>`;
  $('#garland').innerHTML = `<svg width="${W}" height="180">${o}</svg>`;
};
const edgeD = (kind, h, y, off) => {
  let d = `M-80 ${h}V${y}`; const st = kind === 'wave' ? Math.max(190, W / 5) : kind === 'scallop' ? 46 : 34;
  for (let x = -80; x < W + 80; x += st) d += kind === 'wave' ? `q${st / 4} ${-22 - off} ${st / 2} 0t${st / 2} 0` : kind === 'scallop' ? `a${st / 2} ${st / 2.3} 0 0 1 ${st} 0` : `l${st / 2} ${-st * .62}l${st / 2} ${st * .62}`;
  return d + `V${h}Z`;
};
const edges = [];
const drawEdges = () => {
  edges.length = 0;
  $$('[data-edge]').forEach(s => {
    let e = $(':scope>.edge', s); if (!e) { e = document.createElement('div'); e.className = 'edge'; e.setAttribute('aria-hidden', 'true'); s.prepend(e); }
    const [c, a, b] = s.dataset.c.split(','), k = s.dataset.edge, h = phone ? 96 : 128;
    e.innerHTML = `<svg viewBox="0 0 ${W} ${h}" height="${h}">${[[b, h - 60, 12], [a, h - 36, 6], [c, h - 12, 0]].map(([f, y, o]) => `<g class="ed">${paper(edgeD(k, h + 10, y, o), f, 4, -6, .1)}</g>`).join('')}</svg>`;
    edges.push({ s, g: $$('.ed', e) });
  });
};
const ground = () => {
  const h = 330, w = 1600, a = x => 178 + 26 * Math.sin(x / 200), b = x => 256 + 16 * Math.sin(x / 160 + 2);
  $('#ground').innerHTML = hill(a, '#9FE3C4', [90, 250, 560, 1040, 1330, 1500].map((x, i) => (i % 2 ? palm : tree)(x, a(x) + 6, i % 2 ? .72 : .85)).join(''), w, h) + hill(b, '#1E5A40', Array.from({ length: 24 }, (_, i) => marigold(i * 70 + 10, b(i * 70) - 6 - (i * 31 % 22), 24 + (i * 17 % 14), [0, 1, 3, 0, 2, 1][i % 6])).join(''), w, h);
};
$('.envfront').innerHTML = `<svg viewBox="0 0 640 210" preserveAspectRatio="none">${paper('M0 0L330 130L0 210Z', '#E5484D', 3, 4)}${paper('M640 0L310 130L640 210Z', '#E5484D', -3, 4)}${paper('M0 214L290 92Q320 78 350 92L640 214Z', '#C2185B', 0, -6)}</svg>`;

/* the kite string that threads through the career */
const strEl = $('#string'), tl = $('#timeline'); let strLen = 0, strP, strK;
const string = () => {
  const w = tl.clientWidth, h = tl.clientHeight, R = tl.getBoundingClientRect().top;
  let d = `M${w * .5} 10`, px = w * .5, py = 10;
  $$('.job').forEach((j, i) => { const r = j.getBoundingClientRect(), y = r.top - R; const x = phone ? w * (i % 2 ? .93 : .07) : w * (i % 2 ? .57 : .44), y1 = y + (phone ? 120 : 90); d += `C${px} ${py + (y1 - py) * .5} ${x} ${y1 - (y1 - py) * .5} ${x} ${y1}`; const y2 = y + r.height - 20; if (!phone) { d += `C${x + (i % 2 ? 24 : -24)} ${y1 + (y2 - y1) * .35} ${x + (i % 2 ? -24 : 24)} ${y1 + (y2 - y1) * .65} ${x} ${y2}`; py = y2; } else py = y1; px = x; });
  strEl.innerHTML = `<path d="${d}" fill="none" stroke="#C9BCFF" stroke-width="3" stroke-dasharray="3 9" stroke-linecap="round"/><path id="strp" d="${d}" fill="none" stroke="#C2185B" stroke-width="4" stroke-linecap="round"/><g id="strk"><g transform="scale(${phone ? .34 : .48})">${kiteArt(...KC[1])}</g></g>`;
  strP = $('#strp'); strK = $('#strk'); strLen = strP.getTotalLength(); strP.style.strokeDasharray = strLen;
};

/* ---------- folds ---------- */
const folds = $$('.fold').map(el => {
  const l = $$('.leaf', el); l.forEach(x => { const s = document.createElement('div'); s.className = 'shade'; s.setAttribute('aria-hidden', 'true'); x.firstElementChild.append(s); });
  return { el, l, sh: l.map(x => $(':scope>.face>.shade', x)), u: still ? 1 : 0, last: -1 };
});
const setFold = f => {
  if (Math.abs(f.u - f.last) < .0006) return; f.last = f.u;
  const flat = f.u > .998, th = 84 * (1 - f.u);
  f.l.forEach((x, i) => { x.style.transform = flat || !i ? 'none' : `rotateX(${(i === 1 ? -th : i % 2 ? -2 * th : 2 * th).toFixed(2)}deg)`; f.sh[i].style.opacity = flat || !i ? 0 : (i % 2 ? .3 : .1) * Math.sin(th * Math.PI / 180); });
};
const pops = $$('.popcard').map(el => ({ el, a: $('.popart', el), u: still ? 1 : 0, v: 0 }));
const tags = $$('#stats li').map((e, i) => ({ e, a: 0, v: 0, i })), hangs = $$('#hang li').map((e, i) => ({ e, a: 0, v: 0, i }));
const strips = $$('.strip');

/* ---------- the switch ---------- */
const rollup = $('#rollup'), sep = $('#projects-2026');
const setMode = (m, go) => {
  const split = m === 'separate', shade = $(':scope>.shade', rollup);
  rollup.innerHTML = split ? POINTER : ROLLED; if (shade) rollup.append(shade);
  sep.hidden = !split;
  $$('.switch button').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === m));
  if (!split) { const r = $('#roll'), b = $('.tube', r); b.onclick = () => { const o = r.classList.toggle('open'); b.setAttribute('aria-expanded', o); b.firstElementChild.textContent = o ? 'Roll them back up' : 'Unroll the six projects'; if (!o) setTimeout(() => rollup.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' }), 60); }; if (go) setTimeout(() => b.click(), still ? 0 : 700); }
  if (split) folds.filter(f => sep.contains(f.el)).forEach(f => f.u = still ? 1 : 0);
  string();
  if (go) { try { history.replaceState(null, '', '#' + m); } catch { } (split ? sep : rollup).scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' }); }
};

/* ---------- frame ---------- */
const wrap = $('#stagewrap'), hello = $('#hello'), stats = $('#stats'), sun = $('#sun'), kitesEl = $('#kites'), garEl = $('#garland'), clouds = $('#clouds'), letter = $('.letter');
let mx = 0, my = 0, cx = 0, cy = 0, sp = 0, lastY = scrollY, vel = 0, t0 = performance.now(), cvtA = 0, cvtB = 0, beltO = 0;
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX / W - .5; my = e.clientY / H - .5; } }, { passive: true });
const near = (r, m = 200) => r.bottom > -m && r.top < H + m;
const cvt = { a: $('#cvt-a'), b: $('#cvt-b'), p: [$('#belt-s'), $('#belt')], d: $('#belt-d'), el: $('[data-art=cvt]') };
const drawCvt = (t, dt) => {
  const r1 = 57 + 27 * Math.sin(t * .7), r2 = 114 - r1, D = 212, n = (r1 - r2) / D, m = Math.sqrt(1 - n * n), x1 = 134, x2 = 346, y = 184;
  const d = `M${x1 + r1 * n} ${y - r1 * m}L${x2 + r2 * n} ${y - r2 * m}A${r2} ${r2} 0 ${r2 > r1 ? 1 : 0} 1 ${x2 + r2 * n} ${y + r2 * m}L${x1 + r1 * n} ${y + r1 * m}A${r1} ${r1} 0 ${r1 > r2 ? 1 : 0} 1 ${x1 + r1 * n} ${y - r1 * m}Z`;
  cvt.p.forEach(p => p.setAttribute('d', d)); cvt.d.setAttribute('d', d);
  const v = 95 * dt; cvtA += v / r1 * 57.3; cvtB += v / r2 * 57.3; beltO -= v;
  cvt.d.setAttribute('stroke-dashoffset', beltO % 26); cvt.a.setAttribute('transform', `rotate(${cvtA % 360})`); cvt.b.setAttribute('transform', `rotate(${cvtB % 360})`);
};
const swing = (o, dt, push, w = 5) => { o.v += (-o.a * w * w - o.v * 1.5 + push) * dt; o.a = clamp(o.a + o.v * dt, -9, 9); };

const frame = now => {
  const dt = Math.min(.04, (now - t0) / 1000); t0 = now; const t = now / 1000;
  const y = scrollY; vel += ((y - lastY) / Math.max(dt, .008) - vel) * .12; lastY = y;
  cx += (mx - cx) * .06; cy += (my - cy) * .06;
  const wr = wrap.getBoundingClientRect();

  if (wr.bottom > 0) {
    const target = still ? 0 : clamp(-wr.top / Math.max(1, wr.height - H)); sp += (target - sp) * (still ? 1 : 1 - Math.exp(-dt * 11));
    const p = sp;
    if (!still) {
      layers.forEach((l, i) => { const k = LAYERS[i][0]; l.style.transform = `translate3d(${(-cx * 34 * k).toFixed(1)}px,${(p * k * H * .52 - cy * 12 * k).toFixed(1)}px,0) scale(${(1.02 + p * k * 1.15).toFixed(4)})`; });
      const q = clamp(p / .42); hello.style.transform = `translate3d(0,${(-q * H * .3).toFixed(1)}px,0) scale(${(1 + q * .25).toFixed(3)})`; hello.style.opacity = 1 - ease(clamp((p - .08) / .27)); hello.style.visibility = p > .36 ? 'hidden' : 'visible';
      sun.style.transform = `translate3d(${(cx * 14 - p * W * .12).toFixed(1)}px,${(-p * H * .06).toFixed(1)}px,0) scale(${1 + p * .25})`;
      clouds.style.transform = `translate3d(${(-cx * 20).toFixed(1)}px,${(-p * H * .2).toFixed(1)}px,0)`;
      kitesEl.style.transform = `translate3d(${(-cx * 60).toFixed(1)}px,${(-p * H * 1.1 - cy * 26).toFixed(1)}px,0)`;
      garEl.style.transform = `translate3d(0,${(-p * 26).toFixed(1)}px,0)`;
      stats.style.visibility = p > .2 ? 'visible' : 'hidden';
      const h2 = clamp((p - .24) / .2); stats.firstElementChild.style.opacity = h2; stats.lastElementChild.style.opacity = clamp(h2 * 3); stats.firstElementChild.style.transform = `translate3d(0,${(1 - ease(h2)) * 40}px,0)`;
      tags.forEach(o => { const u = clamp((p - .24 - o.i * .06) / .3), e = 1 - (1 - u) ** 3; swing(o, dt, clamp(vel * .05, -90, 90) * (o.i % 2 ? -1 : 1) + Math.sin(t * 1.3 + o.i) * 14, 4); o.e.style.transform = `translate3d(0,${((e - 1) * H * 1.1).toFixed(1)}px,0) rotate(${(o.a * .6).toFixed(2)}deg)`; });
    }
    kites.forEach(k => { const s = k.s * (phone ? .46 : 1) * clamp(H / 800, .8, 1.15); k.e.style.transform = `translate3d(${(Math.sin(t * .6 + k.p) * 16).toFixed(1)}px,${(Math.sin(t * .9 + k.p) * 14).toFixed(1)}px,0) rotate(${(14 + Math.sin(t * .8 + k.p) * 7).toFixed(2)}deg) scale(${s.toFixed(3)})`; tail(k, t + k.p, phone ? 46 : 170, clamp(vel / 1600, -1, 1)); });
    /* pickup towing its kite along the road */
    const half = W / S / 2 + 190, cyc = (half * 2) / (phone ? 62 : 105), u = still ? .56 : ((t + cyc * .4) % cyc) / cyc, x = 800 - half + u * half * 2, yy = road(x) + 26, sl = Math.atan((road(x + 40) - road(x - 40)) / 80) * 57.3;
    rig.style.transform = `translate3d(${(W / 2 + (x - 800) * S).toFixed(1)}px,${(H - (900 - yy) * S).toFixed(1)}px,0) scale(${(S * .84).toFixed(4)})`;
    tk.setAttribute('transform', `rotate(${sl.toFixed(2)}) translate(0 ${Math.sin(t * 14).toFixed(2)})`); spokes.forEach(s => s.setAttribute('transform', `rotate(${(t * 260 % 360).toFixed(1)})`));
    const kx = -150 + Math.sin(t * .9) * 16, ky = -212 + Math.sin(t * 1.4) * 12;
    towk.r.setAttribute('transform', `translate(${kx.toFixed(1)} ${ky.toFixed(1)}) rotate(${(16 + Math.sin(t * 1.1) * 8).toFixed(1)}) scale(.62)`); tail(towk, t * 1.2, 120, 1);
    tow.setAttribute('d', `M-84 -56Q${(kx * .5 - 30).toFixed(1)} ${(ky * .35).toFixed(1)} ${kx.toFixed(1)} ${(ky - 8).toFixed(1)}`);
  }

  if (!still) {
    const rects = folds.map(f => f.el.offsetParent ? f.el.getBoundingClientRect() : null), pr = pops.map(f => f.el.getBoundingClientRect());
    const tr = tl.getBoundingClientRect(), er = edges.map(e => e.s.hidden ? null : e.s.getBoundingClientRect()), kr = strips.map(s => s.getBoundingClientRect()), hr = hangs[0].e.parentNode.getBoundingClientRect(), lr = $('#env').getBoundingClientRect(), cr = cvt.el.getBoundingClientRect();
    folds.forEach((f, i) => { const r = rects[i]; if (!r) return; const g = ease(clamp((H * .97 - r.top) / (H * .5))); if (r.bottom < -400) f.u = 1; else f.u += (g - f.u) * (1 - Math.exp(-dt * 9)); setFold(f); });
    pops.forEach((f, i) => { const r = pr[i]; if (!near(r, 300)) return; const g = clamp((H * .92 - r.top) / (H * .4)); f.v += ((g - f.u) * 70 - f.v * 10) * dt; f.u += f.v * dt; f.a.style.transform = Math.abs(1 - f.u) < .001 && Math.abs(f.v) < .01 ? 'none' : `rotateX(${((1 - f.u) * 86).toFixed(2)}deg)`; });
    edges.forEach((e, i) => { const r = er[i]; if (!r || r.top < -20 || r.top > H + 140) return; const o = (r.top / H - .5); e.g[0].setAttribute('transform', `translate(${(o * 70).toFixed(1)} ${(o * -14).toFixed(1)})`); e.g[1].setAttribute('transform', `translate(${(-o * 60).toFixed(1)} ${(o * -6).toFixed(1)})`); });
    if (near(tr) && strLen) { const u = clamp((H * .62 - tr.top) / tr.height); strP.style.strokeDashoffset = strLen * (1 - u); const q = strP.getPointAtLength(strLen * u), b = strP.getPointAtLength(Math.max(0, strLen * u - 24)); strK.setAttribute('transform', `translate(${q.x.toFixed(1)} ${q.y.toFixed(1)}) rotate(${(180 + (b.x - q.x) * 1.4 + Math.sin(t * 2) * 6).toFixed(1)})`); }
    strips.forEach((s, i) => { const r = kr[i]; if (!near(r, 60)) return; const g = 1 - ease(clamp((H * 1.02 - r.top) / (H * .4))); s.style.transform = `translate3d(${(g * (i % 2 ? 60 : -60)).toFixed(2)}%,0,0) rotate(${(i % 2 ? .7 : -.7) * (1 - g)}deg)`; });
    if (near(hr)) hangs.forEach(o => { swing(o, dt, clamp(vel * .04, -60, 60) * (o.i % 2 ? -1 : 1) + Math.sin(t * 1.5 + o.i * 1.7) * 14, 5); o.e.style.transform = `rotate(${(o.a * .8).toFixed(2)}deg)`; });
    if (near(lr)) { const g = ease(clamp((H * 1.02 - lr.top) / (H * .5))); letter.style.transform = `translate3d(0,${((1 - g) * 46).toFixed(1)}%,0)`; }
    if (near(cr, 0)) drawCvt(t, dt);
    requestAnimationFrame(frame);
  }
};

const size = () => {
  const w = innerWidth === W; W = document.documentElement.clientWidth; H = $('#stage').clientHeight || innerHeight; if (still) H = Math.max(560, innerHeight); S = Math.max(W / 1600, H / 900); phone = W < 801;
  if (!w) { garland(); drawEdges(); } string();
};
ground(); size();
const start = location.hash.slice(1), byHash = start === 'separate' || start === 'rolled-up';
setMode(start === 'separate' ? 'separate' : 'rolled-up', false);
if (byHash) setTimeout(() => { (start === 'separate' ? sep : rollup).scrollIntoView({ behavior: 'auto' }); }, 300);
$$('.switch button').forEach(b => b.onclick = () => { if (b.getAttribute('aria-pressed') !== 'true') setMode(b.dataset.mode, true); });
addEventListener('hashchange', () => { const m = location.hash.slice(1); if ((m === 'separate' || m === 'rolled-up') && $(`[data-mode=${m}]`).getAttribute('aria-pressed') !== 'true') setMode(m, true); });
addEventListener('resize', size);
const ro = new ResizeObserver(string); ro.observe(tl);
const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('off', !e.isIntersecting)), { rootMargin: '100px' });
$$('section,.stage').forEach(s => io.observe(s));
if (still) { folds.forEach(setFold); drawCvt(0, 0); }
requestAnimationFrame(frame);
}
