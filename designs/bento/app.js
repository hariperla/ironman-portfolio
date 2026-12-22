{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (h) => { const d = document.createElement('template'); d.innerHTML = h.trim(); return d.content.firstElementChild; };
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const EASE = 'cubic-bezier(.3,1.18,.4,1)', SOFT = 'cubic-bezier(.25,.9,.3,1)';
const PLUS = '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M7 1.5V12.5M1.5 7H12.5" stroke="#2B2340" stroke-width="2.6" stroke-linecap="round"/></svg>';
const ARROW = '<svg class="ar" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 6L8 11L13 6" fill="none" stroke="#2B2340" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/* ---- one clock drives every scene; only the visible ones are drawn ---- */
let T = 0, last = 0, playing = !calm.matches, uid = 0, forced = false;
const live = new Set();
const seen = new IntersectionObserver(es => es.forEach(e => { if (e.target.scene) e.target.scene.on = e.isIntersecting; }), { rootMargin: '60px' });
function mount(box, name) {
  const s = SCENES[name], id = 'c' + (++uid);
  box.innerHTML = `<svg viewBox="${s.vb || '0 0 200 150'}" aria-hidden="true">${s.svg.replace(/ID(?=b?["')])/g, id)}</svg>`;
  const k = {}; $$('[data-k]', box).forEach(e => (k[e.dataset.k] ||= []).push(e));
  const o = box.scene = { s, k, on: true, box, draw() { s.tick((T + s.p) % s.d, k); } };
  s.init && s.init(k); s.tick(s.p, k); live.add(o); seen.observe(box); return o;
}
const unmount = box => { if (box.scene) { live.delete(box.scene); seen.unobserve(box); box.scene = null; } };
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
  if (playing && !forced) { T += dt; draw(dt); }
  requestAnimationFrame(frame);
}
function draw(dt) { live.forEach(o => o.on && o.draw()); mosaic.step(dt); }

/* ---- the opening mosaic ---- */
const mosaic = (() => {
  const box = $('#mos'), cv = $('canvas', box), g = cv.getContext('2d'), label = $('#what'), n = 170;
  const shapes = MOSAIC.map(([name, rows]) => { const c = []; rows.forEach((r, y) => [...r].forEach((ch, x) => ch !== '.' && c.push([x, y, C[ch]]))); return { name, c, w: rows[0].length, h: rows.length }; });
  let W = 0, H = 0, from = 0, to = 0, u = 9, clock = 0, on = true;
  const rnd = Array.from({ length: n }, (_, i) => [sin(i * 12.99) * .5 + .5, sin(i * 78.2) * .5 + .5]);
  const pos = (s, i) => { const S = shapes[s], z = Math.min(W / S.w, H / S.h, 34), c = S.c[i % S.c.length]; return [(W - z * S.w) / 2 + (c[0] + .5) * z, (H - z * S.h) / 2 + (c[1] + .5) * z, z, c[2]]; };
  function paint() {
    g.clearRect(0, 0, W, H);
    for (let i = 0; i < n; i++) {
      const a = pos(from, i), b = pos(to, i), v = ease(clamp((u - rnd[i][0] * .5) / .9)), h = sin(v * Math.PI);
      const wob = 1 + .05 * sin(clock * 2.2 + (b[0] + b[1]) * .03), x = mix(a[0], b[0], v) + h * (rnd[i][1] - .5) * 130, y = mix(a[1], b[1], v) - h * (20 + rnd[i][0] * 50), z = mix(a[2], b[2], v) * .88 * (1 - .25 * h) * wob;
      g.save(); g.translate(x, clamp(y, z / 2, H - z / 2)); g.rotate(h * (rnd[i][1] - .5) * 4); g.fillStyle = v < .5 ? a[3] : b[3]; g.beginPath(); g.roundRect ? g.roundRect(-z / 2, -z / 2, z, z, z * .3) : g.rect(-z / 2, -z / 2, z, z); g.fill(); g.restore();
    }
  }
  const btns = shapes.map((s, i) => { const b = el(`<button type="button" aria-label="Show ${s.name}"><i></i></button>`); b.onclick = () => go(i); $('.dots').insertBefore(b, label); return b; });
  function go(i) { from = to; to = i; u = calm.matches || !playing ? 9 : 0; clock = Math.floor(clock / 4) * 4; mark(); paint(); }
  function mark() { btns.forEach((b, i) => b.setAttribute('aria-pressed', i === to)); label.textContent = shapes[to].name; }
  const size = new ResizeObserver(() => { const d = Math.min(2, devicePixelRatio || 1); W = box.clientWidth; H = box.clientHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); paint(); }); size.observe(box);
  const vis = new IntersectionObserver(e => on = e[0].isIntersecting); vis.observe(box);
  cv.onclick = () => go((to + 1) % shapes.length); mark();
  return { go, step(dt) { if (!on) return; const c = clock; clock += dt; u += dt; if (Math.floor(clock / 4) > Math.floor(c / 4)) { from = to; to = (to + 1) % shapes.length; u = 0; mark(); } paint(); } };
})();

/* ---- tiles ---- */
const by = {}, node = {};
const text = t => `${t.big ? `<span class="big">${t.big}</span>` : ''}`;
TILES.forEach(t => {
  by[t.id] = t;
  if (t.id === 'role') {
    const items = TILES.filter(x => x.g === 'y2026');
    node.role = el(`<article class="t F glass rolled" id="role"><div class="tx"><h3>Rivian</h3><p class="meta">Triage Manager, Autonomy</p><p>2022 to now</p><div class="sc" data-s="team"></div></div><ul class="pts">${ROLE.map(r => `<li>${r}</li>`).join('')}</ul><div class="roll"><p>Six projects from 2026, rolled up</p>${items.map((x, i) => `<section class="it ${x.bg}"><h4><button type="button" aria-expanded="false" aria-controls="p-${x.id}"><span>${x.title}${x.note ? `<small>${x.note}</small>` : ''}</span>${x.big ? `<em>${x.say}</em>` : ''}${ARROW}</button></h4><div class="pn" id="p-${x.id}"><div><div class="in"><div>${x.text.map(p => `<p>${p}</p>`).join('')}</div><div class="sc" data-s="${x.sc}"></div></div></div></div></section>`).join('')}</div></article>`);
    const left = el('<div class="lf"></div>'); left.append($('.tx', node.role), $('.pts', node.role)); node.role.prepend(left);
    $$('.it', node.role).forEach((s, i) => $('button', s).onclick = () => fold(s, !s.classList.contains('on')));
  } else if (t.chips) node[t.id] = el(`<article class="t F glass" id="${t.id}">${t.chips.map(([h, l]) => `<div><h3>${h}</h3><ul>${l.map(x => `<li>${x}</li>`).join('')}</ul></div>`).join('')}</article>`);
  else node[t.id] = el(`<article class="t ${t.size} ${t.bg}" data-id="${t.id}"><div class="tx">${text(t)}<h3>${t.still ? t.title : `<button type="button" class="open" aria-haspopup="dialog">${t.title}</button>`}</h3>${t.line ? `<p>${t.line}</p>` : ''}</div><div class="sc" data-s="${t.sc}"></div>${t.still ? '' : `<span class="plus">${PLUS}</span>`}</article>`);
  const o = $('.open', node[t.id]); if (o) o.onclick = () => openCase(t.id);
});
function fold(s, on) {
  $$('.it', node.role).forEach(x => { const v = x === s && on; x.classList.toggle('on', v); $('button', x).setAttribute('aria-expanded', v); });
}
fold($('.it', node.role), true);
GROUPS.forEach(g => node['h-' + g.id] = el(`<h2 class="gh">${g.h}</h2>`));

const grid = $('#grid'), ghosts = $('#ghosts');
['days', 'pile', 'odo'].forEach(i => $('#top').append(node[i]));
let view = 'all', mode = 'rolled';
const groupsNow = () => GROUPS.filter(g => (!g.only || g.only === mode) && (view === 'all' || view === g.id));
const wanted = () => groupsNow().flatMap(g => ['h-' + g.id, ...TILES.filter(t => t.g === g.id).map(t => t.id)]);

/* move every tile from where it was to where it belongs */
function layout(origin) {
  const ids = wanted(), old = new Map(), moving = !calm.matches && grid.childElementCount;
  if (moving) [...grid.children].forEach(n => old.set(n, n.getBoundingClientRect()));
  const roleWas = old.get(node.role);
  $$('.t,.gh', ghosts).forEach(n => { n.getAnimations().forEach(a => a.cancel()); n.style.cssText = ''; n.remove(); });
  const next = ids.map(i => node[i]);
  const gone = [...old.keys()].filter(n => !next.includes(n));
  [...grid.children].forEach(n => n.getAnimations().forEach(a => a.cancel()));
  node.role.classList.toggle('rolled', mode === 'rolled');
  grid.replaceChildren(...next);
  if (!moving) return;
  const vh = innerHeight, near = r => r && r.bottom > -vh * .3 && r.top < vh * 1.3;
  const base = ghosts.getBoundingClientRect(), roleNow = node.role.isConnected ? node.role.getBoundingClientRect() : null;
  let j = 0;
  next.forEach(n => {
    const b = n.getBoundingClientRect(), a = old.get(n); if (!near(b) && !near(a)) return;
    const delay = Math.min(j++ * 22, 260);
    if (a) { if (Math.abs(a.left - b.left) + Math.abs(a.top - b.top) > 1) n.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px)` }, { transform: 'none' }], { duration: 620, easing: SOFT, delay, fill: 'backwards' }); }
    else if (origin === 'role' && roleWas && n.classList.contains('t')) n.animate([{ transform: `translate(${roleWas.left + roleWas.width * .6 - b.left - b.width / 2}px,${roleWas.top + 160 - b.top - b.height / 2}px) scale(.25)`, opacity: 0 }, { opacity: 1, offset: .3 }, { transform: 'none', opacity: 1 }], { duration: 760, easing: EASE, delay: delay * 1.6, fill: 'backwards' });
    else n.animate([{ transform: 'translateY(46px) scale(.86)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 560, easing: EASE, delay, fill: 'backwards' });
  });
  gone.forEach((n, i) => {
    const a = old.get(n); if (!near(a) || !n.classList.contains('t')) return;
    n.style.cssText = `left:${a.left - base.left}px;top:${a.top - base.top}px;width:${a.width}px;height:${a.height}px;min-height:0`; ghosts.append(n);
    const to = origin === 'role' && roleNow ? `translate(${roleNow.left + roleNow.width * .6 - a.left - a.width / 2}px,${roleNow.top + 200 - a.top - a.height / 2}px) scale(.2)` : 'scale(.8)';
    n.animate([{ transform: 'none', opacity: 1 }, { opacity: 1, offset: .5 }, { transform: to, opacity: 0 }], { duration: origin === 'role' ? 620 : 300, easing: 'ease-in-out', delay: origin === 'role' ? i * 40 : 0, fill: 'both' }).finished.then(x => { x.cancel(); n.style.cssText = ''; if (n.parentNode === ghosts) n.remove(); }, () => {});
  });
}
function chips() {
  $('.chips').innerHTML = [['all', 'Everything'], ...GROUPS.filter(g => !g.only || g.only === mode).map(g => [g.id, g.chip])].map(([i, n]) => `<button type="button" class="chip" data-v="${i}" aria-pressed="${i === view}">${n}</button>`).join('');
}
$('.chips').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; view = b.dataset.v; const y = $('.chips').scrollLeft; $$('.chip').forEach(c => c.setAttribute('aria-pressed', c === b)); $('.chips').scrollLeft = y;
  const top = $('#start').getBoundingClientRect().top; if (top < 0) scrollBy({ top, behavior: 'instant' }); layout(); };
$('.sw').onclick = e => { const b = e.target.closest('button'); if (!b || b.dataset.m === mode) return; mode = b.dataset.m; if (view === 'y2026') view = 'career'; else if (view !== 'all') view = mode === 'separate' ? 'y2026' : 'career';
  $$('.sw button').forEach(x => x.setAttribute('aria-pressed', x === b)); $('.sw').classList.toggle('two', mode === 'separate'); chips(); layout('role'); };
chips(); layout();
$$('[data-s]').concat(Object.values(node).flatMap(n => $$('[data-s]', n))).forEach(b => b.scene || mount(b, b.dataset.s));

/* ---- case studies: the tile itself grows into the panel ---- */
const dlg = $('dialog'), bg = $('#bg'), cs = $('#cs'), veil = $('#veil'), x = $('#x'); let cur = null, closing = false;
const TINT = { peach: '#FFE4D6', lav: '#EAE4FF', mint: '#DCF3E7', butter: '#FFF1B8', pink: '#FFE3EC', sky: '#E2F3FA' };
const order = () => [...$$('#top .t[data-id], #grid .t[data-id]')].map(n => n.dataset.id).filter(i => !by[i].still);
function panel() { const w = innerWidth, h = innerHeight, m = w < 700 ? 8 : 28, W = Math.min(880, w - m * 2), H = Math.min(860, h - m * 2); return { left: (w - W) / 2, top: (h - H) / 2, width: W, height: H }; }
const px = r => ({ left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
function place() { const r = panel(); Object.assign(bg.style, px(r)); Object.assign(cs.style, px(r)); x.style.left = r.left + r.width - 60 + 'px'; x.style.top = r.top + 14 + 'px'; return r; }
function fill(id) {
  const t = by[id], seq = order(), i = seq.indexOf(id), p = seq[(i - 1 + seq.length) % seq.length], n = seq[(i + 1) % seq.length]; cur = id;
  const old = $('.sc', cs); if (old) unmount(old);
  bg.className = t.bg; cs.style.setProperty('--tint', TINT[t.bg]); const headline = ['days', 'pile', 'odo', 'tpfp'].includes(id) ? `${t.big} ${t.title}` : t.title;
  cs.innerHTML = `<div class="sc"></div><div class="bd"><h2 id="ct">${headline}</h2><p class="when">${t.when}</p>${t.stats ? `<div class="stats">${t.stats.map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join('')}</div>` : ''}${(t.text || []).map(s => `<p>${s}</p>`).join('')}${t.bullets ? `<ul class="pts">${t.bullets.map(s => `<li>${s}</li>`).join('')}</ul>` : ''}${t.stack ? `<ul class="stack" aria-label="Tools used">${t.stack.map(s => `<li>${s}</li>`).join('')}</ul>` : ''}${t.links ? `<div class="lk">${t.links.map(([a, u]) => `<a class="btn go" href="${u}" target="_blank" rel="noopener">${a}</a>`).join('')}</div>` : ''}<div class="nx"><button type="button" class="btn" data-go="${p}">Previous</button><button type="button" class="btn" data-go="${n}">Next</button></div></div>`;
  mount($('.sc', cs), t.sc); cs.scrollTop = 0;
}
function openCase(id) {
  fill(id); closing = false; dlg.showModal(); document.documentElement.style.overflow = 'hidden'; const r = place(); cs.focus({ preventScroll: true });
  if (calm.matches) return;
  const n = node[id], a = n.getBoundingClientRect(), s1 = $('.sc', n).getBoundingClientRect(), s2 = $('.sc', cs).getBoundingClientRect(), v = $('.sc svg', cs).viewBox.baseVal, k = Math.min(s1.width / v.width, s1.height / v.height) / Math.min(s2.width / v.width, s2.height / v.height);
  n.style.visibility = 'hidden';
  veil.animate([{ opacity: 0 }, { opacity: 1 }], 320);
  bg.animate([{ ...px(a), borderRadius: '30px' }, { ...px(r), borderRadius: '34px' }], { duration: 520, easing: SOFT });
  cs.style.overflow = 'visible';
  $('.sc', cs).animate([{ transform: `translate(${s1.left + s1.width / 2 - s2.left - s2.width / 2}px,${s1.top + s1.height / 2 - s2.top - s2.height / 2}px) scale(${k})` }, { transform: 'none' }], { duration: 520, easing: SOFT }).finished.then(() => cs.style.overflow = '', () => {});
  $('.bd', cs).animate([{ opacity: 0, transform: 'translateY(60px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 190, easing: SOFT, fill: 'backwards' });
  x.animate([{ transform: 'scale(0)' }, { transform: 'none' }], { duration: 380, delay: 260, easing: EASE, fill: 'backwards' });
}
function closeCase() {
  if (closing || !dlg.open) return; closing = true; const n = node[cur];
  const end = () => { $$('.t').forEach(e => e.style.visibility = ''); unmount($('.sc', cs)); dlg.close(); document.documentElement.style.overflow = ''; $('.open', n).focus({ preventScroll: true }); };
  if (calm.matches) return end();
  $$('.t').forEach(e => e.style.visibility = ''); n.scrollIntoView({ block: 'nearest', behavior: 'instant' }); n.style.visibility = 'hidden';
  const a = n.getBoundingClientRect(); const o = { duration: 380, easing: SOFT, fill: 'forwards' };
  const all = [veil.animate([{ opacity: 1 }, { opacity: 0 }], o), cs.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' }), x.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: 'forwards' }), bg.animate([px(panel()), { ...px(a), borderRadius: '30px' }], o)];
  Promise.all(all.map(q => q.finished)).then(() => { end(); all.forEach(q => q.cancel()); });
}
cs.onclick = e => { const b = e.target.closest('[data-go]'); if (!b) return; const prev = node[cur]; prev.style.visibility = ''; fill(b.dataset.go); if (!calm.matches) { node[cur].style.visibility = ''; cs.animate([{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: SOFT }); } cs.focus({ preventScroll: true }); };
x.onclick = closeCase; veil.onclick = closeCase; dlg.addEventListener('cancel', e => { e.preventDefault(); closeCase(); });
addEventListener('resize', () => dlg.open && !closing && place());

/* ---- small controls ---- */
const pause = $('#pause'), sayPause = () => { pause.innerHTML = playing ? '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3V13M11 3V13" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></svg><span>Pause motion</span>' : '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5L13 8L4 13.5Z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg><span>Play motion</span>'; pause.setAttribute('aria-label', playing ? 'Pause motion' : 'Play motion'); };
pause.onclick = () => { playing = !playing; sayPause(); }; calm.addEventListener('change', () => { playing = !calm.matches; sayPause(); }); sayPause();
$('#copy').onclick = async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText('perlaharicharan@gmail.com'); b.textContent = 'Copied'; } catch { b.textContent = 'Press and hold to copy'; } setTimeout(() => b.textContent = 'Copy', 1800); };
requestAnimationFrame(frame);
}
