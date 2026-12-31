// ==========================================================
// Treinitto: o personal trainer do app. Boneco em peças (SVG) com o visual que a pessoa escolheu.
// Cada animação só diz onde ficam corpo, mãos, pés e rosto num dado instante; o resto se ajusta.
// Quadro de 260 de largura; o chão fica em y = 262.
// ==========================================================
import { DEFAULT_AVATAR, itemOf } from './game.js';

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
const grossura = (t) => t < .45 ? 17.5 - 1.5 * (t / .45) : 16 - 7 * ease((t - .45) / .5);
const part = (d, c) => `<path d="${d}" fill="${c}"/>`;
const ink = (d, w = 7) => `<path d="${d}" fill="none" stroke="${A.ink}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const local = (s) => `<g transform="scale(${S}) translate(-405 -270)">${s}</g>`;

// ---------- Visual ----------
const mix = (h, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(h.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
let A = null;   // visual em uso no desenho atual
function vestir(av, locked) {
  const a = { ...DEFAULT_AVATAR, ...av }, roupa = itemOf('plates', a.plates);
  const [shirt, cor2] = locked ? ['#CFC6BB', '#BDB3A7'] : roupa.colors, skin = locked ? '#E8E1D8' : itemOf('face', a.face).color;
  A = { ...a, shirt, cor2, skin, shade: mix(skin, .84), ink: locked ? '#A79D91' : INK, navy: locked ? '#A79D91' : NAVY, brilha: !locked && roupa.sparkle };
}
const BIGODE = {
  classico: () => part(P.stache, A.ink),
  nenhum: () => '',
  fino: () => `<g transform="translate(423 150) scale(.86 .42) translate(-423 -150)">${part(P.stache, A.ink)}</g>`,
  chevron: () => part('M423 128C398 112 352 120 334 166C330 180 344 186 360 182C384 176 404 178 423 172C442 178 462 176 486 182C502 186 516 180 512 166C494 120 448 112 423 128Z', A.ink),
  imperial: () => part(P.stache, A.ink) + ink('M311 130C292 104 306 82 324 88C338 94 330 112 320 108M532 126C552 100 538 78 520 84C506 90 514 108 524 104', 9)
};
const CABECA = {
  bone: () => `<path d="M343 92C338 14 488 8 487 88Q415 70 343 92Z" fill="${A.cor2}"/><path d="M462 66Q536 60 556 90Q560 98 548 98Q505 88 466 92Z" fill="${mix(A.cor2, .8)}"/><circle cx="413" cy="31" r="7" fill="${mix(A.cor2, .8)}"/>`,
  fone: () => `<path d="M340 112C326 6 500 2 490 108" fill="none" stroke="#24324A" stroke-width="13" stroke-linecap="round"/><rect x="322" y="82" width="30" height="50" rx="14" fill="#F2B010"/><rect x="478" y="78" width="30" height="50" rx="14" fill="#F2B010"/>`,
  chef: () => `<g transform="translate(0 26)"><circle cx="368" cy="4" r="27" fill="#fff"/><circle cx="456" cy="2" r="27" fill="#fff"/><circle cx="412" cy="-12" r="33" fill="#fff"/><path d="M364 8H460L456 56Q412 44 368 58Z" fill="#F1F3F6"/></g>`,
  coroa: () => `<path d="M362 56L352 0L384 24L410 -14L436 22L468 -2L462 52Q412 38 362 56Z" fill="#F2B705"/><circle cx="410" cy="32" r="7" fill="#E03230"/>`
};
const PESCOCO = {
  nada: () => '',
  gravata: () => `<path d="M411 224L370 202V246ZM411 224L452 202V246Z" fill="#E03230"/><circle cx="411" cy="224" r="10" fill="#A8211F"/>`,
  apito: () => `<path d="M352 188Q372 270 411 278Q450 270 470 188" fill="none" stroke="#F2B010" stroke-width="6"/><rect x="392" y="272" width="42" height="22" rx="10" fill="#C3CAD3"/><circle cx="402" cy="284" r="13" fill="#C3CAD3"/><circle cx="402" cy="284" r="5" fill="#24324A"/>`,
  medalha: () => `<path d="M352 188L411 286L470 188" fill="none" stroke="#1F6FB2" stroke-width="13" stroke-linejoin="round"/><circle cx="411" cy="296" r="24" fill="#F2B705"/><path d="${STAR}" transform="translate(411 293) scale(1.5)" fill="#fff"/>`,
  corrente: () => `<path d="M350 188Q368 268 411 272Q454 268 472 188" fill="none" stroke="#F2B705" stroke-width="11" stroke-dasharray="13 4"/><path d="M397 272H425L411 300Z" fill="#F2B705"/>`
};

function rosto(p, t) {
  const E = [[402, 101], [438, 100]], b = p.brow * 1.6;
  const eyes = E.map(([x, y], i) => {
    const s = i ? 1 : -1, calmo = p.eyes === 'open';
    if (p.eyes === 'happy' || (calmo && A.eyes === 'feliz')) return ink(`M${x - 13} ${y + 5}C${x - 10} ${y - 14} ${x + 10} ${y - 14} ${x + 13} ${y + 5}`, 5.5);
    if (p.eyes === 'sleep') return ink(`M${x - 13} ${y - 3}C${x - 10} ${y + 14} ${x + 10} ${y + 14} ${x + 13} ${y - 3}`, 5.5);
    if (p.eyes === 'force') return ink(`M${x - 11 * -s} ${y - 9}L${x - 9 * s} ${y + 1}L${x + 11 * s} ${y + 8}`, 5.5);
    if (p.eyes === 'star' || (calmo && A.eyes === 'estrela')) return `<path d="${STAR}" transform="translate(${x} ${y - 2}) scale(1.75)" fill="#FFB810"/>`;
    if (calmo && A.eyes === 'piscada' && i) return ink(`M${x - 11} ${y}Q${x} ${y + 9} ${x + 11} ${y}`, 5.5);
    if (calmo && A.eyes === 'brilho' && p.blink < .3) return `<ellipse cx="${x + p.look * 1.2}" cy="${y}" rx="11" ry="14" fill="${A.ink}"/><circle cx="${x + 4}" cy="${y - 5}" r="4.5" fill="#fff"/><circle cx="${x - 4}" cy="${y + 5}" r="2.4" fill="#fff"/>`;
    return `<ellipse cx="${x + p.look * 1.2}" cy="${y}" rx="6" ry="${n(9.5 * Math.max(.12, 1 - p.blink))}" fill="${A.ink}"/>`;
  }).join('');
  const brows = p.eyes === 'happy' || p.eyes === 'sleep' || A.head === 'bone' ? '' : ink(`M383 ${75 - b}L407 ${83 - b}M433 ${82 - b}L452 ${72 - b}`, 11);
  const mouth = p.mouth > .08 ? `<path d="M396 164H450C450 ${n(172 + 44 * p.mouth)} 396 ${n(172 + 44 * p.mouth)} 396 164Z" fill="#B3261E"/><ellipse cx="423" cy="${n(166 + 25 * p.mouth)}" rx="13" ry="${n(8 * p.mouth)}" fill="#F0766B"/>` : '';
  const bolha = p.eyes === 'sleep' && t !== undefined ? `<circle cx="478" cy="146" r="${n(14 + 9 * Math.sin(t * 1.5))}" fill="#93CDF0"/>` : '';
  const temFaixa = A.head !== 'bone', tri = ['#1F9D55', '#fff', '#E03230'];
  const faixa = !temFaixa ? '' : `<g transform="rotate(${n(p.st * 2.4 - p.r)} 344 85)">${part(P.tails, A.head === 'faixa' ? tri[0] : A.cor2)}</g>` + (A.head === 'faixa' ? tri.map((c, i) => `<svg x="${[330, 391, 436][i]}" y="30" width="${[61, 45, 60][i]}" height="80" viewBox="${[330, 391, 436][i]} 30 ${[61, 45, 60][i]} 80">${part(P.band, c)}</svg>`).join('') : part(P.band, A.cor2));
  const boca = A.stache === 'nenhum' && !mouth ? ink(p.eyes === 'sleep' ? 'M411 158Q423 152 435 158' : 'M402 148Q423 170 444 148', 6) : '';
  const oculos = A.eyes === 'oculos' ? `<path d="M352 90L384 88M456 88L482 84" stroke="${A.ink}" stroke-width="6"/><path d="M376 84H418Q421 118 398 118T376 84ZM424 84H464Q465 116 444 118T424 84Z" fill="${A.ink}"/><path d="M414 88H428" stroke="${A.ink}" stroke-width="7"/><path d="M384 92L396 92M432 92L444 92" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>` : '';
  return `${part(P.head, A.skin)}${faixa}${brows}${eyes}${oculos}${boca}${mouth}<g transform="rotate(${n(p.st * .8)} 423 135)">${(BIGODE[A.stache] || BIGODE.classico)()}</g>${CABECA[A.head] ? CABECA[A.head]() : ''}${bolha}`;
}
const tenis = (x, y, s) => `<g transform="translate(${n(x)} ${n(y)}) scale(${-s * S} ${S}) translate(-345 -490)">${part(P.shoe, A.cor2)}<path d="M308 461L322 468M318 453L332 460" stroke="#fff" stroke-width="5" stroke-linecap="round"/>${part(P.sole, '#fff')}</g>`;

const pesinho = (x, y) => `<g transform="translate(${n(x)} ${n(y)})"><path d="M-20 0H20" stroke="${STEEL}" stroke-width="7"/><rect x="-27" y="-12" width="11" height="24" rx="4" fill="#384A6E"/><rect x="16" y="-12" width="11" height="24" rx="4" fill="#384A6E"/><circle r="${C.hand - 1}" fill="${A.skin}"/></g>`;
const trofeu = (x, y) => `<g transform="translate(${n(x)} ${n(y)})"><path d="M-16 -42C-34 -44 -32 -22 -13 -20M16 -42C34 -44 32 -22 13 -20" fill="none" stroke="#D99A00" stroke-width="5"/><path d="M-19 -48H19V-32C19 -12 8 -8 0 -8S-19 -12 -19 -32Z" fill="#FFC52E"/><path d="M-4 -10H4V2H-4Z" fill="#D99A00"/><rect x="-13" y="0" width="26" height="9" rx="3" fill="#24324A"/></g>`;

function boneco(p, t, c, at) {
  const lado = (s, hx, hy, fx, fy) => {
    const sh = at(s * c.sh[0], c.sh[1]), h = [hx, hy], d = p.cross ? -s : s * clamp((sh[1] - hy) / 18, -1, 1), e = mid(sh, h, c.arm * (p.len || 1), d);
    const hip = at(s * c.hip[0], c.hip[1]), k = mid(hip, [fx, fy - 15], c.leg, -s);
    return { back: tubo(sh, e, h, grossura, 0, .55, A.skin), front: tubo(sh, e, h, grossura, .5, 1, A.skin) + (p.cross ? '' : `<circle cx="${n(hx)}" cy="${n(hy)}" r="${c.hand}" fill="${A.skin}"/>`), leg: cone(hip, k, 10.5, 9.5, A.skin) + cone(k, [fx, fy - 15], 9.5, 8, A.skin) + tenis(fx, fy, s),
      curva: p.cross ? `<path d="M${n(e[0])} ${n(e[1] - 14)}Q${n((e[0] + h[0]) / 2)} ${n((e[1] + h[1]) / 2 - 13)} ${n(h[0])} ${n(h[1] - 9)}" fill="none" stroke="${A.shade}" stroke-width="2.4" stroke-linecap="round"/>` : hy < sh[1] ? `<path d="M${n(hx - 6)} ${n(hy + 3)}q6 5 12 0" fill="none" stroke="${A.shade}" stroke-width="2.4" stroke-linecap="round"/>` : '' };
  };
  const l = lado(-1, p.lhx, p.lhy, p.lfx, p.lfy), r = lado(1, p.rhx, p.rhy, p.rfx, p.rfy);
  const wrap = (s) => `<g transform="translate(${n(p.x)} ${n(p.y)}) rotate(${n(p.r)}) scale(${n((1 + p.sq) * 100) / 100} ${n((1 - p.sq) * 100) / 100})">${local(s)}</g>`;
  const peito = `<path d="M302 182Q340 158 408 158T515 182L505 250H312Z" fill="${A.skin}"/>`;
  const haltere = p.anilha ? `<g>${[-1, 1].map((s) => `<rect x="${n(p.x + s * 106 - 9)}" y="${n(p.lhy - 25)}" width="18" height="50" rx="7" fill="#24324A"/><rect x="${n(p.x + s * 89 - 11)}" y="${n(p.lhy - 38)}" width="22" height="76" rx="9" fill="#384A6E"/>`).join('')}<path d="M${n(p.x - 90)} ${n(p.lhy)}H${n(p.x + 90)}" stroke="#7F8B99" stroke-width="9"/></g>` : '';
  const maos = p.halter ? pesinho(p.lhx, p.lhy) + pesinho(p.rhx, p.rhy) : p.anilha ? [p.lhx, p.rhx].map((x) => `<circle cx="${n(x)}" cy="${n(p.lhy)}" r="${c.hand}" fill="${A.skin}"/>`).join('') : '';
  return `${p.atras ? haltere : ''}${l.leg}${r.leg}${l.back}${r.back}${wrap(peito + part(P.shorts, A.navy) + part(P.shirt, A.shirt) + (PESCOCO[A.neck] || PESCOCO.nada)())}${p.trofeu ? trofeu(p.x, (p.lhy + p.rhy) / 2) : ''}${p.atras ? '' : haltere}${l.front}${l.curva}${r.front}${r.curva}${maos}${wrap(`<g transform="rotate(${n(p.head)} 415 180)">${rosto(p, t)}</g>`)}`;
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
    const p = base(c), b = Math.sin(t * 1.5); p.y += 5 + b * 2.4; p.sq = .03 - b * .02; p.cross = 1; p.len = .84; p.r = 1.5 + b; p.head = 6 + b * 2; p.lhx = p.x + 24; p.rhx = p.x - 24; p.lhy = p.y - 9; p.rhy = p.y - 4; p.eyes = 'sleep'; p.brow = -1; p.st = b * 2; p.mouth = clamp(b) * .35; p.fx = 'zzz'; return p; } },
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
  sofa: { fn(t, c) {
    const p = base(c), b = Math.sin(t * 1.8); p.y += 12 + b * 1.2; p.sofa = 1; hands(p, c, 'l', .42, .02); hands(p, c, 'r', .42, .02); p.lfx -= 10; p.rfx += 10 + Math.sin(t * 6) * 2; p.eyes = 'happy'; p.head = Math.sin(t * 1.2) * 4; p.st = b * 2; return p; } }
};

const COLORS = ['#F2B705', '#E5493A', '#3A8FD9', '#fff', '#7BD69C'];
const FX = {
  check: (t) => { const k = pop((t - .3) / .35), o = 1 - ease((t - 1.35) / .3), r = clamp((t - .35) / .5); return t < .3 ? '' : `<g transform="translate(40 62)" opacity="${n(o * 10) / 10}">${Array.from({ length: 8 }, (_, i) => `<path d="M0 ${n(-24 - r * 9)}v${n(-9 * (1 - r))}" transform="rotate(${i * 45})" stroke="#F2B705" stroke-width="4" stroke-linecap="round"/>`).join('')}<g transform="scale(${n(k * 100) / 100})"><circle r="22" fill="#fff"/><path d="M-9 0l6 7 12 -13" fill="none" stroke="#1F9D55" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g></g>`; },
  confete: (t) => Array.from({ length: 26 }, (_, i) => { const s = (i * 0.618) % 1, q = t - (i % 13) * .1; return q < 0 || q > 2 ? '' : `<rect x="-4" y="-3" width="8" height="6" rx="1.5" fill="${COLORS[i % 5]}" transform="translate(${n(12 + s * 236 + Math.sin(q * 4 + i) * 8)} ${n(-4 + q * 135)}) rotate(${n(q * 300 + i * 50)})"/>`; }).join(''),
  raios: (t) => { const o = ease(t / .3) * (1 - ease((t - 3) / .4)); return `<g transform="translate(130 160) rotate(${n(t * 24)})" opacity="${n(o * 4) / 10}">${Array.from({ length: 12 }, (_, i) => `<path d="M-9 -175L9 -175L0 0Z" transform="rotate(${i * 30})" fill="#F2B705"/>`).join('')}</g>`; },
  zzz: (t) => [0, 1, 2].map((i) => { const q = ((t * .45 + i / 3) % 1); return `<text x="${n(186 + q * 34 + Math.sin(q * 7) * 5)}" y="${n(92 - q * 72)}" font-size="${n(16 + q * 18)}" fill="${NAVY}" opacity="${n(Math.sin(q * PI) * 10) / 10}" font-family="'Baloo 2'" font-weight="800">z</text>`; }).join('')
};

// Desenha um instante. "limpo" tira chão, círculo e efeitos (retratos e itens da loja).
function quadro(p, t, av, { locked = false, limpo = false } = {}) {
  vestir(av, locked);
  const c = C, a = p.r * PI / 180, sx = 1 + p.sq, sy = 1 - p.sq, B = c.bar;
  const at = (x, y) => [p.x + x * sx * Math.cos(a) - y * sy * Math.sin(a), p.y + x * sx * Math.sin(a) + y * sy * Math.cos(a)];
  const corpo = boneco(p, t, c, at);
  const brilho = A.brilha ? `<g fill="#F2B705" class="mascot__spark">${[[44, 82, 1.5], [214, 104, 1.1], [206, 222, 1.3]].map(([x, y, k]) => `<path d="M0 -9l2.4 6.6 6.6 2.4 -6.6 2.4 -2.4 6.6 -2.4 -6.6 -6.6 -2.4 6.6 -2.4z" transform="translate(${x} ${y}) scale(${k})"/>`).join('')}</g>` : '';
  if (limpo) return corpo + brilho + (p.fx === 'zzz' ? `<g transform="translate(-34 14)">${FX.zzz(t)}</g>` : '');
  const fx = p.fx ? FX[p.fx](t) : '', atras = p.fx === 'raios';
  const barra = p.bar > .5 ? `<path d="M14 268V${B - 6}M246 268V${B - 6}" stroke="${NAVY}" stroke-width="10" stroke-linecap="round"/><path d="M14 ${B}H246" stroke="${STEEL}" stroke-width="8"/>` : '';
  const cabos = p.cabos ? `<path d="M10 268V24M250 268V24" stroke="${NAVY}" stroke-width="12" stroke-linecap="round"/><path d="M10 40L${n(p.lhx)} ${n(p.lhy)}M250 40L${n(p.rhx)} ${n(p.rhy)}" stroke="${STEEL}" stroke-width="3"/>` : '';
  const sofa = p.sofa ? `<rect x="10" y="126" width="240" height="118" rx="26" fill="#D9583F"/><rect x="24" y="206" width="212" height="46" rx="14" fill="#EE7358"/><rect x="0" y="168" width="38" height="88" rx="17" fill="#C44A33"/><rect x="222" y="168" width="38" height="88" rx="17" fill="#C44A33"/>` : '';
  const suor = p.suor ? [0, 1, 2].map((i) => { const q = (t * .8 + i / 3) % 1, s = i % 2 ? 1 : -1; return `<path d="M0 -7Q6 2 0 5Q-6 2 0 -7Z" fill="#4F9BD0" opacity="${n(Math.sin(q * PI))}" transform="translate(${n(p.x + s * (34 + q * 34))} ${n(p.y - 78 - Math.sin(q * PI) * 16 + q * 14)}) rotate(${s * 50})"/>`; }).join('') : '';
  return `<circle cx="130" cy="150" r="118" fill="#fff" opacity=".35"/>${atras ? fx : ''}<ellipse cx="${n(p.x)}" cy="264" rx="${n(72 - (c.root - p.y) * .25)}" ry="7" fill="${NAVY}" opacity=".2"/>${sofa}${barra}${cabos}${corpo}${brilho}${suor}${atras ? '' : fx}`;
}

// ---------- O que o app usa ----------
const RETRATO = '54 40 140 140', INTEIRO = '18 34 224 238';
const CENAS = { back: 'barra', leg: 'agacha', squat: 'agacha', glute: 'terra', barbell: 'peito', bicep: 'rosca', shoulder: 'ombro', body: 'pula', trophy: 'trofeu', rest: 'sofa', hi: 'acena' };
const attr = (av, nome, modo, vez) => `data-anim="${nome}" data-modo="${modo}" data-av="${encodeURIComponent(JSON.stringify(av))}"${vez ? ' data-vez="1"' : ''}`;

// Figura do Treinitto. Pequena vira retrato (cabeça e ombros); grande aparece inteira.
// anim: nome da animação ('' = parada). vez: toca uma vez e depois fica parado respirando.
export function avatarSvg(av = DEFAULT_AVATAR, width = 120, { locked = false, className = 'mascot', anim = '', vez = false, inteiro = width >= 130 } = {}) {
  const nome = ANIMS[anim] ? anim : 'parado', [w, h] = inteiro ? [Math.round(width * .8), Math.round(width * .85)] : [width, width];
  return `<svg class="${className}" width="${w}" height="${h}" viewBox="${inteiro ? INTEIRO : RETRATO}" aria-hidden="true" ${anim ? attr(av, nome, 'limpo', vez) : ''}>${quadro(ANIMS[nome].fn(anim && !vez ? performance.now() / 1000 : 0, C), 0, av, { locked, limpo: true })}</svg>`;
}
// Cena do topo do Início: ele fazendo o treino (o "ico" em content.js).
export function sceneSvg(ico, av, cls = '', vivo = false) {
  const nome = CENAS[ico] || 'acena', t = vivo ? performance.now() / 1000 : .9;
  return `<svg class="cena ${cls}" viewBox="0 -14 260 286" width="260" height="286" aria-hidden="true" ${vivo ? attr(av, nome, 'cena') : ''}>${quadro(ANIMS[nome].fn(t, C), t, av)}</svg>`;
}
// Reação rápida por cima da tela (não recebe toque); devolve a duração em ms.
export function reactionSvg(nome, av) {
  return `<svg viewBox="0 -14 260 286" width="130" height="143" aria-hidden="true" ${attr(av, nome, 'cena', true)}></svg>`;
}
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
    if (el.dataset.vez) {
      if (!inicio.has(el)) inicio.set(el, agora);
      t = (agora - inicio.get(el)) / 1000;
      if (t > ANIMS[nome].dur) nome = 'parado';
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
