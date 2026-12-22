/* Cut-paper drawings. Every shape casts a flat offset shadow and has a pale cut edge,
   so nothing here needs an SVG filter (filters are slow to animate on iPhones). */
const INK = '#2B2340';
const paper = (d, fill, dx = 4, dy = 6, o = .13) =>
  `<path d="${d}" transform="translate(${dx} ${dy})" fill="${INK}" opacity="${o}"/><path d="${d}" fill="${fill}" stroke="#fff" stroke-opacity=".45" stroke-width="1.6"/>`;
const disc = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 1 ${2 * r} 0a${r} ${r} 0 1 1 ${-2 * r} 0Z`;
const box = (x, y, w, h, r = 6) => `M${x + r} ${y}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - 2 * r}q0 ${r} ${-r} ${r}h${2 * r - w}q${-r} 0 ${-r} ${-r}v${2 * r - h}q0 ${-r} ${r} ${-r}Z`;
const svg = (w, h, inner) => `<svg viewBox="0 0 ${w} ${h}">${inner}</svg>`;

/* a scalloped ring of petals */
const petals = (r, n, bump) => {
  let d = '';
  for (let i = 0; i <= n; i++) {
    const a = i / n * 2 * Math.PI, x = (r * Math.cos(a)).toFixed(1), y = (r * Math.sin(a)).toFixed(1);
    d += i ? `A${bump} ${bump} 0 0 1 ${x} ${y}` : `M${x} ${y}`;
  }
  return d + 'Z';
};
const MARI = [['#FF9F1C', '#FFC93C', '#E88400'], ['#FFC93C', '#FFE07A', '#F2AE00'], ['#C2185B', '#E5487D', '#9B1B4B'], ['#E5484D', '#FF8A7A', '#C2323A']];
const marigold = (x, y, r, k = 0) => {
  const [a, b, c] = MARI[k];
  return `<g transform="translate(${x} ${y}) scale(${r / 30})">${paper(petals(27, 14, 6.4), a, 3, 5)}<path d="${petals(19, 11, 5.6)}" fill="${c}" opacity=".55" transform="translate(1.5 2)"/><path d="${petals(18, 11, 5.4)}" fill="${b}"/><path d="${petals(9, 8, 3.8)}" fill="${c}"/></g>`;
};
const mango = (x, y, s, a = 0) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${paper('M0 0C13 12 13 34 0 54C-13 34 -13 12 0 0Z', '#1E7A52', 2, 4)}<path d="M0 4V48" stroke="#9FE3C4" stroke-width="1.6"/></g>`;

const kiteArt = (a, b, c, d) => `${paper('M0 -80L58 -14L0 80L-58 -14Z', a, 7, 10)}
  <path d="M0 -80L58 -14H0Z" fill="${b}"/><path d="M0 80L58 -14H0Z" fill="${c}"/><path d="M0 80L-58 -14H0Z" fill="${d}"/>
  <path d="${disc(0, -14, 15)}" fill="#fff"/><path d="${disc(0, -14, 8)}" fill="${a}"/><path d="M0 -80V80M-58 -14Q0 -32 58 -14" fill="none" stroke="${INK}" stroke-opacity=".35" stroke-width="2"/>`;
const bow = c => `<path d="M0 0L-13 -8V8ZM0 0L13 -8V8Z" fill="${c}"/>`;

const cloudArt = (w, c = '#fff') => `<svg viewBox="0 0 220 90" width="${w}">${paper('M30 78a26 26 0 0 1 2-52a40 40 0 0 1 72-8a34 34 0 0 1 58 14a24 24 0 0 1 26 46Z', c, 5, 8, .1)}</svg>`;

const wheel = (x, y, r) => `<g class="wh" transform="translate(${x} ${y})"><path d="${disc(0, 0, r)}" fill="${INK}"/><g class="sp"><path d="${disc(0, 0, r * .56)}" fill="#fff"/><path d="M0 ${-r * .5}V${r * .5}M${-r * .5} 0H${r * .5}" stroke="${INK}" stroke-width="3"/></g></g>`;
/* an invented electric pickup, 220 wide, wheels on y=0 */
const truckArt = (c = '#E5484D', dark = '#C2323A') => `${[-92, -70, -48, -30].map((x, i) => marigold(x, -60 - i % 2 * 6, 14, [0, 1, 2, 1][i])).join('')}
  ${paper('M-112 -18V-52Q-112 -57 -107 -57H-16V-98Q-16 -106 -8 -106H42Q51 -106 56 -98L76 -62L104 -55Q112 -53 112 -44V-18Q112 -12 106 -12H-106Q-112 -12 -112 -18Z', c, 6, 8)}
  <path d="M-112 -32H112V-18Q112 -12 106 -12H-106Q-112 -12 -112 -18Z" fill="${dark}"/>
  <path d="M-7 -64V-95H18V-64ZM26 -64V-95H42Q47 -95 50 -90L64 -64Z" fill="#FFF7F2"/>
  <path d="${box(2, -117, 34, 11, 5)}" fill="${INK}"/><path d="${box(100, -46, 9, 16, 4)}" fill="#FFE07A"/><path d="${box(-112, -48, 7, 16, 3)}" fill="#FFB49A"/><path d="M-18 -56V-13" stroke="${dark}" stroke-width="3"/>
  ${wheel(-62, -12, 21)}${wheel(70, -12, 21)}`;

const house = (x, y, w, h, c, r) => paper(`M${x} ${y}V${y - h}H${x + w}V${y}Z`, c, 5, 0, .1) + paper(`M${x - 8} ${y - h}L${x + w / 2} ${y - h - w * .55}L${x + w + 8} ${y - h}Z`, r, 4, 4, .1)
  + `<path d="${box(x + w * .18, y - h * .74, w * .22, h * .26, 2)}${box(x + w * .6, y - h * .74, w * .22, h * .26, 2)}" fill="#FFC93C"/><path d="M${x + w * .38} ${y}V${y - h * .3}a${w * .12} ${w * .12} 0 0 1 ${w * .24} 0V${y}Z" fill="#9B1B4B"/>`;
const tree = (x, y, s, c = '#1E7A52', b = '#3FA377') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-4 10V-40H4V10Z" fill="#A8431C"/>${paper('M0 -128C34 -110 36 -46 0 -34C-36 -46 -34 -110 0 -128Z', c, 5, 5)}<path d="M0 -128C-34 -110 -36 -46 0 -34Z" fill="${b}"/></g>`;
const palm = (x, y, s) => { let l = ''; for (const a of [-100, -62, -24, 24, 62, 100]) l += `<g transform="rotate(${a})">${paper('M0 0C16 -18 14 -50 0 -74C-14 -50 -16 -18 0 0Z', a % 4 ? '#1E7A52' : '#3FA377', 2, 4)}</g>`; return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-6 8Q4 -60 -3 -132H5Q14 -60 7 8Z" fill="#A8431C"/><g transform="translate(1 -130)">${l}</g></g>`; };

/* ---- career scenes, 480 x 360 ---- */
const mat = (c, c2) => paper('M34 80Q60 14 150 26T330 20Q448 24 454 130T430 296Q380 344 250 336T60 314Q8 260 34 80Z', c, 7, 10) + `<path d="M64 104Q90 52 170 58T330 52Q420 60 424 140T400 276Q350 312 250 306T84 288Q42 240 64 104Z" fill="${c2}"/>`;
const SCENES = {
  rivian: () => svg(480, 360, mat('#DCF3E7', '#FFF1B8') + paper('M46 268Q160 236 270 258T446 244L430 296Q380 344 250 336T60 314Z', '#9FE3C4', 3, -6)
    + tree(82, 262, .9) + tree(118, 268, .62) + `<g transform="translate(190 266) scale(1.02)">${truckArt()}</g>`
    + [0, 1, 2].map(i => `<path class="wave3" style="animation-delay:${i * .28}s" d="M${322 + i * 21} ${214 - i * 9}q${13 + i * 4} ${22 + i * 9} 0 ${44 + i * 18}" fill="none" stroke="#C2185B" stroke-width="7" stroke-linecap="round"/>`).join('')
    + paper('M416 262L432 206H440L456 262Z', '#FF9F1C') + '<path d="M425 232H447L450 244H421Z" fill="#fff"/>' + paper(box(404, 258, 64, 10, 4), '#E88400', 3, 4)),
  lanes: () => svg(480, 360, mat('#E9E2FF', '#FFE3EC') + paper(disc(334, 116, 40), '#FFE07A') + paper('M50 178Q130 130 220 168T440 150L424 230H56Z', '#FFB49A', 3, -5)
    + paper('M56 206Q240 182 430 202L400 276Q350 312 250 306T84 288Z', '#9FE3C4', 3, -5)
    + '<path d="M214 193H266L400 318Q250 340 80 316Z" fill="#4A4163"/><path d="M222 194L128 318M258 194L352 318" stroke="#FFE07A" stroke-width="6"/><path class="dash" d="M240 194V326" stroke="#fff" stroke-width="7" stroke-dasharray="26 34"/>'
    + `<g transform="translate(240 306)">${paper('M-58 0V-34L-42 -44L-30 -78H30L42 -44L58 -34V0Z', '#C2185B')}<path d="M-32 -46L-23 -70H23L32 -46Z" fill="#FFF7F2"/><path d="${box(-54, -30, 22, 9, 4)}${box(32, -30, 22, 9, 4)}" fill="#FFC93C"/><path d="${box(-52, -4, 20, 16, 4)}${box(32, -4, 20, 16, 4)}" fill="${INK}"/></g>`),
  cvt: () => svg(480, 360, mat('#FFE4D6', '#FFF7F2') + ['a', 'b'].map((k, i) => `<g transform="translate(${i ? 346 : 134} 184)">${paper(disc(0, 0, 98), i ? '#C9BCFF' : '#FFB49A', 6, 9)}<g id="cvt-${k}"><path d="${disc(0, 0, 90)}" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="10 12"/>${[0, 60, 120].map(a => `<path d="M0 -84V84" transform="rotate(${a})" stroke="#fff" stroke-opacity=".6" stroke-width="5"/>`).join('')}</g></g>`).join('')
    + '<path id="belt-s" fill="none" stroke="#2B2340" stroke-opacity=".14" stroke-width="17" transform="translate(5 8)"/><path id="belt" fill="none" stroke="#C2185B" stroke-width="17"/><path id="belt-d" fill="none" stroke="#FFE07A" stroke-width="5" stroke-dasharray="12 14"/>'
    + paper(disc(134, 184, 19), '#fff') + paper(disc(346, 184, 19), '#fff') + `<path d="${disc(134, 184, 7)}${disc(346, 184, 7)}" fill="${INK}"/>`),
  digger: () => svg(480, 360, mat('#FFF1B8', '#FFE4D6') + paper(disc(110, 118, 34), '#FFC93C') + paper('M52 282Q150 262 250 274T436 262L400 296Q350 324 250 322T84 300Z', '#A8431C', 3, -5)
    + `<g class="arm">${paper('M222 206L352 78L378 88L256 220Z', '#FF9F1C')}<g class="fore">${paper('M356 80L382 82L410 190L388 196Z', '#FFC93C')}${paper('M376 186L418 178Q432 214 398 234Q374 226 376 186Z', '#4A4163')}<path d="${disc(370, 92, 8)}" fill="#fff"/></g></g>`
    + paper('M112 226V170Q112 160 122 160H176L190 118H244Q254 118 256 128L268 226Z', '#FFC93C') + '<path d="M196 130H238L246 172H182Z" fill="#FFF7F2"/><path d="M112 206H265L268 226H112Z" fill="#E88400"/>'
    + paper(box(100, 232, 184, 46, 23), INK) + [126, 164, 202, 240, 260].slice(0, 4).map(x => `<path d="${disc(x + 9, 255, 12)}" fill="#C9BCFF"/>`).join('')),
};

/* ---- build scenes, 480 x 260 ---- */
const POPS = {
  sort: () => svg(480, 260, paper(disc(240, 74, 58), '#fff') + '<path d="M212 76L232 96L270 54" fill="none" stroke="#1E7A52" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>'
    + '<path d="M240 134V160M240 160Q240 178 214 178H130V196M240 160Q240 178 266 178H350V196" fill="none" stroke="#2B2340" stroke-opacity=".3" stroke-width="6" stroke-dasharray="2 11" stroke-linecap="round"/>'
    + [[130, '#1E7A52', 0], [350, '#E5484D', 1.3]].map(([x, c, t]) => `<g><animateMotion dur="2.6s" begin="${t}s" repeatCount="indefinite" path="M240 130V160Q240 178 ${x < 240 ? 214 : 266} 178H${x}V226"/>${paper(box(-15, -15, 30, 30, 7), c, 3, 4)}</g>`).join('')
    + paper('M70 200H190L178 262H82Z', '#9FE3C4') + paper('M290 200H410L398 262H302Z', '#FFB49A')
    + `<g font-family="Fredoka,sans-serif" font-weight="700" font-size="24" fill="${INK}" text-anchor="middle"><text x="130" y="240">True</text><text x="350" y="240">False</text></g>`),
  route: () => svg(480, 260, '<path d="M150 130C230 130 220 56 318 56M150 130H318M150 130C230 130 220 206 318 206" fill="none" stroke="#2B2340" stroke-opacity=".3" stroke-width="6" stroke-dasharray="2 11" stroke-linecap="round"/>'
    + [['M130 130C230 130 220 56 336 56', '#C2185B', 0], ['M130 130H336', '#FF9F1C', 1], ['M130 130C230 130 220 206 336 206', '#1E7A52', 2]].map(([p, c, t]) => `<g><animateMotion dur="3s" begin="${t}s" repeatCount="indefinite" path="${p}"/>${paper(box(-20, -14, 40, 28, 4), '#fff', 3, 4)}<path d="M-20 -11L0 5L20 -11" fill="none" stroke="${c}" stroke-width="4"/></g>`).join('')
    + paper(box(40, 74, 110, 112, 18), '#C2185B') + '<path d="M66 112H124M66 131H124M66 150H102" stroke="#fff" stroke-width="8" stroke-linecap="round"/>'
    + [['AEB', 56, '#FFE3EC'], ['ACC', 130, '#FFE07A'], ['BSW', 206, '#9FE3C4']].map(([t, y, c]) => paper(box(326, y - 29, 116, 58, 14), c) + `<text x="384" y="${y + 9}" font-family="Fredoka,sans-serif" font-weight="700" font-size="25" fill="${INK}" text-anchor="middle">${t}</text>`).join('')),
  map: () => svg(480, 260, paper('M40 40L170 22L310 44L440 24V226L310 246L170 224L40 242Z', '#FFF7F2') + '<path d="M170 22L310 44V246L170 224Z" fill="#DCF3E7"/><path d="M40 40L170 22V224L40 242Z" fill="#FFF1B8" opacity=".6"/>'
    + '<path d="M56 190C130 190 130 90 214 96S300 196 424 150" fill="none" stroke="#fff" stroke-width="22"/><path d="M56 190C130 190 130 90 214 96S300 196 424 150" fill="none" stroke="#C9BCFF" stroke-width="15"/><path d="M110 40C130 110 250 130 260 236" fill="none" stroke="#FFB49A" stroke-width="13"/>'
    + ['#E5484D', '#1E7A52', '#FF9F1C'].map((c, i) => `<g><animateMotion dur="9s" begin="${-i * 3}s" repeatCount="indefinite" rotate="auto" path="M56 190C130 190 130 90 214 96S300 196 424 150C300 196 298 90 214 96S130 190 56 190"/>${paper(box(-17, -9, 34, 18, 7), c, 2, 4)}<path d="${box(-3, -6, 11, 12, 3)}" fill="#fff"/></g>`).join('')
    + paper('M368 104C340 70 350 38 368 38S396 70 368 104Z', '#C2185B') + `<path d="${disc(368, 62, 8)}" fill="#fff"/>` + tree(94, 116, .5) + tree(300, 96, .45) + tree(208, 204, .5)),
  dash: () => svg(480, 260, paper(box(34, 26, 412, 226, 22), '#fff') + paper('M62 186A88 88 0 0 1 238 186H206A56 56 0 0 0 94 186Z', '#FFE07A', 3, 5) + '<path d="M62 186A88 88 0 0 1 106 110L122 138A56 56 0 0 0 94 186Z" fill="#9FE3C4"/><path d="M238 186A88 88 0 0 0 194 110L178 138A56 56 0 0 1 206 186Z" fill="#E5484D"/>'
    + `<g class="needle"><path d="M144 178L150 104L156 178Z" fill="${INK}"/></g><path d="${disc(150, 178, 13)}" fill="${INK}"/>`
    + [['#C2185B', 120], ['#FF9F1C', 84], ['#1E7A52', 58], ['#C9BCFF', 38]].map(([c, h], i) => `<g class="grow" style="animation-delay:${-i * .6}s"><path d="${box(276 + i * 38, 210 - h, 28, h, 6)}" fill="${c}"/></g>`).join('') + '<path d="M268 212H424" stroke="#2B2340" stroke-width="4" stroke-linecap="round"/>'),
};

/* ---- hobbies, 180 x 180 ---- */
const blob = c => paper('M20 60Q40 8 100 14T166 80T126 164T26 138T20 60Z', c, 4, 6);
const TOYS = [
  ['Photography', blob('#C9BCFF') + paper(box(34, 62, 112, 74, 14), '#C2185B') + paper('M66 62L74 46H108L116 62Z', '#9B1B4B', 2, 3) + paper(disc(90, 98, 29), '#fff', 2, 4) + `<path d="${disc(90, 98, 20)}" fill="${INK}"/><path d="${disc(83, 91, 6)}" fill="#C9BCFF"/><path d="${box(122, 71, 14, 9, 3)}" fill="#FFE07A"/><g class="flash"><path d="${petals(62, 12, 22)}" transform="translate(90 98)" fill="#fff" opacity=".85"/></g>`],
  ['Movies', blob('#FFE07A') + paper(box(36, 78, 108, 66, 8), INK) + '<path d="M50 98H130M50 112H112M50 126H122" stroke="#fff" stroke-opacity=".5" stroke-width="4" stroke-linecap="round"/>' + `<g class="a clap">${paper(box(36, 56, 108, 20, 4), '#fff', 2, 3)}<path d="M46 76L56 56H72L62 76ZM78 76L88 56H104L94 76ZM110 76L120 56H136L126 76Z" fill="#E5484D"/></g>`],
  ['Superheroes', blob('#9FE3C4') + `<g class="a cape">${paper('M66 58Q90 68 114 58Q142 110 146 150Q126 138 118 152Q104 138 90 154Q76 138 62 152Q54 138 34 150Q38 110 66 58Z', '#E5484D')}<path d="M90 64V146M76 66L62 140M104 66L118 140" stroke="#C2323A" stroke-width="3"/></g>` + paper('M90 72L97 88L114 90L101 101L105 118L90 109L75 118L79 101L66 90L83 88Z', '#FFC93C', 2, 3) + paper(disc(90, 44, 18), '#FFE4D6', 2, 3) + '<path d="M70 40Q80 34 90 40Q100 34 110 40Q108 52 97 51Q92 50 90 46Q88 50 83 51Q72 52 70 40Z" fill="#C2185B"/><path d="M78 43h8M94 43h8" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'],
  ['Motion graphics', blob('#FFB49A') + '<path d="M36 132C62 132 66 52 92 52S122 132 146 60" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/><path d="M36 132C62 132 66 52 92 52S122 132 146 60" fill="none" stroke="#C2185B" stroke-width="4" stroke-linecap="round"/>' + [[36, 132], [92, 52], [146, 60]].map(([x, y]) => paper(`M${x} ${y - 11}L${x + 11} ${y}L${x} ${y + 11}L${x - 11} ${y}Z`, '#fff', 2, 3)).join('') + `<g><animateMotion dur="2.6s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keyPoints="0;1;0" keySplines=".5 0 .5 1;.5 0 .5 1" path="M36 132C62 132 66 52 92 52S122 132 146 60"/>${paper(disc(0, 0, 13), '#FF9F1C', 2, 4)}</g>`],
  ['Web design', blob('#FFF1B8') + paper(box(30, 46, 120, 94, 12), '#fff') + `<path d="M30 68V58q0 -12 12 -12h96q12 0 12 12v10Z" fill="#C9BCFF"/><path d="${disc(44, 57, 4)}${disc(56, 57, 4)}${disc(68, 57, 4)}" fill="#fff"/>` + paper(box(42, 80, 44, 46, 6), '#FFB49A', 2, 3) + '<path d="M98 86H138M98 100H138M98 114H122" stroke="#4A4163" stroke-width="6" stroke-linecap="round"/>' + paper('M112 104L150 122L133 128L126 145Z', '#C2185B', 3, 4)],
  ['Automation', blob('#C9BCFF') + [[72, 84, 34, '#FF9F1C', 9], [122, 122, 24, '#1E7A52', 7]].map(([x, y, r, c, n]) => `<g transform="translate(${x} ${y})"><g class="a gear"${r < 30 ? ' style="animation-direction:reverse;animation-duration:7s"' : ''}>${Array.from({ length: n }, (_, i) => `<path d="${box(-6, -r - 9, 12, 16, 3)}" transform="rotate(${i * 360 / n})" fill="${c}"/>`).join('')}<path d="${disc(0, 0, r)}" fill="${c}" stroke="#fff" stroke-opacity=".5" stroke-width="2"/><path d="${disc(0, 0, r * .42)}" fill="#fff"/></g></g>`).join('')],
];
const ROSETTE = `<svg viewBox="-80 -80 160 220">${paper('M-34 30L-52 128L-24 112L-6 134L4 40Z', '#C2185B')}${paper('M34 30L52 128L24 112L6 134L-4 40Z', '#E5484D')}<g class="spin">${paper(petals(62, 16, 13), '#FF9F1C', 3, 5)}<path d="${petals(48, 14, 11)}" fill="#FFC93C"/></g>${paper(disc(0, 0, 34), '#fff', 2, 4)}<path d="M0 -22L6.500 -8L22 -7L10 3L14 18L0 9L-14 18L-10 3L-22 -7L-6.500 -8Z" fill="#C2185B"/></svg>`;
