/* Every looping motion graphic on the page. Each scene draws in a 200 x 150 box.
   d = loop length in seconds, p = the moment shown when motion is off,
   svg = the parts, tick(t, k) moves the parts named with data-k. */
const C = { i:'#2B2340', p:'#FFB49A', l:'#C9BCFF', m:'#9FE3C4', b:'#FFE07A', h:'#C2185B', g:'#1E7A52', o:'#FF9F1C', r:'#E5484D', w:'#FFFFFF', y:'#FFC93C', c:'#FFF7F2', s:'#4A4163' };
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const mix = (a, b, v) => a + (b - a) * v;
const ease = v => v < .5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2;
const out = v => 1 - Math.pow(1 - v, 3);
const back = v => v <= 0 ? 0 : v >= 1 ? 1 : 1 + 2.7 * Math.pow(v - 1, 3) + 1.7 * Math.pow(v - 1, 2);
const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;
const key = (t, ks) => { for (let i = 1; i < ks.length; i++) if (t <= ks[i][0]) return mix(ks[i-1][1], ks[i][1], ease(seg(t, ks[i-1][0], ks[i][0]))); return ks[ks.length-1][1]; };
const R = (x, y, w, h, r, f, k = '', a = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${k && `data-k="${k}"`} ${a}/>`;
const O = (x, y, r, f, k = '', a = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${k && `data-k="${k}"`} ${a}/>`;
const P = (d, f, k = '', a = '') => `<path d="${d}" fill="${f}" ${k && `data-k="${k}"`} ${a}/>`;
const L = (d, s, w, k = '', a = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${k && `data-k="${k}"`} ${a}/>`;
const G = (k, ...x) => `<g data-k="${k}">${x.join('')}</g>`;
const N = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const at = (e, x, y, s = 1, r = 0) => e.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${r.toFixed(2)}) scale(${Math.max(s, .0001).toFixed(4)})`);
const op = (e, v) => e.setAttribute('opacity', v.toFixed(3));
const set = (e, o) => { for (const n in o) e.setAttribute(n, typeof o[n] === 'number' ? o[n].toFixed(2) : o[n]); };
const face = (skin, hair, shirt) => P('M-13 22 Q-13 7 0 7 Q13 7 13 22Z', shirt) + O(0, 0, 9, skin) + P('M-9.6 -1 Q-9 -11 1 -11 Q10 -10 9.6 0 Q4 -5 -2 -5 Q-6 -5 -9.6 -1Z', hair) + O(-3, 1.5, 1.1, C.i) + O(3.4, 1.5, 1.1, C.i) + L('M-2.6 4.6 Q0 6.6 2.8 4.6', C.i, 1.1);
const tick = 'M-4 0 L-1 3.2 L4.6 -3.4';
const ticket = f => R(-15, -10, 30, 20, 5, C.w) + R(-15, -10, 8, 20, 4, f) + L('M-3 -3 H10 M-3 3 H5', C.i, 2, '', 'opacity=".55"');

const SCENES = {
  /* 33.9 calendar days fold down to 4.4 */
  days: { d: 7, p: 4.6,
    svg: R(26, 8, 148, 136, 16, C.w) + P('M26 38 V24 Q26 8 42 8 H158 Q174 8 174 24 V38Z', C.h) + L('M60 3 V15 M140 3 V15', C.i, 5) +
      `<text data-k="n" x="100" y="31" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="600" font-size="16" fill="#fff">33.9 days</text>` +
      N(35, i => G('c', R(-7.5, -7.5, 15, 15, 5, i < 5 ? C.h : [C.p, C.l, C.m, C.b][(i * 3 + (i / 7 | 0)) % 4]))),
    tick(t, k) { const n = t < 5.9 ? mix(33.9, 4.4, ease(seg(t, .9, 3.4))) : mix(4.4, 33.9, ease(seg(t, 5.9, 6.8)));
      k.c.forEach((e, i) => { const s = clamp(n - i), rest = i === 4 && n < 5, fly = rest ? 0 : 1 - s; at(e, 45 + (i % 7) * 18.4 + fly * 8, 52 + (i / 7 | 0) * 18.6 - fly * 14, rest ? mix(.4, 1, s) : back(s), fly * 60); });
      k.n[0].textContent = n.toFixed(1) + ' days'; } },

  /* a pile of ten sheets drops to two */
  pile: { d: 5, p: 3,
    svg: `<ellipse cx="100" cy="136" rx="62" ry="7" fill="#2B2340" opacity=".12"/>` + N(10, i => G('s', R(-46, -6, 92, 12, 5, [C.w, C.b, C.w, C.m, C.w, C.l][i % 6]), L('M-34 0 H14', C.i, 2.4, '', 'opacity=".35"'))),
    tick(t, k) { k.s.forEach((e, i) => { const q = 9 - i, go = i > 1 ? ease(seg(t, .5 + q * .22, 1.1 + q * .22)) : 0, bk = i > 1 ? back(seg(t, 4 + i * .07, 4.4 + i * .07)) : 1;
      const v = t > 4 ? 1 - bk : go; at(e, 100 + sin(i * 2.4) * 5 + (t > 4 ? 0 : v * 130 * (i % 2 ? 1 : -1)), 128 - i * 12.2 - (t > 4 ? v * 46 : v * 34), 1, sin(i * 3) * 3 + (t > 4 ? 0 : v * 40)); op(e, 1 - v); }); } },

  /* odometer rolling to 12 */
  odo: { d: 6, p: 3.5,
    svg: `<clipPath id="ID"><rect x="42" y="34" width="116" height="84" rx="18"/></clipPath>` + R(34, 26, 132, 100, 24, C.w) + `<g clip-path="url(#ID)">` + R(42, 34, 116, 84, 18, C.i) +
      G('a', N(3, i => `<text x="0" y="${i * 84}" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="68" fill="#FFE07A">${i}</text>`)) +
      G('u', N(13, i => `<text x="0" y="${i * 84}" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="68" fill="#fff">${i % 10}</text>`)) + R(99, 34, 2, 84, 0, C.s) + `</g>`,
    tick(t, k) { const v = 12 * (t < 5.2 ? ease(seg(t, .3, 2.6)) : 1 - ease(seg(t, 5.2, 5.9))); at(k.u[0], 129, 100 - v * 84); at(k.a[0], 71, 100 - ease(seg(v, 9, 10)) * 84); } },

  /* model reads a camera frame, scores it, tags it or hands it over */
  vlm: { d: 7, p: 2.9,
    svg: `<clipPath id="ID"><rect x="24" y="6" width="152" height="94" rx="14"/></clipPath><g clip-path="url(#ID)">` + R(24, 6, 152, 94, 0, '#DCF3E7') + O(150, 24, 9, C.y) + P('M24 60 Q60 40 100 56 T176 52 V100 H24Z', C.m) + P('M82 54 H118 L190 104 H10Z', '#8B84A3') + L('M100 88 V97', C.w, 3) +
      G('car', R(-19, -9, 38, 19, 6, C.r) + P('M-14 -8 L-9 -20 H9 L14 -8Z', C.i) + R(-16, -3, 7, 5, 2, C.y) + R(9, -3, 7, 5, 2, C.y) + R(-17, 8, 7, 6, 2, C.i) + R(10, 8, 7, 6, 2, C.i)) +
      G('fog', O(-14, 2, 11, C.w) + O(0, -6, 14, C.w) + O(14, 2, 11, C.w) + O(2, 6, 11, C.w)) + R(24, 0, 152, 16, 0, C.w, 'scan', 'opacity=".55"') + `</g>` + R(24, 6, 152, 94, 14, 'none', '', `stroke="${C.i}" stroke-width="4"`) +
      G('box', L('M-28 -18 V-28 H-18 M18 -28 H28 V-18 M28 10 V20 H18 M-18 20 H-28 V10', C.h, 4)) +
      R(24, 116, 152, 12, 6, C.w) + R(24, 116, 10, 12, 6, C.g, 'bar') + L('M160.8 111 V133', C.i, 3) +
      G('ok', O(0, 0, 13, C.g) + `<g transform="scale(1.5)">` + L(tick, C.w, 2.4) + `</g>`) + G('who', O(0, 0, 15, C.b) + `<g transform="translate(0 -2) scale(.8)">` + face(C.p, C.i, C.h) + `</g>`),
    tick(t, k) { const second = t >= 3.5, u = second ? t - 3.5 : t; op(k.car[0], second ? 0 : 1); op(k.fog[0], second ? .95 : 0);
      at(k.car[0], 100, 66, 1 + sin(t * 2) * .02); at(k.fog[0], 104 + sin(t) * 3, 64, 1); k.scan[0].setAttribute('y', mix(-12, 100, ease(seg(u, .1, 1))));
      at(k.box[0], second ? 104 : 100, 66, mix(1.7, 1, back(seg(u, .8, 1.2)))); op(k.box[0], seg(u, .8, .95) * (1 - seg(u, 3.2, 3.45)));
      const v = ease(seg(u, 1.1, 2)) * (second ? .58 : .965) * (1 - seg(u, 3.2, 3.45)); set(k.bar[0], { width: Math.max(12, 152 * v), fill: second ? C.o : C.g });
      const s = back(seg(u, 2, 2.35)) * (1 - seg(u, 3.15, 3.4)); at(k.ok[0], 172, 104, second ? 0 : s); at(k.who[0], 172, 104, second ? s : 0); } },

  /* three of four tickets file themselves, one goes to a person */
  sort: { d: 5.6, p: 1.9,
    svg: N(4, i => i < 3 ? P(`M${10 + i * 47} 112 H${48 + i * 47} L${44 + i * 47} 142 Q${43.5 + i * 47} 146 ${39 + i * 47} 146 H${19 + i * 47} Q${14.5 + i * 47} 146 ${14 + i * 47} 142Z`, [C.p, C.m, C.l][i], 'bin') : G('man', `<g transform="scale(1.35)">` + face(C.p, C.i, C.h) + `</g>`)) +
      N(4, i => G('t', ticket([C.r, C.g, '#7E6BD9', C.o][i]))) + R(76, 8, 48, 44, 14, C.i) + R(83, 15, 34, 22, 7, C.w) + O(93, 26, 3.4, C.i, 'eye') + O(107, 26, 3.4, C.i, 'eye') + R(90, 43, 20, 3.6, 1.8, C.y) + L('M100 8 V2', C.i, 3) + O(100, 1, 3.6, C.h),
    tick(t, k) { let hit = -1, look = 0; k.t.forEach((e, i) => { const u = ((t / 5.6 + 1 - i / 4) % 1) * 4 * 1.4 / 1.0, a = ease(seg(u, .1, 1.1)), b = ease(seg(u, 1.5, 2.5)), X = [29, 76, 123, 176][i], Y = i === 3 ? 100 : 118;
        const x = mix(mix(-24, 100, a), X, b), y = mix(66, Y, b * b) - sin(b * Math.PI) * 6; at(e, x, y, (1 - seg(u, 2.35, 2.75) * .9) , b * (i - 1.5) * 10); op(e, 1 - seg(u, 2.45, 2.75)); if (u > 2.3 && u < 2.9) hit = i; if (b > 0 && b < 1) look = X - 100; });
      k.bin.forEach((e, i) => e.setAttribute('transform', `translate(0 ${hit === i ? 3 : 0})`)); at(k.man[0], 176, 118 + (hit === 3 ? -5 : 0)); k.eye.forEach((e, i) => e.setAttribute('cx', (93 + i * 14 + clamp(look / 16, -4, 4)).toFixed(1))); } },

  /* 1.5 s against roughly 27 s, drawn to the same scale */
  race: { d: 7, p: 3,
    svg: G('new', R(-84, -26, 168, 52, 16, C.w) + O(-60, 0, 14, C.m) + `<g transform="translate(-60 0) scale(1.6)">` + L(tick, C.g, 2.6, 'chk') + `</g>` + R(-36, -11, 88, 8, 4, C.i, 'l1') + R(-36, 4, 58, 8, 4, C.l, 'l2')) +
      G('old', R(-84, -26, 168, 52, 16, C.w) + O(-60, 0, 12, 'none', '', `stroke="#E9E3F5" stroke-width="5"`) + `<g data-k="spin">` + L('M0 -12 A12 12 0 0 1 12 0', C.o, 5) + `</g>` + R(-36, -4, 108, 8, 4, '#E9E3F5') + R(-36, -4, 8, 8, 4, C.o, 'bar')),
    tick(t, k) { const a = out(seg(t, .4, .7)), z = 1 - seg(t, 6.6, 6.9); at(k.new[0], 100, 42, mix(.96, 1, back(seg(t, .4, .9)))); at(k.old[0], 100, 108);
      set(k.l1[0], { width: 88 * a * z }); set(k.l2[0], { width: 58 * a * z }); op(k.chk[0], a * z); set(k.bar[0], { width: Math.max(8, 108 * seg(t, .4, 5.9) * z) }); at(k.spin[0], -60, 0, 1, t * 1800 / 7); } },

  /* scan the code, catch a bug, merge the repeat */
  bugs: { d: 6.4, p: 3.6,
    svg: R(8, 10, 108, 130, 16, C.w) + N(8, i => R(20 + [0, 8, 16, 16, 8, 0, 8, 0][i], 24 + i * 14, [54, 66, 44, 58, 70, 40, 62, 34][i], 6, 3, [C.l, '#E4DDF6', C.m, '#E4DDF6', C.p, C.l, '#E4DDF6', C.m][i])) +
      N(3, i => G('bug', `<ellipse rx="6" ry="7.5" fill="${C.r}"/>` + O(0, -7, 3.6, C.i) + L('M0 -4 V7 M-6 -2 L-10 -4 M6 -2 L10 -4 M-6 3 L-10 5 M6 3 L10 5', C.i, 1.6))) +
      N(3, i => G('tk', ticket([C.r, C.g, C.r][i]))) + G('dup', O(0, 0, 9, C.h) + `<text y="4" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="11" fill="#fff">2</text>`) +
      G('lens', L('M13 13 L26 26', C.i, 8) + O(0, 0, 18, 'rgba(255,224,122,.4)', '', `stroke="${C.i}" stroke-width="5"`)),
    tick(t, k) { const B = [[78, 40], [44, 82], [86, 112]], T = [.9, 2.3, 3.7]; at(k.lens[0], key(t, [[0, 20], [.8, 78], [1.3, 78], [2.2, 44], [2.7, 44], [3.6, 86], [4.1, 86], [5.6, 20]]), key(t, [[0, 24], [.8, 40], [1.3, 40], [2.2, 82], [2.7, 82], [3.6, 112], [4.1, 112], [5.6, 24]]));
      k.bug.forEach((e, i) => at(e, ...B[i], (1 - seg(t, T[i], T[i] + .2)) * 1 + back(seg(t, 5.7, 6.1)), sin(t * 9 + i) * 8));
      k.tk.forEach((e, i) => { const v = ease(seg(t, T[i], T[i] + .8)), y = [46, 88, 46][i]; at(e, mix(B[i][0], 160, v), mix(B[i][1], y, v) - sin(v * Math.PI) * 22, back(seg(t, T[i], T[i] + .4)) * (1 - seg(t, 5.6, 5.9)) * 1.25); });
      at(k.dup[0], 178, 34, back(seg(t, 4.5, 4.9)) * (1 - seg(t, 5.6, 5.9))); } },

  /* one report, sixty readers */
  mail: { d: 4, p: 1.8,
    svg: N(60, i => { const r = i < 10 ? 34 : i < 28 ? 50 : 67, n = i < 10 ? 10 : i < 28 ? 18 : 32, j = i < 10 ? i : i < 28 ? i - 10 : i - 28, a = j / n * TAU + r; return `<g transform="translate(${(100 + cos(a) * r * 1.3).toFixed(1)} ${(75 + sin(a) * r).toFixed(1)})">` + O(0, 0, 4.2, C.w, 'd', `data-r="${r}"`) + `</g>`; }) +
      G('env', R(-25, -17, 50, 34, 8, C.w) + P('M-25 -11 Q-25 -17 -18 -17 H18 Q25 -17 25 -11 L3 4 Q0 6 -3 4Z', C.h)),
    tick(t, k) { at(k.env[0], 100, 75, 1 + .12 * sin(clamp(t / .5) * Math.PI)); k.d.forEach(e => { const v = seg(t, .3 + (e.dataset.r - 34) / 40, .8 + (e.dataset.r - 34) / 40), f = 1 - seg(t, 3, 3.8); set(e, { r: 4.2 + sin(v * Math.PI) * 3, fill: v > .3 && f > .5 ? C.g : C.w }); }); } },

  /* dashboards breathing */
  dash: { d: 6, p: 2,
    svg: R(8, 10, 114, 130, 16, C.w) + N(5, i => R(20 + i * 19, 60, 12, 60, 5, [C.p, C.l, C.h, C.m, C.b][i], 'b')) + L('M20 126 H110', '#E4DDF6', 3) + R(132, 10, 60, 60, 16, C.w) + O(162, 40, 17, 'none', '', `stroke="#E4DDF6" stroke-width="9"`) + O(162, 40, 17, 'none', 'ring', `stroke="${C.g}" stroke-width="9" stroke-linecap="round" transform="rotate(-90 162 40)" stroke-dasharray="106.8"`) +
      R(132, 80, 60, 60, 16, C.w) + N(3, i => R(142, 91 + i * 15, 9, 9, 3, C.m) + R(156, 93 + i * 15, 26, 5, 2.5, '#E4DDF6') + `<g transform="translate(146.5 ${95.5 + i * 15}) scale(.9)">` + L(tick, C.g, 2.6, 'c') + `</g>`),
    tick(t, k) { k.b.forEach((e, i) => { const h = 52 + 34 * sin(t / 6 * TAU + i * 1.3) + 10 * sin(t / 3 * TAU + i); set(e, { y: 122 - h, height: h }); }); set(k.ring[0], { 'stroke-dashoffset': 106.8 * (1 - (.55 + .33 * sin(t / 6 * TAU - 1))) }); k.c.forEach((e, i) => op(e, seg(t, .6 + i * .7, .8 + i * .7) * (1 - seg(t, 5.4, 5.7)))); } },

  /* a team built from zero to seven */
  team: { d: 6, p: 4,
    svg: R(0, 128, 200, 5, 2.5, C.i, '', 'opacity=".14"') + N(7, i => G('f', face(['#E8B48C', '#C98D62', '#F3CDAE', '#A86F48', '#E8B48C', '#F3CDAE', '#C98D62'][i], [C.i, '#5B3A29', C.r, C.i, '#8A6A2F', C.i, '#5B3A29'][i], [C.h, C.g, '#7E6BD9', C.o, C.r, '#1E5A40', C.i][i]))),
    tick(t, k) { const X = [100, 66, 134, 34, 166, 82, 118], Y = [96, 98, 98, 101, 101, 46, 46]; k.f.forEach((e, i) => { const s = back(seg(t, .3 + i * .38, .75 + i * .38)) * (1 - ease(seg(t, 5.4 + i * .04, 5.7 + i * .04))); at(e, X[i], Y[i] + (1 - s) * 20 - Math.max(0, sin(t * 3 + i)) * 2.5 * s, s * 1.32); }); } },

  /* belt transmission changing ratio without losing the belt */
  cvt: { d: 8, p: 3.4, vb: '4 22 192 106',
    svg: P('', C.w, 'in') + P('', 'none', 'belt', `stroke="${C.i}" stroke-width="9" stroke-linejoin="round"`) + P('', 'none', 'teeth', `stroke="${C.y}" stroke-width="3.4" stroke-dasharray="5 9" stroke-linecap="round"`) + N(2, i => G('w', O(0, 0, 1, [C.p, C.l][i], 'd') + N(6, j => `<g transform="rotate(${j * 60})">` + R(-1.6, 6, 3.2, 20, 1.6, C.i, 'sp', 'opacity=".5"') + `</g>`) + O(0, 0, 7, C.i) + O(0, 0, 2.6, C.w))),
    init(k) { k.a = [0, 0]; k.last = 0; },
    tick(t, k) { const v = .5 - .5 * cos(t / 8 * TAU), r1 = mix(24, 44, v), r2 = mix(44, 24, v), x1 = 54, x2 = 146, y = 75, D = x2 - x1, a = Math.acos((r1 - r2) / D), s = sin(a), c = cos(a);
      const d = `M${x1 + r1 * c} ${y - r1 * s} L${x2 + r2 * c} ${y - r2 * s} A${r2} ${r2} 0 ${a > Math.PI / 2 ? 1 : 0} 1 ${x2 + r2 * c} ${y + r2 * s} L${x1 + r1 * c} ${y + r1 * s} A${r1} ${r1} 0 ${a < Math.PI / 2 ? 1 : 0} 1 ${x1 + r1 * c} ${y - r1 * s}Z`;
      k.in[0].setAttribute('d', d); k.belt[0].setAttribute('d', d); k.teeth[0].setAttribute('d', d); k.teeth[0].setAttribute('stroke-dashoffset', (-t * 70 % 14).toFixed(1)); const dt = clamp(t - k.last, 0, .1); k.last = t; [r1, r2].forEach((r, i) => { k.a[i] = (k.a[i] + 70 * dt / r * 57.3) % 360; at(k.w[i], i ? x2 : x1, y, 1, k.a[i]); k.d[i].setAttribute('r', r - 5); for (let j = 0; j < 6; j++) k.sp[i * 6 + j].setAttribute('height', (r - 13).toFixed(1)); }); } },

  /* car holding its place between lane lines */
  lane: { d: 8, p: 2.6,
    svg: `<clipPath id="ID"><rect width="200" height="150" rx="20"/></clipPath><g clip-path="url(#ID)">` + R(0, 0, 200, 150, 0, C.m) + N(6, i => G('tree', O(0, 4, 11, '#1E5A40', '', 'opacity=".25"') + O(0, 0, 11, C.g) + O(-3, -3, 5, '#4FA37C'))) + L('', '#6E6787', 92, 'road') + L('', C.w, 4, 'e1') + L('', C.w, 4, 'e2') + L('', C.y, 3.4, 'mid', 'stroke-dasharray="12 12"') + N(12, i => O(0, 0, 4, C.h, 'dot', `stroke="#fff" stroke-width="1.6"`)) +
      G('car', R(-12, -22, 24, 44, 9, C.r) + P('M-9 -9 Q0 -14 9 -9 L7 -2 H-7Z', C.i) + P('M-8 14 H8 L6 8 H-6Z', C.i) + R(-10, -21, 6, 4, 2, C.y) + R(4, -21, 6, 4, 2, C.y)) + `</g>`,
    tick(t, k) { const X = y => 100 + 24 * sin(y / 58 - t / 8 * TAU * 2) , pt = o => { let d = 'M'; for (let y = -10; y <= 160; y += 10) d += `${(X(y) + o).toFixed(1)} ${y} `; return d; };
      k.road[0].setAttribute('d', pt(0)); k.e1[0].setAttribute('d', pt(-38)); k.e2[0].setAttribute('d', pt(38)); k.mid[0].setAttribute('d', pt(0)); k.mid[0].setAttribute('stroke-dashoffset', (-t * 48 % 24).toFixed(1));
      k.dot.forEach((e, i) => { const y = 96 - (i >> 1) * 17, s = clamp(1.4 - ((t * 1.5 + 6 - (i >> 1) * .5) % 3) * .5, .45, 1.1); set(e, { cx: X(y) + (i % 2 ? 38 : -38), cy: y, r: 4 * s }); });
      at(k.car[0], X(112) + 19, 112, 1, -Math.atan((X(104) - X(120)) / -16) * 57.3); k.tree.forEach((e, i) => at(e, i % 2 ? 188 : 12, (i * 31 + t * 48 * .5) % 192 - 20)); } },

  /* excavator digging */
  dig: { d: 5, p: 1.5,
    svg: P('M0 126 Q30 118 60 126 T120 126 T200 124 V150 H0Z', '#D9925F') + P('M128 128 Q160 84 196 128Z', '#B86F3F') + G('boom', P('M-7 4 L-5 -4 L30 -46 Q36 -52 42 -46 L62 -28 L56 -20 L38 -34 L6 6Z', C.o)) + G('stick', R(-4.5, -4, 9, 48, 4.5, C.y) + O(0, 0, 4, C.i)) + G('buck', P('M-9 -4 H9 L12 12 Q4 24 -12 18Z', C.i), P('M-9 -4 Q0 -14 9 -4Z', '#B86F3F', 'load')) +
      R(14, 112, 76, 22, 11, C.i) + N(4, i => O(27 + i * 16.7, 123, 6, '#6E6787') + G('wh', R(-1, -5, 2, 10, 1, C.w))) + G('body', R(18, 84, 62, 28, 9, C.o) + P('M44 86 V60 Q44 54 50 54 H68 Q73 54 75 59 L82 86Z', C.y) + P('M50 82 V65 Q50 60 55 60 H66 Q69 60 70 63 L75 82Z', '#DCF3E7') + R(22, 72, 7, 14, 3, C.i)) + G('puff', O(0, 0, 5, C.w)),
    tick(t, k) { const b = key(t, [[0, 0], [1.3, 14], [2.2, 6], [3.2, -12], [4, -12], [5, 0]]), s = key(t, [[0, -20], [1.3, -30], [2.2, 26], [3.2, 14], [4, -6], [5, -20]]), q = key(t, [[0, 10], [1.3, 24], [2.2, 74], [3.2, 78], [4, -14], [5, 10]]), bx = 70, by = 92, rot = (x, y, a) => [x * cos(a / 57.3) - y * sin(a / 57.3), x * sin(a / 57.3) + y * cos(a / 57.3)];
      const [ex, ey] = rot(58, -25, b); at(k.boom[0], bx, by, 1, b); at(k.stick[0], bx + ex, by + ey, 1, s); const [fx, fy] = rot(0, 42, s); at(k.buck[0], bx + ex + fx, by + ey + fy, 1, q); op(k.load[0], seg(t, 1.8, 2.2) * (1 - seg(t, 3.5, 3.9))); at(k.body[0], 0, sin(t * 26) * .5); k.wh.forEach((e, i) => at(e, 27 + i * 16.7, 123, 1, 20)); const u = (t * 1.4) % 1; at(k.puff[0], 25 - u * 10, 68 - u * 28, .5 + u); op(k.puff[0], (1 - u) * .8); } },

  /* forty events, most sorted by the pipeline, a few left for people */
  tpfp: { d: 6, p: 3.4,
    svg: N(40, i => G('e', O(0, 0, 8.4, C.w, 'c') + L(tick, C.w, 2.4, 'k'))) + R(-4, 4, 7, 142, 3.5, C.h, 'bar'),
    tick(t, k) { const x = t < 5 ? mix(-8, 208, ease(seg(t, .4, 2.8))) : 208, r = seg(t, 5.2, 5.7); k.bar[0].setAttribute('x', x.toFixed(1)); op(k.bar[0], seg(t, .3, .5) * (1 - seg(t, 2.6, 2.8)));
      k.e.forEach((e, i) => { const X = 16 + (i % 8) * 24, Y = 20 + (i / 8 | 0) * 27.5, man = [6, 11, 21, 28, 34].includes(i), hit = x > X && r < .5, w = t > 2.9 && !man ? .82 : 1; at(e, X, Y - (man && t > 2.9 && r < .5 ? Math.abs(sin(t * 4)) * 4 : 0), w * (1 + .3 * clamp(1 - Math.abs(x - X) / 22)));
        k.c[i].setAttribute('fill', hit ? man ? C.o : C.g : C.w); k.k[i].setAttribute('d', hit ? man ? 'M0 -4 V1 M0 4.4 V4.5' : tick : 'M-3 0 H3'); k.k[i].setAttribute('stroke', hit ? C.w : '#B9B2CC'); }); } },

  /* a message read word by word, then sent to its owner */
  route: { d: 6, p: 2.4,
    svg: N(3, i => L(`M104 75 C130 75 130 ${26 + i * 48} 160 ${26 + i * 48}`, C.w, 5) + G('o', O(0, 0, 21, C.w) + `<g transform="translate(0 -2) scale(1.05)">` + face(['#E8B48C', '#A86F48', '#F3CDAE'][i], [C.i, '#5B3A29', C.r][i], [C.h, C.g, '#7E6BD9'][i]) + `</g>`)) + G('m', R(-46, -36, 92, 72, 15, C.w) + N(8, i => R(-36 + [0, 28, 0, 40, 0, 22, 48, 0][i], -24 + [0, 0, 14, 14, 28, 28, 28, 42][i], [24, 38, 36, 24, 18, 22, 20, 30][i], 8, 4, '#E4DDF6', 'w'))),
    tick(t, k) { const n = (t / 2 | 0) % 3, u = t % 2, hi = [[1, 4], [3, 5], [0, 6]][n], go = ease(seg(u, .95, 1.55)), i2 = back(seg(u, 0, .35)), y = 26 + n * 48; at(k.m[0], mix(56, 160, go), mix(75, y, go), i2 * (1 - go * .9)); op(k.m[0], 1 - seg(u, 1.45, 1.6));
      k.w.forEach((e, i) => e.setAttribute('fill', hi.includes(i) && u > .4 + (hi.indexOf(i)) * .18 ? [C.h, C.g, '#7E6BD9'][n] : '#E4DDF6')); k.o.forEach((e, i) => at(e, 172, 26 + i * 48, i === n ? 1 + .2 * sin(seg(u, 1.45, 1.95) * Math.PI) : 1)); } },

  /* drives become a fresh dataset every week */
  drive: { d: 6, p: 3.6,
    svg: R(6, 10, 116, 130, 18, C.w) + L('M22 40 H76 Q90 40 90 54 V96 Q90 110 76 110 H36 Q22 110 22 96Z', '#E4DDF6', 11) + L('M22 74 H106', '#E4DDF6', 11) + N(3, i => G('v', R(-9, -6, 18, 12, 4, [C.h, C.o, C.g][i]) + R(-2, -4, 6, 8, 2, C.w))) + N(5, i => G('b', P('M0 -11 L18 -3 V12 L0 20 L-18 12 V-3Z', [C.p, C.m, C.l, C.b, C.p][i]) + P('M0 -11 L18 -3 L0 5 L-18 -3Z', 'rgba(255,255,255,.55)') + P('M0 5 L18 -3 V12 L0 20Z', 'rgba(43,35,64,.14)'))),
    tick(t, k) { const loop = u => { u = (u % 1 + 1) % 1 * 248; return u < 68 ? [22 + u, 40, 0] : u < 138 ? [90, 40 + u - 68, 90] : u < 206 ? [90 - (u - 138), 110, 180] : [22, 110 - (u - 206) * 1.667, 270]; };
      [0, .45].forEach((o, i) => { const [x, y, a] = loop(t / 6 + o); at(k.v[i], x, y, 1, a); }); const z = .5 - .5 * cos(t / 6 * TAU); at(k.v[2], mix(26, 104, z), 74, 1, t < 3 ? 0 : 180);
      k.b.forEach((e, i) => { const v = ease(seg(t, .3 + i * .8, 1 + i * .8)); at(e, mix(90, 160, v), mix(70, 122 - i * 21, v) - sin(v * Math.PI) * 30, clamp(v * 3) * (1 - ease(seg(t, 5.4 + i * .05, 5.7 + i * .05)))); }); } },

  /* a safety trend being read */
  kpi: { d: 8, p: 3,
    svg: R(6, 14, 188, 122, 18, C.w) + N(4, i => L(`M22 ${38 + i * 25} H178`, '#EEE8FA', 2)) + P('', 'rgba(255,180,154,.45)', 'area') + L('', C.h, 4.5, 'line') + L('', C.i, 2, 'cur', 'stroke-dasharray="2 5"') + G('dot', O(0, 0, 8, C.w) + O(0, 0, 5, C.h)) + G('tip', R(-22, -13, 44, 22, 8, C.i) + R(-14, -5, 28, 6, 3, C.y)),
    tick(t, k) { const w = t / 8 * TAU, Y = x => 76 + 20 * sin(x / 22 - w * 2) + 9 * sin(x / 11 + w); let d = ''; for (let x = 22; x <= 178; x += 6) d += `${x} ${Y(x).toFixed(1)} `; k.line[0].setAttribute('d', 'M' + d); k.area[0].setAttribute('d', `M22 122 L${d}L178 122Z`); const x = 100 - 60 * cos(w); at(k.dot[0], x, Y(x)); at(k.tip[0], x, Y(x) - 22); k.cur[0].setAttribute('d', `M${x.toFixed(1)} 30 V122`); } },

  /* candles with a guard */
  trade: { d: 8, p: 2, vb: '0 14 200 126',
    svg: L('M8 120 H192', C.w, 3) + N(10, i => G('c', R(-1.5, -10, 3, 20, 1.5, C.i, 'wk') + R(-6.5, -5, 13, 10, 4, C.g, 'bd'))) + G('sh', P('M0 -20 Q10 -14 20 -14 Q21 10 0 22 Q-21 10 -20 -14 Q-10 -14 0 -20Z', C.h) + `<g transform="scale(2)">` + L(tick, C.w, 2.4) + `</g>`),
    tick(t, k) { const f = n => 66 + 22 * sin(n * TAU / 16) + 12 * sin(n * TAU / 8 + 1) + 6 * sin(n * TAU / 4); const o = t * 2; k.c.forEach((e, i) => { const n = Math.floor(o) + i, x = 10 + (i - o % 1) * 21, a = f(n), b = f(n + 1), up = b < a, h = Math.max(8, Math.abs(a - b)); at(e, x, (a + b) / 2); set(k.bd[i], { y: -h / 2, height: h, fill: up ? C.g : C.r }); set(k.wk[i], { y: -h / 2 - 8, height: h + 15 }); op(e, clamp(x / 14) * clamp((200 - x) / 14)); }); at(k.sh[0], 160, 112 + sin(t / 8 * TAU * 2) * 3, 1 + .06 * sin(t / 8 * TAU * 4)); } },

  /* job pages scored, the best one kept */
  jobs: { d: 5, p: 2.6,
    svg: N(4, i => G('pg', R(-27, -36, 54, 72, 10, C.w) + O(-13, -21, 7, [C.p, C.m, C.h, C.l][i]) + L('M0 -24 H16 M0 -17 H9 M-17 -4 H17 M-17 5 H11', '#CFC6E8', 4) + N(3, j => `<path transform="translate(${-13 + j * 13} 23) scale(.62)" data-k="st" fill="#E4DDF6" d="M0 -9 L2.7 -3 L9 -2.6 L4.2 1.6 L5.8 8 L0 4.4 L-5.8 8 L-4.2 1.6 L-9 -2.6 L-2.7 -3Z"/>`))),
    tick(t, k) { const n = [1, 2, 3, 1]; k.pg.forEach((e, i) => { const a = back(seg(t, i * .16, .5 + i * .16)), best = i === 2, v = ease(seg(t, 2.1, 2.7)), z = 1 - ease(seg(t, 4.4, 4.9)); const x = 34 + i * 44; at(e, best ? mix(x, 100, v) : mix(x, x + (x < 100 ? -16 : 16), v), 78 + (1 - a) * 90 + (best ? -4 * v : 26 * v), best ? (1 + .4 * v) * z : (1 - .3 * v) * z, best ? 0 : (i - 1.5) * 9 * v); op(e, best ? 1 : 1 - .5 * v); for (let j = 0; j < 3; j++) k.st[i * 3 + j].setAttribute('fill', j < n[i] && t > .9 + i * .2 + j * .12 ? C.o : '#E4DDF6'); }); if (k.pg[2].nextSibling) k.pg[2].parentNode.appendChild(k.pg[2]); } },

  /* lidar sweep finds two cars */
  lidar: { d: 4, p: 2.7,
    svg: N(3, i => O(100, 78, 26 + i * 22, 'none', '', `stroke="#fff" stroke-width="2.5" opacity="${.9 - i * .2}"`)) + G('beam', P('M0 0 L74 -22 A77 77 0 0 1 74 22Z', C.w, '', 'opacity=".5"')) + N(26, i => { const o = i < 13, j = i % 13, cx = o ? 44 : 150, cy = o ? 40 : 108, w = o ? 34 : 30, h = o ? 20 : 24, p = j / 13 * 2 * (w + h), [x, y] = p < w ? [p, 0] : p < w + h ? [w, p - w] : p < 2 * w + h ? [2 * w + h - p, h] : [0, 2 * (w + h) - p]; return O((cx - w / 2 + x).toFixed(1), (cy - h / 2 + y).toFixed(1), 2.6, C.h, 'pt'); }) + R(22, 24, 44, 32, 7, 'none', 'bx', `stroke="${C.i}" stroke-width="3"`) + R(130, 90, 40, 36, 7, 'none', 'bx', `stroke="${C.i}" stroke-width="3"`) + R(88, 71, 24, 14, 6, C.i) + O(100, 78, 4, C.y),
    tick(t, k) { const a = t / 4 * 360; at(k.beam[0], 100, 78, 1, a); const since = g => ((a - g) % 360 + 720) % 360 / 360; k.pt.forEach(e => { const g = Math.atan2(e.cy.baseVal.value - 78, e.cx.baseVal.value - 100) * 57.3; op(e, 1 - since(g) * .8); }); k.bx.forEach((e, i) => op(e, clamp(1.15 - since(i ? 35 : 220) * 1.3))); } },

  /* sign classifier */
  sign: { d: 6, p: .9,
    svg: R(97, 70, 6, 76, 3, '#8B84A3') + G('s', P('M-15 -36 H15 L36 -15 V15 L15 36 H-15 L-36 15 V-15Z', C.r) + R(-20, -5, 40, 10, 3, C.w)) + G('s', P('M-36 -30 H36 Q42 -30 39 -24 L5 34 Q0 40 -5 34 L-39 -24 Q-42 -30 -36 -30Z', C.r) + P('M-24 -20 H24 L0 21Z', C.w)) + G('s', O(0, 0, 37, C.h) + O(0, 0, 27, C.w) + `<text y="10" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="29" fill="${C.i}">50</text>`) + L('M44 26 V10 H60 M140 10 H156 V26 M156 104 V120 H140 M60 120 H44 V104', C.i, 5, 'br') + G('ok', O(0, 0, 14, C.g) + `<g transform="scale(1.6)">` + L(tick, C.w, 2.4) + `</g>`),
    tick(t, k) { const n = t / 2 | 0, u = t % 2; k.s.forEach((e, i) => { const f = i === n ? Math.min(back(seg(u, 0, .35)), 1 - ease(seg(u, 1.75, 2))) : 0; e.setAttribute('transform', `translate(100 65) scale(${Math.max(f, .0001).toFixed(3)} ${f > 0 ? 1 : 0})`); }); at(k.ok[0], 152, 116, back(seg(u, .7, 1)) * (1 - seg(u, 1.7, 1.9))); } },

  /* graduation cap toss */
  cap: { d: 3.4, p: .9,
    svg: `<ellipse data-k="sh" cx="100" cy="138" rx="50" ry="6" fill="#2B2340" opacity=".14"/>` + N(12, i => R(-3, -5, 6, 10, 2, [C.h, C.o, C.g, '#7E6BD9'][i % 4], 'cf')) + G('cap', P('M-30 4 V22 Q0 38 30 22 V4Z', C.h) + P('M0 -22 L58 0 L0 22 L-58 0Z', C.i) + G('ta', L('M0 0 Q3 14 0 26', C.y, 3.4) + P('M-5 24 H5 L7 38 H-7Z', C.y)) + O(0, 0, 3.4, C.y)),
    tick(t, k) { const u = seg(t, .3, 1.9), h = 4 * u * (1 - u); at(k.cap[0], 100, 100 - h * 54, 1, sin(u * Math.PI * 2) * 13); at(k.ta[0], 40, 2, 1, sin(t * 6) * 12 * (1 - seg(t, 1.9, 3.2)) + h * -24); set(k.sh[0], { rx: 50 - h * 20 }); k.cf.forEach((e, i) => { const v = seg(t, .5, 2.4), a = i / 12 * TAU; at(e, 100 + cos(a) * 90 * out(v), 84 - (sin(a) * 30 + 40) * out(v) + 70 * v * v, 1, i * 40 + v * 400); op(e, v > 0 && v < 1 ? 1 - v * v : 0); }); } },

  /* two badges */
  badge: { d: 5, p: 2,
    svg: N(2, i => G('b', P('M-16 22 L-22 58 L-8 50 L0 60 L8 50 L22 58 L16 22Z', [C.o, C.g][i]) + `<g data-k="st"><path fill="${[C.h, '#7E6BD9'][i]}" d="${N(16, j => { const a = j / 16 * TAU, r = j % 2 ? 31 : 37; return (j ? 'L' : 'M') + (cos(a) * r).toFixed(1) + ' ' + (sin(a) * r).toFixed(1); })}Z"/></g>` + O(0, 0, 24, C.w) + (i ? L('M-12 6 A14 14 0 0 1 12 6 M-7 8 A8 8 0 0 1 7 8', '#7E6BD9', 3.6) + O(0, 9, 3, '#7E6BD9') : P('M-15 5 V0 L-9 -2 L-5 -9 H6 L11 -2 L15 0 V5Z', C.h) + O(-8, 6, 4, C.i) + O(8, 6, 4, C.i)))),
    tick(t, k) { k.b.forEach((e, i) => at(e, 54 + i * 92, 60 + sin(t / 5 * TAU + i * 2) * 4, 1, sin(t / 5 * TAU + i) * 4)); k.st.forEach((e, i) => at(e, 0, 0, 1, (i ? -1 : 1) * t / 5 * 90)); } },

  /* camera iris */
  iris: { d: 5, p: 1.2,
    svg: `<clipPath id="ID"><circle cx="100" cy="75" r="44"/></clipPath>` + O(100, 75, 64, C.i) + O(100, 75, 56, '#453B63') + N(24, i => `<g transform="rotate(${i * 15} 100 75)">` + R(99, 12.5, 2, 6, 1, C.w, '', 'opacity=".5"') + `</g>`) + O(100, 75, 47, C.i) + `<g clip-path="url(#ID)">` + O(100, 75, 44, '#8EDCF0') + P('M50 92 L82 58 L104 84 L118 70 L150 100 V130 H50Z', C.g) + O(122, 54, 8, C.y) + N(6, i => G('bl', R(-80, 0, 160, 90, 0, i % 2 ? '#6A5E8C' : '#5A4E7C', '', `stroke="${C.i}" stroke-width="1.6"`))) + `</g>` + O(100, 75, 64, C.w, 'fl') + P('M66 48 Q80 30 104 32 Q84 38 74 54Z', C.w, '', 'opacity=".35"'),
    tick(t, k) { const o = key(t, [[0, 1], [.35, 1], [1.4, .55], [2.4, .55], [2.6, 0], [2.75, 0], [3, 1], [5, 1]]); k.bl.forEach((e, i) => { const a = i * 60 + (1 - o) * 50, d = o * 46; at(e, 100 - sin(a / 57.3) * d, 75 + cos(a / 57.3) * d, 1, a); }); op(k.fl[0], seg(t, 2.62, 2.7) * (1 - seg(t, 2.75, 3.3))); } },

  /* clapperboard */
  clap: { d: 3, p: .5,
    svg: G('bd', R(-56, -12, 112, 74, 12, C.i) + R(-46, 14, 92, 38, 7, C.w) + P('M-10 22 L14 33 L-10 44Z', C.h) + `<clipPath id="ID"><rect x="-56" y="-12" width="112" height="19" rx="6"/></clipPath><g clip-path="url(#ID)">` + N(6, i => P(`M${-62 + i * 24} -12 h12 l-8 19 h-12Z`, C.w)) + `</g>` + G('arm', `<clipPath id="IDb"><rect x="0" y="-19" width="112" height="18" rx="6"/></clipPath><g clip-path="url(#IDb)">` + R(0, -19, 112, 18, 6, C.i) + N(6, i => P(`M${-8 + i * 24} -19 h12 l8 18 h-12Z`, C.w)) + `</g>`) + N(5, i => G('sp', L('M0 0 V-10', C.y, 4)))),
    tick(t, k) { const a = key(t, [[0, -8], [.5, -30], [1, -30], [1.13, 0], [2.2, 0], [3, -8]]), hit = seg(t, 1.12, 1.5); at(k.bd[0], 100, 76 + sin(hit * Math.PI) * 4, 1, -4); at(k.arm[0], -56, -11, 1, a); k.sp.forEach((e, i) => { const g = -60 + i * 30; at(e, 42 + sin(g / 57.3) * (12 + hit * 22), -28 - cos(g / 57.3) * (4 + hit * 18), 1, g); op(e, hit > 0 && hit < 1 ? 1 - hit : 0); }); } },

  /* an original caped flyer */
  cape: { d: 4, p: 1,
    svg: N(3, i => G('cl', O(-16, 3, 11, C.w) + O(0, -3, 15, C.w) + O(17, 3, 10, C.w) + R(-26, 2, 52, 12, 6, C.w))) + G('fly', P('', C.r, 'cape') + L('M-8 4 L-46 8', C.i, 13) + L('M-6 10 L-42 20', '#453B63', 12) + L('M-46 8 L-53 9 M-42 20 L-49 22', C.r, 13) + P('M-14 -6 Q8 -14 26 -6 Q30 4 22 12 Q4 18 -12 14Z', '#7E6BD9') + L('M24 0 L58 -10', '#7E6BD9', 10) + O(62, -11, 7, C.y) + O(34, -14, 13, '#C98D62') + P('M22 -18 Q26 -31 40 -27 Q49 -23 46 -15 Q36 -22 22 -18Z', C.i) + P('M27 -17 H47 V-12 Q42 -8 38 -12 Q32 -8 27 -12Z', C.y) + O(36, -14, 1.6, C.i) + O(43, -14, 1.6, C.i)),
    tick(t, k) { k.cl.forEach((e, i) => at(e, 240 - ((t / 4 * (i === 1 ? 2 : 1) + i * .37) % 1) * 290, [30, 122, 84][i], [.8, 1.1, .6][i])); at(k.fly[0], 98, 76 + sin(t / 4 * TAU) * 7, 1.12, -10 + cos(t / 4 * TAU) * 4); const w = i => sin(t / 4 * TAU * 3 - i) * 6; k.cape[0].setAttribute('d', `M20 -10 Q-10 ${-24 + w(1)} -34 ${-20 + w(2)} T-74 ${-22 + w(3)} L-78 ${2 + w(3.6)} Q-50 ${8 + w(2.4)} -30 ${2 + w(1.6)} T16 4Z`); } },

  /* a ball on an easing curve */
  curve: { d: 3.2, p: 1.5,
    svg: R(30, 14, 140, 122, 20, C.w) + L('M50 116 H150 M50 116 V34', '#D9D0F0', 3) + L('', '#7E6BD9', 2.5, 'h1', 'stroke-dasharray="1 5"') + L('', '#7E6BD9', 2.5, 'h2', 'stroke-dasharray="1 5"') + L('', C.h, 5.5, 'cv') + O(0, 0, 6, '#7E6BD9', 'a') + O(0, 0, 6, '#7E6BD9', 'b') + O(0, 0, 10, C.o, 'ball', `stroke="${C.i}" stroke-width="3"`),
    tick(t, k) { const w = t / 3.2 * TAU, a = [98 + 12 * sin(w), 116 - 8 * cos(w)], b = [84 - 8 * sin(w), 36 + 6 * cos(w)]; k.cv[0].setAttribute('d', `M50 116 C${a} ${b} 150 36`); k.h1[0].setAttribute('d', `M50 116 L${a}`); k.h2[0].setAttribute('d', `M150 36 L${b}`); set(k.a[0], { cx: a[0], cy: a[1] }); set(k.b[0], { cx: b[0], cy: b[1] }); const u = .5 - .5 * cos(w), q = 1 - u, z = (p0, p1, p2, p3) => q * q * q * p0 + 3 * q * q * u * p1 + 3 * q * u * u * p2 + u * u * u * p3; set(k.ball[0], { cx: z(50, a[0], b[0], 150), cy: z(116, a[1], b[1], 36) }); } },

  /* a page whose blocks keep rearranging */
  web: { d: 6, p: 1.4,
    svg: R(18, 12, 164, 126, 18, C.w) + O(34, 26, 4, C.r) + O(46, 26, 4, C.y) + O(58, 26, 4, C.m) + N(5, i => R(0, 0, 10, 10, 8, [C.p, C.l, C.m, C.b, C.h][i], 'b')),
    tick(t, k) { const A = [[[28,38,86,48],[120,38,52,22],[120,66,52,62],[28,92,40,36],[74,92,40,36]], [[28,38,144,30],[28,74,44,54],[78,74,44,54],[128,74,44,24],[128,104,44,24]], [[92,38,80,90],[28,38,58,26],[28,70,26,58],[60,70,26,26],[60,102,26,26]]]; const n = t / 2 | 0, v = ease(seg(t % 2, 1.3, 1.95)), a = A[n], b = A[(n + 1) % 3]; k.b.forEach((e, i) => { const q = a[i].map((x, j) => mix(x, b[i][j], v)); set(e, { x: q[0], y: q[1], width: q[2], height: q[3] }); }); } },

  /* gears tick off a list of chores */
  gears: { d: 6, p: 3.4,
    svg: N(3, i => { const n = [12, 9, 8][i], r = [32, 24, 21.3][i]; return G('g', N(n, j => `<g transform="rotate(${j * 360 / n})">` + R(-4.4, -r - 6, 8.8, 14, 3, [C.o, '#7E6BD9', C.h][i]) + `</g>`) + O(0, 0, r, [C.o, '#7E6BD9', C.h][i]) + O(0, 0, r * .42, C.w)); }) + R(122, 18, 70, 114, 14, C.w) + N(4, i => R(132, 32 + i * 24, 14, 14, 5, '#E4DDF6', 'q') + `<g transform="translate(139 ${39 + i * 24}) scale(1.2)">` + L(tick, C.w, 2.6, 'c') + `</g>` + R(153, 36 + i * 24, 28, 6, 3, '#D9D0F0', 'l')),
    tick(t, k) { const a = t / 6 * 120; at(k.g[0], 42, 92, 1, a); at(k.g[1], 78, 45, 1, -a * 12 / 9 + 8); at(k.g[2], 98, 104, 1, -a * 12 / 8 + 14); k.q.forEach((e, i) => { const on = t > .8 + i * 1.1 && t < 5.6; e.setAttribute('fill', on ? C.g : '#E4DDF6'); op(k.c[i], on ? 1 : 0); k.l[i].setAttribute('width', on ? 20 : 28); }); } },

  /* paper plane */
  plane: { d: 5, p: 1.7,
    svg: L('M14 118 C60 150 74 60 104 70 C134 80 110 124 88 104 C66 82 130 30 188 26', 'rgba(255,255,255,.55)', 3.4, 'path', 'stroke-dasharray="2 9"') + G('pl', P('M22 0 L-20 -16 L-10 0 L-20 16Z', C.w) + P('M22 0 L-10 0 L-20 16Z', C.b) + L('M22 0 H-10', C.i, 1.4, '', 'opacity=".4"')),
    init(k) { k.len = k.path[0].getTotalLength(); },
    tick(t, k) { const u = ease(seg(t, .2, 4.4)), p = k.path[0].getPointAtLength(u * k.len), q = k.path[0].getPointAtLength(Math.min(k.len, u * k.len + 2)), r = u > .995 ? -4 : Math.atan2(q.y - p.y, q.x - p.x) * 57.3; at(k.pl[0], p.x + seg(t, 4.4, 5) * 40, p.y - seg(t, 4.4, 5) * 4, 1.1, r); op(k.pl[0], seg(t, .1, .4) * (1 - seg(t, 4.5, 4.9))); } },
};
