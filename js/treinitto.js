// ==========================================================
// Treinitto: o personal trainer do app. Boneco em peças (SVG) com o visual que a pessoa escolheu.
// Cada animação só diz onde ficam corpo, mãos, pés e rosto num dado instante; o resto se ajusta.
// Quadro de 260 de largura; o chão fica em y = 262.
// ==========================================================
import { DEFAULT_AVATAR, itemOf, arruma } from './game.js';

const GROUND = 262, PI = Math.PI, INK = '#1A1A1A', NAVY = '#24324A', STEEL = '#7F8B99', S = .43;
const C = { root: 167.4, sh: [45, -29], hip: [22, 55], arm: 96, leg: 25, hand: 12.5, bar: 20, hang: 132, top: 102, foot: 26, hips: [50, 28] };
const lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (k) => { k = clamp(k); return k * k * (3 - 2 * k); };
const pop = (k) => { k = clamp(k); return 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2; };
const n = (v) => Math.round(v * 10) / 10;
// Vai e volta (0 → 1 → 0) num ciclo de "seg" segundos, com pausa curta em cima.
const vaiVem = (t, seg) => { const u = (t % seg) / seg; return u < .4 ? ease(u / .4) : u < .5 ? 1 : u < .9 ? 1 - ease((u - .5) / .4) : 0; };

// Peças do Treinitto (coordenadas do desenho original; o corpo gira em torno de 405,270).
const P = {
 "stache": "M540.2 133.6L539.7 130.1L538.5 125.6L537.2 122.4L535.5 119.4L533.3 116.4L531.1 114.3L528.6 112.7L526.4 112.0L525.3 112.1L524.5 112.3L523.8 112.8L523.3 113.6L523.0 115.2L523.4 119.9L523.0 122.3L521.5 126.3L520.5 128.1L519.5 129.5L517.1 131.9L514.3 133.5L510.6 134.9L507.4 135.4L505.4 135.4L503.4 135.0L500.9 134.4L498.6 133.5L492.4 130.4L480.4 123.1L472.1 119.0L469.1 117.7L465.4 116.4L458.6 115.0L454.9 114.6L446.1 114.6L443.1 114.9L440.1 115.5L436.6 116.6L432.4 118.4L429.6 120.0L424.6 123.5L423.4 124.1L422.1 124.4L420.9 124.2L419.6 123.8L414.6 120.9L411.9 119.6L408.1 118.2L405.1 117.3L402.6 116.8L400.4 116.6L389.6 116.6L386.1 117.0L380.6 118.2L377.6 119.2L372.1 121.4L368.6 123.1L365.1 125.2L352.1 134.5L346.4 138.1L343.1 139.5L338.9 140.9L336.1 141.4L333.4 141.5L329.4 140.8L325.9 139.5L322.9 137.7L320.4 135.2L318.3 131.8L317.0 128.4L316.7 126.1L317.0 121.6L316.8 119.9L316.4 119.2L315.8 118.7L315.1 118.4L314.2 118.4L312.8 118.7L311.3 119.4L309.9 120.3L308.2 121.8L305.3 125.1L303.1 128.9L301.6 133.1L300.8 136.6L300.6 140.1L300.7 148.1L301.1 151.1L302.0 154.6L303.1 157.4L305.0 161.1L306.6 163.8L308.4 166.3L310.7 168.9L313.5 171.7L315.9 173.7L318.9 175.7L322.9 178.0L327.1 180.1L332.1 182.0L340.4 184.0L342.9 184.3L347.9 184.5L352.6 185.2L354.9 185.3L357.1 185.2L361.9 184.5L366.4 184.2L373.1 183.1L376.4 182.4L380.4 181.2L388.4 178.5L392.1 177.0L397.6 174.3L400.9 172.4L404.4 170.1L408.3 167.0L413.0 163.1L415.7 160.6L420.6 155.4L421.9 154.5L423.1 154.2L424.5 154.6L425.9 155.5L433.4 162.4L440.1 167.4L445.6 170.8L452.1 174.0L460.1 177.0L467.1 178.9L481.6 181.2L484.6 181.3L488.1 181.3L497.1 180.1L501.9 179.1L505.9 178.0L511.9 176.0L515.1 174.4L519.1 171.9L524.1 168.4L527.8 165.3L530.9 162.1L533.3 158.8L535.6 154.9L537.8 150.1L539.0 146.4L540.1 140.1L540.3 137.1Z",
 "band": "M342 73C372 52 425 42 459 59L468 80C430 64 385 71 346 95Z",
 "tails": "M348 75C320 70 300 53 273 44L259 72C290 75 318 83 346 91ZM348 80C318 83 280 88 241 98L253 127C285 112 318 98 350 92Z",
 "head": "M408 38C445 38 461 57 468 80L490 142C494 188 410 198 410 198S322 188 327 142L345 92C352 58 372 38 408 38Z",
 "shirt": "M337 156C337 200 326 230 300 246C303 292 314 326 329 358Q408 370 488 358C503 326 514 292 517 246C491 230 480 200 480 156H453C454 208 440 236 408 236S362 208 363 156Z",
 "shorts": "M329 350H488L496 396Q497 402 490 403L432 406Q426 406 424 401L416 386H402L394 401Q392 406 386 406L326 403Q319 402 320 396Z",
 "shoe": "M284 482C281 462 300 460 313 451C317 438 337 438 343 448Q351 452 358 449C361 460 361 470 360 482Z",
 "sole": "M286 478H358Q361 478 361 484T356 490H288Q282 490 282 484T286 478Z"
};
const CORACAO = 'M0 20C-30 0 -24 -22 -10 -22C-3 -22 0 -16 0 -12C0 -16 3 -22 10 -22C24 -22 30 0 0 20Z';
const STAR = 'M0 -10l3 7 7.5 .6 -5.7 4.9 1.8 7.3 -6.6 -4 -6.6 4 1.8 -7.3 -5.7 -4.9 7.5 -.6z';

// Cotovelo/joelho: ponto do meio de dois ossos iguais. "dir" escolhe o lado da dobra.
function mid(a, b, len, dir) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, h = Math.sqrt(Math.max(0, (len / 2) ** 2 - (d / 2) ** 2));
  return [(a[0] + b[0]) / 2 - dy / d * h * dir, (a[1] + b[1]) / 2 + dx / d * h * dir];
}
function cone(a, b, ra, rb, c) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy), dot = (q, r) => `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="${n(r)}" fill="${c}"/>`;
  if (d <= Math.abs(ra - rb) + .1) return dot(a, ra) + dot(b, rb);
  const g = Math.atan2(dy, dx), h = Math.acos((ra - rb) / d), q = (o, r, w) => `${n(o[0] + r * Math.cos(w))} ${n(o[1] + r * Math.sin(w))}`;
  return dot(a, ra) + dot(b, rb) + `<path d="M${q(a, ra, g + h)}L${q(b, rb, g + h)}L${q(b, rb, g - h)}L${q(a, ra, g - h)}Z" fill="${c}"/>`;
}
// Braço curvo: um só traço que engrossa no ombro e afina no pulso, sem quina no cotovelo.
function tubo(a, m, b, r, de, ate, c) {
  const q = [2 * m[0] - (a[0] + b[0]) / 2, 2 * m[1] - (a[1] + b[1]) / 2], L = [], R = [], N = 14; let dots = '';
  for (let i = 0; i <= N; i++) {
    const t = de + (ate - de) * i / N, u = 1 - t, x = u * u * a[0] + 2 * u * t * q[0] + t * t * b[0], y = u * u * a[1] + 2 * u * t * q[1] + t * t * b[1];
    const dx = u * (q[0] - a[0]) + t * (b[0] - q[0]), dy = u * (q[1] - a[1]) + t * (b[1] - q[1]), d = Math.hypot(dx, dy) || 1, k = r(t);
    L.push(`${n(x - dy / d * k)} ${n(y + dx / d * k)}`); R.unshift(`${n(x + dy / d * k)} ${n(y - dx / d * k)}`);
    if (i % 2 === 0) dots += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(k)}"/>`;
  }
  return `<g fill="${c}"><path d="M${[...L, ...R].join('L')}Z"/>${dots}</g>`;
}
// Sombra só onde uma parte passa por cima do braço: "borda" são pontos em volta da parte de cima.
const SOMBRA = 'stroke="#000" stroke-opacity=".24" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" fill="none"';
function amostra(a, m, b, de, ate) {
  const q = [2 * m[0] - (a[0] + b[0]) / 2, 2 * m[1] - (a[1] + b[1]) / 2];
  return Array.from({ length: 19 }, (_, i) => { const t = de + (ate - de) * i / 18, u = 1 - t, dx = u * (q[0] - a[0]) + t * (b[0] - q[0]), dy = u * (q[1] - a[1]) + t * (b[1] - q[1]), d = Math.hypot(dx, dy) || 1;
    return [u * u * a[0] + 2 * u * t * q[0] + t * t * b[0], u * u * a[1] + 2 * u * t * q[1] + t * t * b[1], grossura(t), -dy / d, dx / d]; });
}
function sombra(borda, partes) {
  let d = '', on = false;
  for (const [x, y] of borda) { const dentro = partes.some((q) => Math.hypot(x - q[0], y - q[1]) < q[2] - .8); if (dentro) d += `${on ? 'L' : 'M'}${n(x)} ${n(y)}`; on = dentro; }
  return d ? `<path d="${d}" ${SOMBRA}/>` : '';
}
const roda = (x, y, k) => Array.from({ length: 49 }, (_, i) => [x + k * Math.cos(i * PI / 24), y + k * Math.sin(i * PI / 24)]);
const grossura = (t) => t < .45 ? 17.5 - 1.5 * (t / .45) : 16 - 7 * ease((t - .45) / .5);
const part = (d, c) => `<path d="${d}" fill="${c}"/>`;
const ink = (d, w = 7) => `<path d="${d}" fill="none" stroke="${A.ink}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const local = (s) => `<g transform="scale(${S}) translate(-405 -270)">${s}</g>`;

// ---------- Visual ----------
const mix = (h, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(h.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
let A = null, corte = 0;   // visual em uso no desenho atual; número do recorte da estampa
function vestir(av, locked) {
  const a = arruma({ ...DEFAULT_AVATAR, ...av }), roupa = itemOf('plates', a.plates);
  const [shirt, cor2] = locked ? ['#CFC6BB', '#BDB3A7'] : roupa.colors, skin = locked ? '#E8E1D8' : itemOf('face', a.face).color;
  A = { ...a, shirt, cor2, skin, shade: mix(skin, .84), ink: locked ? '#A79D91' : INK, navy: locked ? '#A79D91' : roupa.calca || roupa.short || NAVY, pelo: locked ? '#A79D91' : itemOf('hair', a.hair).color, faixa: locked ? null : itemOf('band', a.band), roupa: locked ? {} : roupa, brilha: !locked && roupa.sparkle };
}
const BIGODE = {
  classico: () => part(P.stache, A.pelo),
  nenhum: () => '',
  fino: () => `<g transform="translate(423 150) scale(.86 .42) translate(-423 -150)">${part(P.stache, A.pelo)}</g>`,
  chevron: () => part('M423 128C398 112 352 120 334 166C330 180 344 186 360 182C384 176 404 178 423 172C442 178 462 176 486 182C502 186 516 180 512 166C494 120 448 112 423 128Z', A.pelo),
  imperial: () => part(P.stache, A.pelo) + fio('M311 130C292 104 306 82 324 88C338 94 330 112 320 108M532 126C552 100 538 78 520 84C506 90 514 108 524 104', 9),
  dali: () => fio('M423 142C394 126 356 152 326 142C302 134 296 110 312 94M423 142C452 126 490 152 520 142C544 134 550 110 534 94', 10) + part('M423 132C404 122 376 130 356 148C380 156 408 154 423 148C438 154 466 156 490 148C470 130 442 122 423 132Z', A.pelo),
  morsa: () => part('M423 120C392 104 340 112 318 150C306 174 308 204 322 214C340 206 352 196 372 196C394 200 410 196 423 184C436 196 452 200 474 196C494 196 506 206 524 214C538 204 540 174 528 150C506 112 454 104 423 120Z', A.pelo),
  ferradura: () => part('M423 124C396 112 352 118 344 146L336 212Q348 226 362 212L370 162C386 154 406 158 423 152C440 158 460 154 476 162L484 212Q498 226 510 212L502 146C494 118 450 112 423 124Z', A.pelo),
  cavanhaque: () => `<g transform="translate(423 148) scale(.6 .6) translate(-423 -148)">${part(P.stache, A.pelo)}</g>`,
  barba: () => `<g transform="translate(423 148) scale(.74 .8) translate(-423 -148)">${part(P.stache, A.pelo)}</g>`,
  viking: () => `<g transform="translate(423 148) scale(.9 .9) translate(-423 -148)">${part(P.stache, A.pelo)}</g>`
};
// Parte do queixo: fica atrás da boca e desce junto quando ela abre.
const QUEIXO = {
  cavanhaque: (m) => `<g transform="translate(0 ${n(m * 26)})">${part('M396 184Q423 172 450 184L440 220Q423 236 406 220Z', A.pelo)}</g>`,
  barba: (m) => part(`M328 136C326 196 346 ${n(244 + m * 10)} 410 ${n(248 + m * 10)}C474 ${n(244 + m * 10)} 496 196 491 136C478 168 452 158 423 158C394 158 342 168 328 136Z`, A.pelo),
  viking: (m) => part(`M328 136C326 196 346 ${n(240 + m * 8)} 380 252L410 312L440 252C474 ${n(240 + m * 8)} 496 196 491 136C478 168 452 158 423 158C394 158 342 168 328 136Z`, A.pelo) + '<rect x="394" y="258" width="32" height="13" rx="5" fill="#F2B705"/>'
};
const fio = (d, w) => `<path d="${d}" fill="none" stroke="${A.pelo}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

// ---------- Faixas ----------
// A faixa é uma tira curva: "t" vai da esquerda (0) à direita (1) e "f" de cima (0) a baixo (1).
const CIMA = [[342, 73], [372, 52], [425, 42], [459, 59]], BAIXO = [[346, 95], [385, 71], [430, 64], [468, 80]];
const naFaixa = (t, f) => { const u = 1 - t, z = (q, i) => u * u * u * q[0][i] + 3 * u * u * t * q[1][i] + 3 * u * t * t * q[2][i] + t * t * t * q[3][i]; return [0, 1].map((i) => n(lerp(z(CIMA, i), z(BAIXO, i), f))); };
const retalho = (t0, t1, f0, f1, c) => { const N = 6, L = []; for (let i = 0; i <= N; i++) L.push(naFaixa(lerp(t0, t1, i / N), f0)); for (let i = N; i >= 0; i--) L.push(naFaixa(lerp(t0, t1, i / N), f1)); return part(`M${L.map((q) => q.join(' ')).join('L')}Z`, c); };
const listrasV = (cs) => cs.map((c, i) => retalho(i / cs.length, (i + 1) / cs.length, 0, 1, c)).join('');
const listrasH = (cs, w = cs.map(() => 1)) => { const tot = w.reduce((a, b) => a + b); let q = 0; return cs.map((c, i) => { const de = q; q += w[i] / tot; return retalho(0, 1, de, q, c); }).join(''); };
const bola = (t, rr, c, f = .5) => { const [x, y] = naFaixa(t, f); return `<circle cx="${x}" cy="${y}" r="${rr}" fill="${c}"/>`; };
const cruz = (t, fundo, c) => retalho(0, 1, 0, 1, fundo) + retalho(t - .045, t + .045, 0, 1, c) + retalho(0, 1, .36, .64, c);
const forma = (t, d, c, g = -13) => { const [x, y] = naFaixa(t, .5); return `<path d="${d}" transform="translate(${x} ${y}) rotate(${g})" fill="${c}"/>`; };
const BANDEIRA = {
  italia: () => listrasV(['#1F9D55', '#fff', '#E03230']),
  brasil: () => retalho(0, 1, 0, 1, '#1F9D55') + forma(.52, 'M0 -11L23 0L0 11L-23 0Z', '#FFD21F') + bola(.52, 6.5, '#1D3F94'),
  argentina: () => listrasH(['#74B9E8', '#fff', '#74B9E8']) + bola(.52, 5, '#F2B010'),
  portugal: () => retalho(0, .42, 0, 1, '#1B7A43') + retalho(.42, 1, 0, 1, '#DB2B2B') + bola(.42, 8, '#FFD21F') + bola(.42, 4, '#DB2B2B'),
  espanha: () => listrasH(['#C8202A', '#FFC61E', '#C8202A'], [1, 2, 1]),
  franca: () => listrasV(['#2346A0', '#fff', '#E03230']),
  alemanha: () => listrasH(['#1A1A1A', '#DB2B2B', '#FFC61E']),
  inglaterra: () => cruz(.52, '#fff', '#D3242C'),
  irlanda: () => listrasV(['#1F9D55', '#fff', '#F58A2C']),
  holanda: () => listrasH(['#C8202A', '#fff', '#2A4FA2']),
  suecia: () => cruz(.38, '#1F6FB2', '#FFD21F'),
  eua: () => listrasH(['#C8202A', '#fff', '#C8202A', '#fff', '#C8202A']) + retalho(0, .4, 0, .62, '#24408E') + [.07, .2, .33].map((t) => bola(t, 2.4, '#fff', .2) + bola(t, 2.4, '#fff', .44)).join(''),
  canada: () => retalho(0, .3, 0, 1, '#DB2B2B') + retalho(.3, .74, 0, 1, '#fff') + retalho(.74, 1, 0, 1, '#DB2B2B') + forma(.52, 'M0 -11L3 -5 7 -7 6 -1 11 1 4 6 5 9 0 8 -5 9 -4 6 -11 1 -6 -1 -7 -7 -3 -5Z', '#DB2B2B'),
  mexico: () => listrasV(['#157A41', '#fff', '#D3242C']) + bola(.5, 6, '#9A6A2C'),
  colombia: () => listrasH(['#FFD21F', '#24408E', '#D3242C'], [2, 1, 1]),
  uruguai: () => listrasH(['#fff', '#3F7FCB', '#fff', '#3F7FCB', '#fff']) + retalho(0, .3, 0, .6, '#fff') + bola(.15, 7, '#F2B010', .34),
  jamaica: () => { const q = (t, f) => naFaixa(t, f).join(' '); return retalho(0, 1, 0, 1, '#1F9D55') + part(`M${q(0, 0)}L${q(.5, .5)}L${q(0, 1)}ZM${q(1, 0)}L${q(.5, .5)}L${q(1, 1)}Z`, '#1A1A1A') + `<path d="M${q(.03, .06)}L${q(.97, .94)}M${q(.03, .94)}L${q(.97, .06)}" stroke="#FFD21F" stroke-width="6"/>`; },
  japao: () => retalho(0, 1, 0, 1, '#fff') + bola(.52, 8.5, '#D3242C')
};
const PONTAS = P.tails.split(/(?<=Z)/);
function faixaSvg(p) {
  const it = A.faixa || {}, c = it.colors || [A.cor2, A.cor2];
  return `<g transform="rotate(${n(p.st * 2.4 - p.r)} 344 85)">${part(PONTAS[0], c[0])}${part(PONTAS[1], c[1] || c[0])}</g>${it.flag ? BANDEIRA[it.flag]() : part(P.band, c[0]) + (it.fio ? retalho(0, 1, .36, .64, it.fio) : '')}`;
}
const COBRE = ['bone', 'gorro', 'natal', 'cowboy', 'viking', 'gladiador', 'pirata'];   // cobrem a faixa e as sobrancelhas
const CABELO = {   // por baixo da faixa
  moicano: () => part('M374 50C362 24 372 2 384 -4L392 10L402 -18L414 6L428 -20L436 6L452 -8C462 10 460 32 450 46Q412 30 374 50Z', A.pelo),
  topete: () => part('M344 88C332 44 352 14 392 10C436 -14 494 4 490 40C492 58 488 72 486 86C476 60 452 52 412 52C380 52 354 62 344 88Z', A.pelo),
  coque: () => `<circle cx="412" cy="6" r="21" fill="${A.pelo}"/>${part('M344 88C344 44 372 26 412 26C452 26 482 46 486 86C468 56 440 48 412 48C384 48 360 58 344 88Z', A.pelo)}<path d="M396 25H428" stroke="#E03230" stroke-width="8" stroke-linecap="round"/>`
};
const CABECA = {
  bone: () => `<path d="M343 92C338 14 488 8 487 88Q415 70 343 92Z" fill="${A.cor2}"/><path d="M462 66Q536 60 556 90Q560 98 548 98Q505 88 466 92Z" fill="${mix(A.cor2, .8)}"/><circle cx="413" cy="31" r="7" fill="${mix(A.cor2, .8)}"/>`,
  fone: () => `<path d="M340 112C326 6 500 2 490 108" fill="none" stroke="#24324A" stroke-width="13" stroke-linecap="round"/><rect x="322" y="82" width="30" height="50" rx="14" fill="#F2B010"/><rect x="478" y="78" width="30" height="50" rx="14" fill="#F2B010"/>`,
  chef: () => `<g transform="translate(0 26)"><circle cx="368" cy="4" r="27" fill="#fff"/><circle cx="456" cy="2" r="27" fill="#fff"/><circle cx="412" cy="-12" r="33" fill="#fff"/><path d="M364 8H460L456 56Q412 44 368 58Z" fill="#F1F3F6"/></g>`,
  gorro: () => part('M340 92C336 24 372 2 412 2C452 2 492 24 488 88Q412 60 340 92Z', A.cor2) + part('M332 104Q412 62 496 98L491 64Q412 32 336 70Z', mix(A.cor2, .8)) + '<circle cx="412" cy="-4" r="16" fill="#fff"/>',
  natal: () => part('M342 84C346 22 396 -16 450 -10C504 -2 532 38 542 84C522 62 506 54 484 54L486 80Q412 52 342 84Z', '#DB2B2B') + '<path d="M344 86Q412 56 486 80" fill="none" stroke="#fff" stroke-width="25" stroke-linecap="round"/><circle cx="542" cy="92" r="17" fill="#fff"/>',
  cowboy: () => part('M356 62C358 6 384 -14 412 0C440 -14 468 4 470 58Z', '#9A6234') + '<path d="M356 54Q412 72 470 50" fill="none" stroke="#5E3A1C" stroke-width="13"/>' + part('M286 58Q300 40 340 58Q412 80 486 54Q526 36 540 54Q500 94 412 90Q326 94 286 58Z', '#B3763F'),
  viking: () => part('M346 62C300 60 286 20 294 -12C310 18 330 26 356 28ZM484 60C530 58 544 18 536 -14C520 16 500 24 474 26Z', '#F3E7CF') + part('M340 92C340 24 378 -2 412 -2C448 -2 490 24 490 90Q412 62 340 92Z', '#A5B0BC') + '<path d="M341 82Q412 52 490 80" fill="none" stroke="#C98B1B" stroke-width="17"/><path d="M412 0V60" stroke="#C98B1B" stroke-width="13"/>',
  gladiador: () => part('M340 46C338 -4 384 -22 416 -22C456 -22 496 -2 492 46Q412 6 340 46Z', '#D3242C') + part('M338 94C340 40 376 14 412 14C450 14 490 40 492 92Q412 62 338 94ZM338 86L328 150Q350 156 362 128L360 80ZM470 78L492 84L499 146Q480 150 470 124Z', '#E9AE1F') + '<path d="M340 84Q412 54 491 82" fill="none" stroke="#B97F0C" stroke-width="7"/>',
  festa: () => part('M374 56L418 -22L456 52Q412 38 374 56Z', '#7A3FC4') + '<circle cx="418" cy="-18" r="11" fill="#FFD21F"/><circle cx="406" cy="26" r="6" fill="#FFD21F"/><circle cx="428" cy="10" r="6" fill="#5CD3B8"/><circle cx="434" cy="38" r="6" fill="#F39AC4"/>',
  pirata: () => part('M312 72C330 26 370 -8 412 -8C454 -8 494 20 516 66Q412 34 312 72Z', '#1F1F24') + '<path d="M318 68Q412 32 511 63" fill="none" stroke="#F2B705" stroke-width="7"/><circle cx="412" cy="18" r="12" fill="#fff"/><path d="M405 26h14v8h-14z" fill="#fff"/><circle cx="407" cy="18" r="3" fill="#1F1F24"/><circle cx="417" cy="18" r="3" fill="#1F1F24"/>',
  coroa: () => `<path d="M362 56L352 0L384 24L410 -14L436 22L468 -2L462 52Q412 38 362 56Z" fill="#F2B705"/><circle cx="410" cy="32" r="7" fill="#E03230"/>`
};
const PESCOCO = {
  nada: () => '',
  gravata: () => `<path d="M411 224L370 202V246ZM411 224L452 202V246Z" fill="#E03230"/><circle cx="411" cy="224" r="10" fill="#A8211F"/>`,
  apito: () => `<path d="M352 188Q372 270 411 278Q450 270 470 188" fill="none" stroke="#F2B010" stroke-width="6"/><rect x="392" y="272" width="42" height="22" rx="10" fill="#C3CAD3"/><circle cx="402" cy="284" r="13" fill="#C3CAD3"/><circle cx="402" cy="284" r="5" fill="#24324A"/>`,
  medalha: () => `<path d="M352 188L411 286L470 188" fill="none" stroke="#1F6FB2" stroke-width="13" stroke-linejoin="round"/><circle cx="411" cy="296" r="24" fill="#F2B705"/><path d="${STAR}" transform="translate(411 293) scale(1.5)" fill="#fff"/>`,
  toalha: () => part('M340 172Q408 232 478 172L506 190L500 318H456L462 216Q410 262 356 216L362 318H316L312 190Z', '#F7F7F2') + '<path d="M317 296H361M457 296H500" stroke="#4F9BD0" stroke-width="9"/>',
  cachecol: () => part('M334 176Q408 226 484 176L492 208Q408 262 326 208Z', '#D3242C') + part('M438 226L478 214L488 318L448 322Z', '#B01D25') + '<path d="M446 296L487 292" stroke="#fff" stroke-width="9"/>',
  flores: () => [[340, 196], [352, 226], [376, 250], [408, 260], [440, 250], [464, 226], [476, 196]].map(([x, y], i) => flor(x, y, ['#F2559B', '#FFD21F', '#fff'][i % 3], .8)).join(''),
  corrente: () => `<path d="M350 188Q368 268 411 272Q454 268 472 188" fill="none" stroke="#F2B705" stroke-width="11" stroke-dasharray="13 4"/><path d="M397 272H425L411 300Z" fill="#F2B705"/>`
};

const flor = (x, y, c, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">${[0, 72, 144, 216, 288].map((g) => `<ellipse cy="-11" rx="8" ry="11" transform="rotate(${g})" fill="${c}"/>`).join('')}<circle r="6" fill="#F58A2C"/></g>`;

// ---------- Estampas ----------
// Desenhadas por cima da camisa e recortadas no formato dela (x de 300 a 517, y de 156 a 366).
const ESTAMPA = {
  listras: () => [196, 236, 276, 316, 356].map((y) => `<rect x="290" y="${y}" width="240" height="18" fill="${A.cor2}"/>`).join(''),
  camisa10: () => `<path d="M372 158Q408 196 444 158" fill="none" stroke="${A.cor2}" stroke-width="14"/><path d="M382 262L396 250V322" fill="none" stroke="${A.cor2}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="437" cy="286" rx="17" ry="33" fill="none" stroke="${A.cor2}" stroke-width="15"/>`,
  camuflada: () => part('M300 236Q330 214 356 238T392 272Q372 300 338 290T300 236ZM430 200Q470 190 500 236T470 280Q436 270 430 240ZM352 330Q392 306 424 330T400 370H350Z', '#4C5F34') + part('M380 206Q404 216 398 244T360 212ZM440 296Q480 292 500 320T450 366Q420 330 440 296ZM310 306Q330 300 336 326T318 356Z', '#A79B63'),
  xadrez: () => `<path d="M318 150V370M366 150V370M414 150V370M462 150V370M510 150V370" stroke="${A.cor2}" stroke-width="19" opacity=".55"/><path d="M290 190H530M290 238H530M290 286H530M290 334H530" stroke="${A.cor2}" stroke-width="19" opacity=".55"/><path d="M390 158V370" stroke="#fff" stroke-width="3" opacity=".8"/>`,
  havaiana: () => [[326, 250], [366, 214], [350, 312], [402, 268], [398, 344], [450, 218], [452, 306], [494, 262], [490, 344]].map(([x, y], i) => flor(x, y, ['#fff', '#FFD21F', '#F2559B'][i % 3], .95)).join(''),
  heroi: () => part('M408 234L458 262L408 334L358 262Z', '#FFD21F') + '<path d="M384 264H432M408 266V304" stroke="#D3242C" stroke-width="13" stroke-linecap="round"/><path d="M290 352H530" stroke="#FFD21F" stroke-width="20"/>',
  smoking: () => part('M366 150L408 322L450 150Z', '#fff') + part('M352 156L366 152L408 322L392 312Q352 250 340 214ZM464 156L450 152L408 322L424 312Q464 250 476 214Z', '#3B3B46') + '<circle cx="408" cy="262" r="4.5" fill="#1F1F24"/><circle cx="408" cy="286" r="4.5" fill="#1F1F24"/><circle cx="408" cy="344" r="6" fill="#55555F"/><path d="M408 222L378 206V238ZM408 222L438 206V238Z" fill="#D3242C"/><circle cx="408" cy="222" r="7" fill="#A8211F"/>',
  esqueleto: () => '<path d="M408 216V346M362 236Q408 218 454 236M356 264Q408 244 460 264M360 292Q408 272 456 292M368 318Q408 300 448 318" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round"/>',
  natal: () => '<path d="M290 236L312 220L334 236L356 220L378 236L400 220L422 236L444 220L466 236L488 220L510 236L532 220" fill="none" stroke="#fff" stroke-width="8"/><path d="M290 350H530" stroke="#fff" stroke-width="13" stroke-dasharray="13 9"/>' + part('M408 246L432 280H420L440 312H376L396 280H384Z', '#1F9D55') + '<rect x="402" y="312" width="12" height="14" fill="#7A4A22"/><circle cx="408" cy="246" r="7" fill="#FFD21F"/>',
  kimono: () => '<path d="M350 156L432 366M466 156L396 300" fill="none" stroke="#C9C5BA" stroke-width="9"/><path d="M290 318H530" stroke="#1F1F24" stroke-width="22"/><path d="M400 318L380 366M408 318L432 364" stroke="#1F1F24" stroke-width="14" stroke-linecap="round"/>',
  moletom: () => `<path d="M356 300H460L476 366H340Z" fill="${mix(A.shirt, .86)}"/><path d="M344 176Q408 246 472 176" fill="none" stroke="${mix(A.shirt, .8)}" stroke-width="24"/><path d="M386 214V262M430 214V262" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`,
  gladiador: () => '<path d="M290 214H530M290 250H530M290 286H530" stroke="#6E431D" stroke-width="7"/><path d="M408 190V320" stroke="#6E431D" stroke-width="7"/><path d="M290 332H530" stroke="#E9AE1F" stroke-width="22"/><circle cx="408" cy="332" r="17" fill="#FFD04A"/>' + [344, 472].flatMap((x) => [232, 268].map((y) => `<circle cx="${x}" cy="${y}" r="6" fill="#E9AE1F"/>`)).join('')
};
const TRONCO = 'M302 182Q340 158 408 158T515 182L505 250H312Z';
function rosto(p, t) {
  const E = [[402, 101], [438, 100]], b = p.brow * 1.6;
  const eyes = E.map(([x, y], i) => {
    const s = i ? 1 : -1, calmo = p.eyes === 'open';
    if (p.eyes === 'happy' || (calmo && A.eyes === 'feliz')) return ink(`M${x - 13} ${y + 5}C${x - 10} ${y - 14} ${x + 10} ${y - 14} ${x + 13} ${y + 5}`, 5.5);
    if (p.eyes === 'sleep') return ink(`M${x - 13} ${y - 3}C${x - 10} ${y + 14} ${x + 10} ${y + 14} ${x + 13} ${y - 3}`, 5.5);
    if (p.eyes === 'force') return ink(`M${x - 11 * -s} ${y - 9}L${x - 9 * s} ${y + 1}L${x + 11 * s} ${y + 8}`, 5.5);
    if (p.eyes === 'star' || (calmo && A.eyes === 'estrela')) return `<path d="${STAR}" transform="translate(${x} ${y - 2}) scale(1.75)" fill="#FFB810"/>`;
    if (calmo && A.eyes === 'coracao') return `<path d="${CORACAO}" transform="translate(${x} ${y}) scale(.62)" fill="#E03262"/>`;
    if (A.eyes === 'tapa' && i) return '';
    if (calmo && A.eyes === 'piscada' && i) return ink(`M${x - 11} ${y}Q${x} ${y + 9} ${x + 11} ${y}`, 5.5);
    if (calmo && A.eyes === 'brilho' && p.blink < .3) return `<ellipse cx="${x + p.look * 1.2}" cy="${y}" rx="11" ry="14" fill="${A.ink}"/><circle cx="${x + 4}" cy="${y - 5}" r="4.5" fill="#fff"/><circle cx="${x - 4}" cy="${y + 5}" r="2.4" fill="#fff"/>`;
    return `<ellipse cx="${x + p.look * 1.2}" cy="${y}" rx="6" ry="${n(9.5 * Math.max(.12, 1 - p.blink))}" fill="${A.ink}"/>`;
  }).join('');
  const brows = p.eyes === 'happy' || p.eyes === 'sleep' || COBRE.includes(A.head) ? '' : fio(`M383 ${75 - b}L407 ${83 - b}M433 ${82 - b}L452 ${72 - b}`, 11);
  const mouth = p.mouth > .08 ? `<path d="M396 164H450C450 ${n(172 + 44 * p.mouth)} 396 ${n(172 + 44 * p.mouth)} 396 164Z" fill="#B3261E"/><ellipse cx="423" cy="${n(166 + 25 * p.mouth)}" rx="13" ry="${n(8 * p.mouth)}" fill="#F0766B"/>` : '';
  const faixa = COBRE.includes(A.head) ? '' : faixaSvg(p);
  const boca = A.stache === 'nenhum' && !mouth ? ink(p.eyes === 'sleep' ? 'M411 158Q423 152 435 158' : 'M402 148Q423 170 444 148', 6) : '';
  const oculos = A.eyes === 'oculos' ? `<path d="M352 90L384 88M456 88L482 84" stroke="${A.ink}" stroke-width="6"/><path d="M376 84H418Q421 118 398 118T376 84ZM424 84H464Q465 116 444 118T424 84Z" fill="${A.ink}"/><path d="M414 88H428" stroke="${A.ink}" stroke-width="7"/><path d="M384 92L396 92M432 92L444 92" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>`
    : A.eyes === 'grau' ? `<g fill="none" stroke="${A.ink}"><circle cx="400" cy="101" r="19" stroke-width="5"/><circle cx="442" cy="100" r="19" stroke-width="5"/><path d="M419 98Q421 94 423 98M381 98L350 92M461 97L484 90" stroke-width="5"/></g>`
    : A.eyes === 'tapa' ? `<path d="M346 78L484 116" stroke="${A.ink}" stroke-width="5"/><path d="M420 88Q440 78 460 92Q462 120 440 122Q420 118 420 88Z" fill="${A.ink}"/>` : '';
  return `${A.head === 'black' ? `<circle cx="412" cy="72" r="94" fill="${A.pelo}"/>` : ''}${part(P.head, A.skin)}${CABELO[A.head] ? CABELO[A.head]() : ''}${QUEIXO[A.stache] ? QUEIXO[A.stache](p.mouth) : ''}${faixa}${brows}${eyes}${oculos}${boca}${mouth}<g transform="rotate(${n(p.st * .8)} 423 135)">${(BIGODE[A.stache] || BIGODE.classico)()}</g>${CABECA[A.head] ? CABECA[A.head]() : ''}`;
}
const tenis = (x, y, s) => `<g transform="translate(${n(x)} ${n(y)}) scale(${-s * S} ${S}) translate(-345 -490)">${part(P.shoe, A.cor2)}<path d="M308 461L322 468M318 453L332 460" stroke="#fff" stroke-width="5" stroke-linecap="round"/>${part(P.sole, '#fff')}</g>`;

const pesinho = (x, y) => `<g transform="translate(${n(x)} ${n(y)})"><path d="M-20 0H20" stroke="${STEEL}" stroke-width="7"/><rect x="-27" y="-12" width="11" height="24" rx="4" fill="#384A6E"/><rect x="16" y="-12" width="11" height="24" rx="4" fill="#384A6E"/><circle r="${C.hand - 1}" fill="${A.skin}"/></g>`;
const trofeu = (x, y) => `<g transform="translate(${n(x)} ${n(y)})"><path d="M-16 -42C-34 -44 -32 -22 -13 -20M16 -42C34 -44 32 -22 13 -20" fill="none" stroke="#D99A00" stroke-width="5"/><path d="M-19 -48H19V-32C19 -12 8 -8 0 -8S-19 -12 -19 -32Z" fill="#FFC52E"/><path d="M-4 -10H4V2H-4Z" fill="#D99A00"/><rect x="-13" y="0" width="26" height="9" rx="3" fill="#24324A"/></g>`;

// O que ele segura nas poses novas.
function objetos(p) {
  const mao = (x, y) => `<circle cx="${n(x)}" cy="${n(y)}" r="${C.hand}" fill="${A.skin}"/>`;
  if (p.kettle) { const x = (p.lhx + p.rhx) / 2, y = p.lhy; return `<path d="M${n(x - 15)} ${n(y + 22)}C${n(x - 24)} ${n(y - 10)} ${n(x + 24)} ${n(y - 10)} ${n(x + 15)} ${n(y + 22)}" fill="none" stroke="#24324A" stroke-width="8"/><circle cx="${n(x)}" cy="${n(y + 32)}" r="20" fill="#384A6E"/><circle cx="${n(x)}" cy="${n(y + 32)}" r="8" fill="#F2B705"/>${mao(p.lhx, y)}${mao(p.rhx, y)}`; }
  if (p.bolsa !== undefined) return `<g transform="translate(${n(p.lhx)} ${n(p.lhy)}) rotate(${n(p.bolsa)})"><path d="M-13 24C-13 -4 13 -4 13 24" fill="none" stroke="#24324A" stroke-width="5"/><rect x="-29" y="20" width="58" height="32" rx="12" fill="#1F6FD1"/><path d="M-13 20V52M13 20V52" stroke="#fff" stroke-width="5"/></g>${mao(p.lhx, p.lhy)}`;
  if (p.garrafa) return `<g transform="translate(${n(p.rhx)} ${n(p.rhy)}) rotate(${n(p.garrafa)})"><rect x="-9" y="-19" width="18" height="38" rx="6" fill="#4FB3E8"/><rect x="-6" y="-28" width="12" height="10" rx="3" fill="#24324A"/><path d="M-9 -5H9V5H-9Z" fill="#fff"/></g>${mao(p.rhx + 5, p.rhy + 6)}`;
  if (p.dedao) return `<g transform="translate(${n(p.rhx)} ${n(p.rhy)}) scale(${n(p.dedao * 100) / 100})"><path d="M-8 -6C-9 -14 -6 -19 -6 -27" stroke="${A.skin}" stroke-width="10.5" stroke-linecap="round" fill="none"/><rect x="-14" y="-12" width="28" height="26" rx="10" fill="${A.skin}"/><path d="M-2 -5H13M-1 1.5H14M-2 8H12" stroke="#000" stroke-opacity=".24" stroke-width="2.4" stroke-linecap="round"/><path d="M-11 13Q0 19 11 13" ${SOMBRA}/></g>`;
  if (p.celular) return `<g transform="translate(${n(p.rhx)} ${n(p.rhy - 12)}) rotate(14)"><rect x="-11" y="-20" width="22" height="38" rx="5" fill="#24324A"/><circle cx="-4" cy="-13" r="3" fill="#8FB7DE"/></g>${mao(p.rhx, p.rhy)}${p.flash > .02 ? `<circle cx="${n(p.rhx - 4)}" cy="${n(p.rhy - 26)}" r="${n(34 * p.flash)}" fill="#fff" opacity=".85"/>` : ''}<path d="M${n(p.lhx - 3)} ${n(p.lhy - 6)}l-6 -16M${n(p.lhx + 3)} ${n(p.lhy - 6)}l6 -16" stroke="${A.skin}" stroke-width="7" stroke-linecap="round"/>`;
  if (p.puxa) return `<path d="M130 -120V${n(p.lhy)}" stroke="${STEEL}" stroke-width="3"/><path d="M${n(p.lhx - 14)} ${n(p.lhy + 8)}L${n(p.lhx + 4)} ${n(p.lhy)}H${n(p.rhx - 4)}L${n(p.rhx + 14)} ${n(p.rhy + 8)}" fill="none" stroke="${NAVY}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>${mao(p.lhx, p.lhy)}${mao(p.rhx, p.rhy)}`;
  return '';
}
function boneco(p, t, c, at) {
  const R = A.roupa, mg = R.manga || 0, corM = R.corManga || A.shirt, perna = R.calca || A.skin, pano = (q) => grossura(q) + 1.8, id = `tk${corte = (corte + 1) % 9999}`;
  const senta = p.senta || p.lotus;
  const lado = (s, hx, hy, fx, fy, outro) => {
    const sh = at(s * c.sh[0], c.sh[1]), h = [hx, hy], d = s * clamp((sh[1] - hy) / 18, -1, 1), cot = s < 0 ? p.le : p.re, e = cot ? [p.x + cot[0], p.y + cot[1]] : mid(sh, h, c.arm * (p.len || 1), d);
    const hip = at(s * c.hip[0], c.hip[1]), k = mid(hip, [fx, fy - 15], c.leg, -s), rm = p.luvas ? 15 : c.hand;
    const cima = amostra(sh, e, h, 0, .3), ante = amostra(sh, e, h, .58, .95), braco = [...cima, ...ante, ...amostra(sh, e, h, .3, .58)];
    const mao = p.dedao && s > 0 ? '' : `<circle cx="${n(hx)}" cy="${n(hy)}" r="${rm}" fill="${p.luvas ? '#DB2B2B' : A.skin}"/>`;
    return { braco: [...braco, [hx, hy, rm]],
      back: tubo(sh, e, h, grossura, 0, .55, A.skin) + (mg ? tubo(sh, e, h, pano, 0, Math.min(mg, .55), corM) : ''),
      front: tubo(sh, e, h, grossura, .5, 1, A.skin) + (mg > .55 ? tubo(sh, e, h, pano, .5, mg, corM) : '')
        + [1, -1].map((v) => sombra(ante.map((q) => [q[0] + q[3] * v * (q[2] + 1.2), q[1] + q[4] * v * (q[2] + 1.2)]), cima)).join('')
        + mao + (mao ? sombra(roda(hx, hy, rm + 1.2), [...braco, ...(outro || [])]) : ''),
      leg: senta ? '' : cone(hip, k, 10.5, 9.5, perna) + cone(k, [fx, fy - 15], 9.5, 8, perna) + tenis(fx, fy, s) };
  };
  const l = lado(-1, p.lhx, p.lhy, p.lfx, p.lfy), r = lado(1, p.rhx, p.rhy, p.rfx, p.rfy, l.braco);
  // Sentado: coxas para a frente; pernas cruzadas: canelas se cruzam e cada pé sai do outro lado.
  const X = p.x, Y = p.y, pernas = p.senta ? [-1, 1].map((v) => cone([X + v * 31, Y + 62], [X + v * 35, GROUND - 14], 10.5, 8.5, perna) + tenis(X + v * 37, GROUND, v) + cone([X + v * 17, Y + 49], [X + v * 31, Y + 60], 13, 13, R.calca || A.navy)).join('')
    : p.lotus ? [-1, 1].map((v) => cone([X + v * 18, Y + 52], [X + v * 44, Y + 66], 13, 12, R.calca || A.navy)).join('') + [-1, 1].map((v) => tenis(X - v * 24, Y + 90, -v) + cone([X + v * 44, Y + 67], [X - v * 12, Y + 76], 10.5, 8, perna)).join('') : '';
  // Braços cruzados: um antebraço por cima do outro, com a mão de cima apoiada no braço.
  const corB = mg > .55 ? corM : A.skin, ombroB = (v) => cone(at(v * 45, -29), at(v * 59, 8), 17, 15, corB) + (mg && mg <= .55 ? cone(at(v * 45, -29), at(v * 53, -8), 18.5, 17.5, corM) : '');
  const reta = (a, b, k1, k2, v) => { const dx = b[0] - a[0], dy = b[1] - a[1], q = Math.hypot(dx, dy); return `M${n(a[0] - dy / q * k1 * v)} ${n(a[1] + dx / q * k1 * v)}L${n(b[0] - dy / q * k2 * v)} ${n(b[1] + dx / q * k2 * v)}`; };
  const cruzados = () => { const a1 = at(59, 9), a2 = at(-30, 12), b1 = at(-59, 9), b2 = at(26, 0), m = at(38, -4), borda = at(-34, 8);
    return cone(a1, a2, 14.5, 12, corB) + `<path d="${reta(borda, b2, 14, 11.5, 1)}${reta(borda, b2, 14, 11.5, -1)}" ${SOMBRA}/>` + cone(b1, b2, 14.5, 10.5, corB) + `<circle cx="${n(m[0])}" cy="${n(m[1])}" r="12.5" fill="${A.skin}"/><path d="M${roda(m[0], m[1], 13.4).slice(-14).concat(roda(m[0], m[1], 13.4).slice(0, 15)).map((q) => q.map(n).join(' ')).join('L')}" ${SOMBRA}/>`; };
  const wrap = (s) => `<g transform="translate(${n(p.x)} ${n(p.y)}) rotate(${n(p.r)}) scale(${n((1 + p.sq) * 100) / 100} ${n((1 - p.sq) * 100) / 100})">${local(s)}</g>`;
  const peito = `<path d="${TRONCO}" fill="${mg ? A.shirt : A.skin}"/>`;
  const estampa = R.estampa ? `<clipPath id="${id}"><path d="${P.shirt}"/>${mg ? `<path d="${TRONCO}"/>` : ''}</clipPath><g clip-path="url(#${id})">${ESTAMPA[R.estampa]()}</g>` : '';
  const capa = R.capa ? wrap(part(`M330 172C296 260 268 350 ${n(252 - p.st * 2)} 440Q330 466 408 456Q488 466 ${n(564 - p.st * 2)} 440C548 350 522 260 488 172Z`, R.capa)) : '';
  const haltere = p.anilha ? `<g>${[-1, 1].map((s) => `<rect x="${n(p.x + s * 106 - 9)}" y="${n(p.lhy - 25)}" width="18" height="50" rx="7" fill="#24324A"/><rect x="${n(p.x + s * 89 - 11)}" y="${n(p.lhy - 38)}" width="22" height="76" rx="9" fill="#384A6E"/>`).join('')}<path d="M${n(p.x - 90)} ${n(p.lhy)}H${n(p.x + 90)}" stroke="#7F8B99" stroke-width="9"/></g>` : '';
  const maos = p.halter ? pesinho(p.lhx, p.lhy) + pesinho(p.rhx, p.rhy) : p.anilha ? [p.lhx, p.rhx].map((x) => `<circle cx="${n(x)}" cy="${n(p.lhy)}" r="${c.hand}" fill="${A.skin}"/>`).join('') : '';
  return `${p.atras ? haltere : ''}${capa}${l.leg}${r.leg}${p.cross ? ombroB(-1) + ombroB(1) : l.back + r.back}${wrap(peito + part(P.shorts, A.navy) + part(P.shirt, A.shirt) + estampa + (PESCOCO[A.neck] || PESCOCO.nada)())}${p.trofeu ? trofeu(p.x, (p.lhy + p.rhy) / 2) : ''}${pernas}${p.atras ? '' : haltere}${p.cross ? cruzados() : l.front + r.front}${maos}${p.garrafa ? '' : objetos(p)}${wrap(`<g transform="rotate(${n(p.head)} 415 180)">${rosto(p, t)}</g>`)}${p.garrafa ? objetos(p) : ''}`;
}

// ---------- Animações ----------
const base = (c) => ({ x: 130, y: c.root, r: 0, sq: 0, lhx: 130 - c.hips[0], lhy: c.root + c.hips[1], rhx: 130 + c.hips[0], rhy: c.root + c.hips[1],
  lfx: 130 - c.foot, lfy: GROUND, rfx: 130 + c.foot, rfy: GROUND, look: 0, blink: 0, brow: 0, st: 0, mouth: 0, head: 0, bar: 0, eyes: 'open', fx: '' });
const blinkAt = (t, every = 3.1) => { const k = t % every; return k > every - .16 ? Math.sin((k - every + .16) / .16 * PI) : 0; };
const hands = (p, c, side, out, up, e = 1) => { const x = side + 'hx', y = side + 'hy'; p[x] = lerp(p[x], p.x + (side === 'l' ? -1 : 1) * (c.sh[0] + out * c.arm), e); p[y] = lerp(p[y], p.y + c.sh[1] - up * c.arm, e); };

const ANIMS = {
  parado: { fn(t, c) {
    const p = base(c), b = Math.sin(t * 2.4); p.y += b * 1.6; p.sq = -b * .014; p.lhy += b * 1.5; p.rhy += b * 1.5; p.blink = blinkAt(t);
    const k = t % 7; p.look = k > 2 && k < 3.2 ? -3 : k > 3.4 && k < 4.6 ? 3 : 0; p.head = p.look; const w = t % 5; if (w > 3.7 && w < 4.5) p.st = Math.sin((w - 3.7) / .8 * PI * 5) * 5; return p; } },
  barra: { fn(t, c) {
    const p = base(c), u = (t % 2.6) / 2.6, k = u < .34 ? ease(u / .34) : u < .46 ? 1 : u < .84 ? 1 - ease((u - .46) / .38) : 0, g = c.sh[0] + 12;
    p.bar = 1; p.y = lerp(c.hang, c.top, k); p.x = 130 + Math.sin(t * 2.4) * 1.6; p.lhx = 130 - g; p.rhx = 130 + g; p.lhy = p.rhy = c.bar;
    const f = p.y + c.hip[1] + 34, w = c.foot; p.suor = 1; p.lfx = p.x - w - 8 * k; p.rfx = p.x + w + 8 * k; p.lfy = f - 10 * k; p.rfy = f - 6 * k;
    p.eyes = u > .04 && u < .36 ? 'force' : k > .9 ? 'happy' : 'open'; p.mouth = k > .9 ? .4 : 0; p.st = u < .36 ? Math.sin(t * 30) * 2 : 0; p.brow = k * 2; return p; } },
  terra: { fn(t, c) {
    const p = base(c), u = (t % 2.8) / 2.8, k = u < .1 ? 0 : u < .4 ? ease((u - .1) / .3) : u < .6 ? 1 : u < .9 ? 1 - ease((u - .6) / .3) : 0, h = 51;
    p.y += lerp(7, -3, k); p.sq = lerp(.05, -.02, k); p.x += k > .1 && u < .6 ? Math.sin(t * 46) * .9 : 0; p.lhx = p.x - h; p.rhx = p.x + h; p.lhy = p.rhy = lerp(224, 208, k); p.anilha = 1; p.len = .93;
    p.eyes = u > .06 && u < .62 ? 'force' : 'open'; p.head = lerp(4, 0, k); p.st = u > .1 && u < .6 ? Math.sin(t * 34) * 3 : 0; p.suor = 1; p.mouth = u > .62 && u < .85 ? .5 : 0; return p; } },
  serie: { dur: 1.7, fn(t, c) {
    const p = base(c), a = ease(t / .16) - ease((t - .16) / .1), j = t > .2 && t < .72 ? Math.sin((t - .2) / .52 * PI) : 0, l = t > .72 && t < .95 ? Math.sin((t - .72) / .23 * PI) : 0;
    p.y += a * 12 - j * 30 + l * 8; p.sq = a * .09 - j * .05 + l * .07; p.lfy -= j * 24; p.rfy -= j * 24; p.lfx -= j * 6; p.rfx += j * 6;
    const up = ease((t - .1) / .2) * (1 - ease((t - 1.4) / .3)), pump = t > .8 && t < 1.4 ? Math.abs(Math.sin((t - .8) / .3 * PI)) * .22 : 0;
    hands(p, c, 'r', .2, .84 - pump, up); p.lhy += p.y - c.root;
    p.eyes = 'happy'; p.mouth = up; p.brow = up * 3; p.st = Math.sin(t * 22) * 4 * up; p.head = -5 * up; p.fx = 'check'; return p; } },
  pronto: { dur: 3.4, fn(t, c) {
    const p = base(c), e = ease(t / .25) * (1 - ease((t - 3.1) / .3)), b = t * 2.5, hop = Math.abs(Math.sin(b * PI)) * e, sw = Math.sin(b * PI) * e;
    p.y -= hop * 14; p.lfy -= hop * 9; p.rfy -= hop * 9; p.sq = (1 - hop) * .05 * e; p.r = sw * 8; p.x += sw * 7; p.lfy -= Math.max(0, sw) * 10; p.rfy -= Math.max(0, -sw) * 10; p.lfx += sw * 5; p.rfx += sw * 5;
    hands(p, c, 'l', .26, .7 + .16 * sw, e); hands(p, c, 'r', .26, .7 - .16 * sw, e);
    p.eyes = 'happy'; p.mouth = e; p.brow = 3 * e; p.st = -sw * 7; p.head = sw * 7; p.fx = 'confete'; return p; } },
  recorde: { dur: 3.4, fn(t, c) {
    const p = base(c), e = ease(t / .3) * (1 - ease((t - 3.1) / .3)), puls = Math.abs(Math.sin(t * 5)) * e;
    p.x += Math.sin(t * 52) * 1.5 * e; p.y += 5 * e - puls * 6; p.sq = .03 * e - puls * .05;
    hands(p, c, 'l', .42 - puls * .06, .3 + puls * .1, e); hands(p, c, 'r', .42 - puls * .06, .3 + puls * .1, e);
    p.lfx -= 7 * e; p.rfx += 7 * e; p.eyes = 'star'; p.mouth = e * (.6 + .4 * puls); p.st = Math.sin(t * 34) * 5 * e; p.head = Math.sin(t * 9) * 4 * e; p.fx = 'raios'; return p; } },
  sono: { fn(t, c) {
    const p = base(c), b = Math.sin(t * 1.5); p.y += 5 + b * 2.4; p.sq = .03 - b * .02; p.cross = 1; p.r = 1.5 + b; p.head = 6 + b * 2; p.eyes = 'sleep'; p.brow = -1; p.st = b * 2; p.fx = 'zzz'; return p; } },
  agacha: { fn(t, c) {
    const p = base(c), k = vaiVem(t, 2.6); p.y += k * 15; p.sq = k * .03; p.lfx -= 8; p.rfx += 8; p.lhx = p.x - 72; p.rhx = p.x + 72; p.lhy = p.rhy = p.y - 40; p.anilha = p.atras = 1; p.len = .86; p.suor = 1;
    p.eyes = k > .1 ? 'force' : 'open'; p.st = k > .1 ? Math.sin(t * 32) * 2 : 0; return p; } },
  peito: { fn(t, c) {   // crucifixo no cabo
    const p = base(c), k = vaiVem(t, 2.6); hands(p, c, 'l', lerp(.52, -.4, k), lerp(.2, -.3, k)); hands(p, c, 'r', lerp(.52, -.4, k), lerp(.2, -.3, k)); p.cabos = 1; p.suor = 1; p.sq = -k * .02;
    p.eyes = k > .1 && k < .98 ? 'force' : 'open'; p.brow = k * 2; return p; } },
  rosca: { fn(t, c) {
    const p = base(c), a = vaiVem(t, 2.4), b = vaiVem(t + 1.2, 2.4); hands(p, c, 'l', lerp(.16, .3, a), lerp(-.8, -.06, a)); hands(p, c, 'r', lerp(.16, .3, b), lerp(-.8, -.06, b)); p.halter = 1; p.suor = 1;
    p.r = (b - a) * 1.5; p.head = (a - b) * 4; p.look = (b - a) * 3; p.st = (a - b) * 3; p.eyes = 'open'; p.brow = -1; return p; } },
  ombro: { fn(t, c) {
    const p = base(c), k = vaiVem(t, 2.4); p.y -= k * 2; hands(p, c, 'l', lerp(.36, .2, k), lerp(.16, .86, k)); hands(p, c, 'r', lerp(.36, .2, k), lerp(.16, .86, k)); p.halter = 1; p.suor = 1;
    p.eyes = k > .1 && k < .98 ? 'force' : 'open'; p.mouth = k > .98 ? .4 : 0; return p; } },
  pula: { fn(t, c) {   // polichinelo
    const p = base(c), k = (1 - Math.cos(t * 2 * PI / 1.1)) / 2, h = Math.abs(Math.sin(t * 2 * PI / 1.1)), a = lerp(-1.15, 1.25, k); p.y -= h * 9; p.lfy -= h * 9; p.rfy -= h * 9; p.lfx -= k * 14; p.rfx += k * 14;
    hands(p, c, 'l', .92 * Math.cos(a) * .8, .92 * Math.sin(a)); hands(p, c, 'r', .92 * Math.cos(a) * .8, .92 * Math.sin(a)); p.eyes = 'happy'; p.mouth = .5; p.st = Math.sin(t * 11) * 3; p.suor = 1; return p; } },
  trofeu: { fn(t, c) {
    const p = base(c), b = Math.sin(t * 5); p.y += 4 + b * 2; hands(p, c, 'l', -.2, .86 + b * .02); hands(p, c, 'r', -.2, .86 + b * .02); p.trofeu = 1; p.eyes = 'happy'; p.mouth = .8; p.r = Math.sin(t * 2.5) * 2; p.st = b * 3; return p; } },
  acena: { fn(t, c) {
    const p = base(c), b = Math.sin(t * 2.4), w = Math.sin(t * 9); p.y += b * 1.6; p.lhy += b * 1.5; hands(p, c, 'r', .42 + w * .1, .62); p.eyes = 'happy'; p.mouth = .5; p.head = 4; return p; } },
  // Abertura do app: com a bolsa na mão, agacha e pula feliz porque vai treinar.
  abre: { dur: 1.6, fn(t, c) {
    const p = base(c), u = t % 2.2, a = ease((u - .08) / .2) - ease((u - .28) / .1), j = u > .3 && u < .98 ? Math.sin((u - .3) / .68 * PI) : 0, l = u > .98 && u < 1.26 ? Math.sin((u - .98) / .28 * PI) : 0, e = ease((u - .24) / .16) * (1 - ease((u - 1.5) / .3));
    p.y += a * 15 - j * 52 + l * 11; p.sq = a * .1 - j * .05 + l * .08; p.lfy -= j * 47; p.rfy -= j * 47; p.lfx -= j * 11; p.rfx += j * 11;
    p.lhx = p.x - 62 - j * 14; p.lhy = p.y + 26 - j * 26; p.le = [-80, 2 - j * 14]; p.bolsa = 6 + j * 26 - l * 14 + Math.sin(u * 6) * 2 * e; hands(p, c, 'r', .22, .84, e);
    p.eyes = e > .25 ? 'happy' : 'open'; p.mouth = Math.max(.35, e); p.st = -j * 9 + Math.sin(u * 18) * 3 * e; p.head = -4 * e; return p; } },
  corda: { fn(t, c) {
    const p = base(c), w = t * 2 * PI / .8, h = Math.max(0, Math.cos(w)); p.y -= h * 15; p.lfy -= h * 15; p.rfy -= h * 15; p.sq = (1 - h) * .03; hands(p, c, 'l', .46 + Math.sin(w) * .04, -.34 + Math.cos(w) * .04); hands(p, c, 'r', .46 + Math.sin(w) * .04, -.34 + Math.cos(w) * .04);
    p.corda = Math.cos(w) || .01; p.cordaFrente = Math.sin(w) < 0; p.eyes = 'happy'; p.mouth = .4; p.st = Math.sin(w) * 4; p.suor = 1; return p; } },
  esteira: { fn(t, c) {
    const p = base(c), w = t * 2 * PI / .72, s = Math.sin(w); p.y += -9 - Math.abs(s) * 6; p.lfy -= 9 + Math.max(0, s) * 24; p.rfy -= 9 + Math.max(0, -s) * 24; p.lfx += 8; p.rfx -= 8;
    p.lhx = p.x - 42; p.rhx = p.x + 42; p.lhy = p.y - 8 + s * 17; p.rhy = p.y - 8 - s * 17; p.le = [-76, 4 + s * 8]; p.re = [76, 4 - s * 8]; p.r = s * 2; p.head = -s * 2; p.st = s * 5; p.mouth = .3; p.esteira = t; p.suor = 1; p.blink = blinkAt(t); return p; } },
  boxe: { fn(t, c) {
    const p = base(c), u = (t % 1.6) / 1.6, soco = (q) => { const k = (u - q + 1) % 1; return k < .1 ? ease(k / .1) : k < .3 ? 1 - ease((k - .1) / .2) : 0; }, a = soco(.1), b = soco(.6), s = Math.sin(t * 7.8);
    p.x = 104 + (a + b) * 12; p.lfx -= 38; p.rfx -= 22; p.y += Math.abs(s) * 3; p.r = (a + b) * 5; p.luvas = 1; p.len = .95;
    const g = Math.max(a, b); p.rhx = lerp(p.x + 50, 194, g); p.rhy = lerp(p.y - 24, p.y - 34 + b * 22, g); p.re = [lerp(80, 66, g), lerp(12, -26 + b * 14, g)];
    p.lhx = p.x - 14; p.lhy = p.y - 10; p.le = [-64, 16]; p.saco = g * 5 + Math.sin(t * 7.8) * 1.2;
    p.eyes = a + b > .3 ? 'force' : 'open'; p.brow = -2; p.look = 3; p.st = -(a + b) * 6; p.suor = 1; return p; } },
  alonga: { fn(t, c) {
    const p = base(c), s = Math.sin(t * 1.3), k = Math.sign(s) * ease(Math.abs(s)), g = k * 15 * PI / 180; p.r = k * 15; p.x += k * 5; const cx = p.x + Math.sin(g) * 116, cy = p.y - Math.cos(g) * 116;
    p.lhx = cx - 9 * Math.cos(g); p.lhy = cy - 9 * Math.sin(g); p.rhx = cx + 9 * Math.cos(g); p.rhy = cy + 9 * Math.sin(g); p.lfx -= 8; p.rfx += 8; p.eyes = Math.abs(s) > .6 ? 'happy' : 'open'; p.st = -k * 5; p.head = -k * 4; return p; } },
  puxador: { fn(t, c) {
    const p = base(c), k = vaiVem(t, 2.6); hands(p, c, 'l', lerp(.34, .42, k), lerp(.84, .1, k)); hands(p, c, 'r', lerp(.34, .42, k), lerp(.84, .1, k)); p.puxa = 1; p.sq = k * .02; p.suor = 1;
    p.eyes = k > .1 && k < .95 ? 'force' : 'open'; p.brow = k * 2; p.st = k > .1 ? Math.sin(t * 30) * 2 : 0; return p; } },
  kettle: { fn(t, c) {
    const p = base(c), k = (1 - Math.cos(t * 2 * PI / 1.7)) / 2; p.y += (1 - k) * 13; p.sq = (1 - k) * .04; p.lfx -= 12; p.rfx += 12; const y = lerp(p.y + 29, p.y - 34, k); p.lhx = p.x - 9; p.rhx = p.x + 9; p.lhy = p.rhy = y; p.len = .9; p.kettle = 1; p.suor = 1;
    p.eyes = k > .15 && k < .85 ? 'force' : 'open'; p.st = (k - .5) * 8; return p; } },
  agua: { fn(t, c) {
    const p = base(c), u = (t % 4) / 4, k = u < .2 ? ease(u / .2) : u < .6 ? 1 : u < .78 ? 1 - ease((u - .6) / .18) : 0; p.rhx = lerp(p.x + 74, p.x + 32, k); p.rhy = lerp(p.y - 16, p.y - 44, k); p.garrafa = lerp(6, -118, k); p.re = [lerp(88, 84, k), lerp(16, -8, k)]; p.head = -k * 7; p.y += Math.sin(t * 2.4) * 1.2; p.len = .95;
    p.eyes = k > .5 || u > .78 ? 'happy' : 'open'; p.mouth = u > .8 ? .5 : 0; p.st = k > .9 ? Math.sin(t * 16) * 2 : 0; p.suor = 1; return p; } },
  joinha: { dur: 1.7, fn(t, c) {
    const p = base(c), q = t % 2.4, k = pop((q - .08) / .3) * (1 - ease((q - 2.2) / .2)), e = clamp(k); p.rhx = lerp(p.rhx, p.x + 84, e); p.rhy = lerp(p.rhy, p.y - 48, e); p.dedao = .7 + .4 * Math.max(0, k); p.re = [lerp(92, 86, e), lerp(2, 4, e)]; p.y += Math.sin(t * 5) * 1.6; p.r = -3 * e; p.head = 6 * e; p.eyes = 'happy'; p.mouth = .7 * e; p.st = Math.sin(t * 16) * 3 * e; p.fx = 'check'; return p; } },
  palmas: { dur: 1.7, fn(t, c) {
    const p = base(c), k = Math.abs(Math.cos(t * 11)), e = ease(t / .15); p.y -= (1 - k) * 4; p.lhx = lerp(p.lhx, p.x - 12 - k * 22, e); p.rhx = lerp(p.rhx, p.x + 12 + k * 22, e); p.lhy = lerp(p.lhy, p.y + 4, e); p.rhy = lerp(p.rhy, p.y + 2, e); p.len = .88; p.eyes = 'happy'; p.mouth = .8; p.head = Math.sin(t * 5.5) * 5; p.st = (k - .5) * 6; p.palma = 1 - k; p.fx = 'check'; return p; } },
  medita: { fn(t, c) {
    const p = base(c), b = Math.sin(t * 1.6); p.y += 14 + b * 5; p.lotus = 1; p.y -= 6; p.lhx = p.x - 50; p.rhx = p.x + 50; p.lhy = p.rhy = p.y + 50; p.le = [-76, 14]; p.re = [76, 14]; p.eyes = 'sleep'; p.brow = 1; p.st = b * 2; p.head = b; return p; } },
  coracao: { dur: 3.4, fn(t, c) {
    const p = base(c), e = ease(t / .3), b = Math.sin(t * 6); p.y += b * 2 * e; hands(p, c, 'l', -.2, .95, e); hands(p, c, 'r', -.2, .95, e); p.r = Math.sin(t * 3) * 3 * e; p.eyes = 'happy'; p.mouth = .6 * e; p.st = b * 4 * e; p.head = Math.sin(t * 3) * 4 * e; p.fx = 'coracoes'; return p; } },
  selfie: { fn(t, c) {
    const p = base(c), q = t % 3, b = Math.sin(t * 2.4); hands(p, c, 'r', .56, .5); hands(p, c, 'l', .28, .2); p.y += b * 1.4; p.head = 9; p.r = 3; p.celular = 1; p.flash = q > 1.6 && q < 1.95 ? Math.sin((q - 1.6) / .35 * PI) : 0; p.eyes = 'happy'; p.mouth = .6; p.st = b * 2; p.look = 3; return p; } },
  disco: { dur: 3.4, fn(t, c) {
    const p = base(c), e = ease(t / .25), k = (1 + Math.sin(t * 7.5)) / 2, z = ease(k), sw = lerp(-1, 1, z); hands(p, c, 'r', lerp(-.72, .5, z), lerp(-.55, .8, z), e); p.x += sw * 6 * e; p.r = sw * 6 * e; p.y += (1 - Math.abs(sw)) * 5; p.lfx -= 9; p.rfx += 9; p.rfy -= (1 - z) * 9 * e; p.eyes = 'happy'; p.mouth = .7 * e; p.head = -sw * 6; p.st = sw * 6; p.fx = 'confete'; return p; } },
  sofa: { fn(t, c) {
    const p = base(c), b = Math.sin(t * 1.8); p.y += -6 + b; p.sofa = p.senta = 1; p.lhx = p.x - 100; p.rhx = p.x + 100; p.lhy = p.rhy = p.y - 26; p.le = [-74, -16]; p.re = [74, -16]; p.eyes = 'happy'; p.head = Math.sin(t * 1.2) * 4; p.st = b * 2; return p; } }
};

const COLORS = ['#F2B705', '#E5493A', '#3A8FD9', '#fff', '#7BD69C'];
const FX = {
  coracoes: (t) => Array.from({ length: 9 }, (_, i) => { const q = (t * .55 + i * .37) % 1; return t < .3 ? '' : `<path d="${CORACAO}" transform="translate(${n(130 + ((i * 47) % 190 - 92) + Math.sin(q * 6 + i) * 7)} ${n(150 - q * 150)}) scale(${n((.3 + (i % 3) * .14) * 100) / 100})" fill="${['#E03262', '#F2559B', '#FF8A7A'][i % 3]}" opacity="${n(Math.sin(q * PI) * 10) / 10}"/>`; }).join(''),
  check: (t) => { const k = pop((t - .3) / .35), o = 1 - ease((t - 1.35) / .3), r = clamp((t - .35) / .5); return t < .3 ? '' : `<g transform="translate(40 62)" opacity="${n(o * 10) / 10}">${Array.from({ length: 8 }, (_, i) => `<path d="M0 ${n(-24 - r * 9)}v${n(-9 * (1 - r))}" transform="rotate(${i * 45})" stroke="#F2B705" stroke-width="4" stroke-linecap="round"/>`).join('')}<g transform="scale(${n(k * 100) / 100})"><circle r="22" fill="#fff"/><path d="M-9 0l6 7 12 -13" fill="none" stroke="#1F9D55" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g></g>`; },
  confete: (t) => Array.from({ length: 26 }, (_, i) => { const s = (i * 0.618) % 1, q = t - (i % 13) * .1; return q < 0 || q > 2 ? '' : `<rect x="-4" y="-3" width="8" height="6" rx="1.5" fill="${COLORS[i % 5]}" transform="translate(${n(12 + s * 236 + Math.sin(q * 4 + i) * 8)} ${n(-4 + q * 135)}) rotate(${n(q * 300 + i * 50)})"/>`; }).join(''),
  raios: (t) => { const o = ease(t / .3) * (1 - ease((t - 3) / .4)); return `<g transform="translate(130 160) rotate(${n(t * 24)})" opacity="${n(o * 4) / 10}">${Array.from({ length: 12 }, (_, i) => `<path d="M-9 -175L9 -175L0 0Z" transform="rotate(${i * 30})" fill="#F2B705"/>`).join('')}</g>`; },
  zzz: (t) => [0, 1, 2].map((i) => { const q = ((t * .45 + i / 3) % 1); return `<text x="${n(186 + q * 34 + Math.sin(q * 7) * 5)}" y="${n(92 - q * 72)}" font-size="${n(16 + q * 18)}" fill="${NAVY}" opacity="${n(Math.sin(q * PI) * 10) / 10}" font-family="'Baloo 2'" font-weight="800">z</text>`; }).join('')
};

// Desenha um instante. "limpo" tira chão, círculo e efeitos (retratos e itens da loja).
function quadro(p, t, av, { locked = false, limpo = false } = {}) {
  vestir(av, locked);
  if (p.bar && !['nada', 'bone', 'fone'].includes(A.head)) { p.y += 11; p.lfy += 11; p.rfy += 11; }   // chapéu alto não passa da barra
  const c = C, a = p.r * PI / 180, sx = 1 + p.sq, sy = 1 - p.sq, B = c.bar;
  const at = (x, y) => [p.x + x * sx * Math.cos(a) - y * sy * Math.sin(a), p.y + x * sx * Math.sin(a) + y * sy * Math.cos(a)];
  const corpo = boneco(p, t, c, at);
  const brilho = A.brilha ? `<g fill="#F2B705" class="mascot__spark">${[[44, 82, 1.5], [214, 104, 1.1], [206, 222, 1.3]].map(([x, y, k]) => `<path d="M0 -9l2.4 6.6 6.6 2.4 -6.6 2.4 -2.4 6.6 -2.4 -6.6 -6.6 -2.4 6.6 -2.4z" transform="translate(${x} ${y}) scale(${k})"/>`).join('')}</g>` : '';
  if (limpo) return corpo + brilho + (p.fx === 'zzz' ? `<g transform="translate(-34 14)">${FX.zzz(t)}</g>` : '');
  const fx = p.fx ? FX[p.fx](t) : '', atras = p.fx === 'raios';
  const barra = p.bar > .5 ? `<path d="M14 268V${B - 6}M246 268V${B - 6}" stroke="${NAVY}" stroke-width="10" stroke-linecap="round"/><path d="M14 ${B}H246" stroke="${STEEL}" stroke-width="8"/>` : '';
  const cabos = p.cabos ? `<path d="M10 268V24M250 268V24" stroke="${NAVY}" stroke-width="12" stroke-linecap="round"/><path d="M10 40L${n(p.lhx)} ${n(p.lhy)}M250 40L${n(p.rhx)} ${n(p.rhy)}" stroke="${STEEL}" stroke-width="3"/>` : '';
  const sofa = p.sofa ? `<rect x="10" y="126" width="240" height="118" rx="26" fill="#D9583F"/><rect x="24" y="206" width="212" height="46" rx="14" fill="#EE7358"/><rect x="0" y="168" width="38" height="88" rx="17" fill="#C44A33"/><rect x="222" y="168" width="38" height="88" rx="17" fill="#C44A33"/>` : '';
  const volta = p.corda ? `<path d="M${n(p.lhx)} ${n(p.lhy)}C${n(p.lhx - 46)} ${n(lerp(-56, 296, (1 + p.corda) / 2))} ${n(p.rhx + 46)} ${n(lerp(-56, 296, (1 + p.corda) / 2))} ${n(p.rhx)} ${n(p.rhy)}" fill="none" stroke="#DB2B2B" stroke-width="5" stroke-linecap="round"/>` : '';
  const esteira = p.esteira === undefined ? '' : `<path d="M34 256L44 92M226 256L216 92" stroke="${NAVY}" stroke-width="10" stroke-linecap="round"/><path d="M44 118H70M216 118H190" stroke="${STEEL}" stroke-width="8" stroke-linecap="round"/><rect x="28" y="248" width="204" height="17" rx="8" fill="#384A6E"/>${[0, 1, 2, 3, 4].map((i) => `<rect x="${n(42 + (i * 38 + p.esteira * 90) % 172)}" y="254" width="13" height="5" rx="2.5" fill="#8FA1C0"/>`).join('')}`;
  const saco = p.saco === undefined ? '' : `<g transform="translate(-9 0) rotate(${n(-p.saco)} 218 -14)"><path d="M218 -120V44" stroke="${STEEL}" stroke-width="5"/><rect x="194" y="42" width="48" height="142" rx="19" fill="#B5352B"/><path d="M194 82H242M194 142H242" stroke="#F3D9C4" stroke-width="6"/></g>`;
  const suor = p.suor ? [0, 1, 2].map((i) => { const q = (t * .8 + i / 3) % 1, s = i % 2 ? 1 : -1; return `<path d="M0 -7Q6 2 0 5Q-6 2 0 -7Z" fill="#4F9BD0" opacity="${n(Math.sin(q * PI))}" transform="translate(${n(p.x + s * (34 + q * 34))} ${n(p.y - 78 - Math.sin(q * PI) * 16 + q * 14)}) rotate(${s * 50})"/>`; }).join('') : '';
  return `<circle cx="130" cy="150" r="118" fill="#fff" opacity=".35"/>${atras ? fx : ''}<ellipse cx="${n(p.x)}" cy="264" rx="${n(72 - (c.root - p.y) * .25)}" ry="7" fill="${NAVY}" opacity=".2"/>${sofa}${barra}${cabos}${esteira}${saco}${p.cordaFrente ? '' : volta}${corpo}${p.cordaFrente ? volta : ''}${brilho}${suor}${atras ? '' : fx}`;
}

// ---------- O que o app usa ----------
const RETRATO = '54 40 140 140', INTEIRO = '18 34 224 238';
// Topo do Início: uma cena por abertura do app, em ordem, sem repetir até passar por todas.
const CENAS = {
  treina: ['barra', 'boxe', 'rosca', 'corda', 'agacha', 'selfie', 'peito', 'esteira', 'terra', 'pula', 'ombro', 'kettle', 'puxador', 'alonga', 'acena'],
  descansa: ['sofa', 'agua', 'medita', 'selfie', 'alonga', 'acena']
};
const REACOES = { serie: ['serie', 'joinha', 'palmas'], pronto: ['pronto', 'disco', 'coracao'], recorde: ['recorde'] };
const daVez = (lista, k) => lista[k % lista.length];
let vezes = 0;
export const reacao = (nome) => daVez(REACOES[nome] || [nome], vezes++);
export const POSES = Object.keys(ANIMS);
const attr = (av, nome, modo, vez) => `data-anim="${nome}" data-modo="${modo}" data-av="${encodeURIComponent(JSON.stringify(av))}"${vez ? ' data-vez="1"' : ''}`;

// Figura do Treinitto. Pequena vira retrato (cabeça e ombros); grande aparece inteira.
// anim: nome da animação ('' = parada). vez: toca uma vez e depois fica parado respirando.
export function avatarSvg(av = DEFAULT_AVATAR, width = 120, { locked = false, className = 'mascot', anim = '', vez = false, inteiro = width >= 130 } = {}) {
  const nome = ANIMS[anim] ? anim : 'parado', [w, h] = inteiro ? [Math.round(width * .8), Math.round(width * .85)] : [width, width];
  return `<svg class="${className}" width="${w}" height="${h}" viewBox="${inteiro ? INTEIRO : RETRATO}" aria-hidden="true" ${anim ? attr(av, nome, 'limpo', vez) : ''}>${quadro(ANIMS[nome].fn(anim && !vez ? performance.now() / 1000 : 0, C), 0, av, { locked, limpo: true })}</svg>`;
}
let abertura = 0;
export function novaCena() {
  try { abertura = (Number(localStorage.getItem('treinitto:cena')) || 0) + 1; localStorage.setItem('treinitto:cena', abertura); } catch { abertura += 1; }
}
novaCena();
export const cenaDaVez = (descansa) => daVez(CENAS[descansa ? 'descansa' : 'treina'], abertura);
export function sceneSvg(pose, av, cls = '', vivo = false) {
  const nome = ANIMS[pose] ? pose : 'acena', t = vivo ? performance.now() / 1000 : .9;
  return `<svg class="cena ${cls}" viewBox="0 -14 260 286" width="260" height="286" aria-hidden="true" ${vivo ? attr(av, nome, 'cena') : ''}>${quadro(ANIMS[nome].fn(t, C), t, av)}</svg>`;
}
// Reação rápida por cima da tela (não recebe toque); devolve a duração em ms.
export function reactionSvg(nome, av) {
  return `<svg viewBox="0 -14 260 286" width="130" height="143" aria-hidden="true" ${attr(av, nome, 'cena', true)}></svg>`;
}
// Abertura (js/abertura.js) e rosto do ícone (tools/arte.py).
export const aberturaSvg = (av, vivo = true) => `<svg viewBox="0 -40 260 316" width="260" height="316" aria-hidden="true" ${vivo ? attr(av, 'abre', 'cena', '') + ' data-desde="1"' : ''}>${quadro(ANIMS.abre.fn(0, C), 0, av)}</svg>`;
export const rostoSvg = () => quadro({ ...ANIMS.parado.fn(0, C), eyes: 'happy', mouth: .75 }, 0, DEFAULT_AVATAR, { limpo: true });
export const duration = (nome) => (ANIMS[nome]?.dur || 0) * 1000;

// Fundos claros do topo, um por semana; a regata aparece bem em todos.
export const PHASE_COLORS = ['#A9DCF5', '#FFD98A', '#D6C8F5', '#FFC3AE', '#BFE6DA', '#FFCADB'];
export const phaseColor = (w) => PHASE_COLORS[(w - 1) % PHASE_COLORS.length];

// Um relógio só anima tudo que está na tela com data-anim. Para sozinho quando não há nada.
let relogio = 0, antes = 0;
const inicio = new WeakMap();
function passo(agora) {
  const vivos = document.querySelectorAll('svg[data-anim]');
  if (!vivos.length) { relogio = 0; return; }
  relogio = requestAnimationFrame(passo);
  if (agora - antes < 30) return;   // ~30 quadros por segundo bastam e poupam bateria
  antes = agora;
  for (const el of vivos) {
    const r = el.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) continue;
    let nome = el.dataset.anim, t = agora / 1000;
    if (el.dataset.vez || el.dataset.desde) {
      if (!inicio.has(el)) inicio.set(el, agora);
      t = (agora - inicio.get(el)) / 1000;
      if (el.dataset.vez && t > ANIMS[nome].dur) nome = 'parado';
    }
    let av; try { av = JSON.parse(decodeURIComponent(el.dataset.av)); } catch { av = DEFAULT_AVATAR; }
    const p = ANIMS[nome].fn(t, C);
    el.innerHTML = quadro(p, t, av, { limpo: el.dataset.modo === 'limpo' });
  }
}
export function animate() {
  if (relogio || matchMedia('(prefers-reduced-motion: reduce)').matches || !document.querySelector('svg[data-anim]')) return;
  relogio = requestAnimationFrame(passo);
}
