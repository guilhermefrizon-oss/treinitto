// ==========================================================
// Cenas: o Treinitto da pessoa (com o visual que ela escolheu) fazendo o treino do dia.
// Tudo em SVG, num quadro de 260 × 200. Uma cena por tipo de treino (o "ico" em content.js).
// ==========================================================
import { avatarSvg } from './game.js';

const K = '#1E1B18', CREAM = '#FFF1D6', STEEL = '#E9DFCF', RED = '#E5493A', BLUE = '#3A8FD9', GOLD = '#F2B010';

// Uma cor por fase do plano; o texto branco tem contraste em todas.
export const PHASE_COLORS = ['#157A41', '#1F5FB8', '#A84A0C', '#6B3FB5', '#0E6F73', '#A82A4A'];
export const phaseColor = (n) => PHASE_COLORS[(n - 1) % PHASE_COLORS.length];

const line = (d, w, c) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const limb = (d) => line(d, 12, K) + line(d, 6.5, CREAM);
const bar = (d, w = 7) => line(d, w + 5, K) + line(d, w, STEEL);
const hand = (x, y) => `<circle cx="${x}" cy="${y}" r="8" fill="#fff" stroke="${K}" stroke-width="3"/>`;
const shoe = (x, y, side = 1) => `<path d="M${x - 8 * side} ${y - 7}h${11 * side}q${9 * side} 1 ${9 * side} 9h${-20 * side}z" fill="${RED}" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>`;
const box = (x, y, w, h, c, r = 5) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${K}" stroke-width="3"/>`;
const guy = (av, x, y, w = 180) => `<g transform="translate(${x} ${y})">${avatarSvg(av, w, { className: 'cena__guy' })}</g>`;
// Barra com anilhas dos dois lados.
const barbell = (y, r = 25) => bar(`M12 ${y}H248`, 4) + box(20, y - r, 11, r * 2, RED) + box(33, y - r * 0.72, 8, r * 1.44, GOLD, 4) + box(229, y - r, 11, r * 2, RED) + box(219, y - r * 0.72, 8, r * 1.44, GOLD, 4);
const dumbbell = (x, y) => bar(`M${x - 13} ${y}H${x + 13}`, 3) + box(x - 21, y - 11, 9, 22, BLUE, 3) + box(x + 12, y - 11, 9, 22, BLUE, 3);
const legs = (top, floor = 184) => limb(`M112 ${top}V${floor - 6}`) + limb(`M148 ${top}V${floor - 6}`) + shoe(110, floor, -1) + shoe(150, floor);

const SCENES = {
  // Barra fixa
  back: (av) => bar('M22 190V18H238V190', 8) + limb('M82 100L84 24') + limb('M178 100L176 24') + limb('M112 122L104 158') + limb('M148 122L156 158')
    + guy(av, 40, 56) + shoe(102, 166, -1) + shoe(158, 166) + hand(84, 20) + hand(176, 20),
  // Agachamento com barra
  leg: (av) => barbell(42) + limb('M82 104L84 46') + limb('M178 104L176 46') + limb('M112 132L88 152L98 178') + limb('M148 132L172 152L162 178')
    + guy(av, 40, 66) + shoe(96, 184, -1) + shoe(164, 184) + hand(84, 42) + hand(176, 42),
  // Levantamento terra
  glute: (av) => legs(98) + guy(av, 40, 28) + limb('M80 84V152') + limb('M180 84V152') + barbell(158, 26) + hand(80, 158) + hand(180, 158),
  // Supino: barra em cima, banco embaixo
  barbell: (av) => box(66, 150, 128, 13, RED, 6) + bar('M88 166V184M172 166V184', 6) + barbell(38) + limb('M82 104L84 42') + limb('M178 104L176 42') + guy(av, 40, 66) + hand(84, 38) + hand(176, 38),
  // Rosca com halteres
  bicep: (av) => legs(110) + guy(av, 40, 42) + limb('M82 96C64 142 30 142 26 108') + limb('M178 96C196 142 230 142 234 108') + dumbbell(28, 100) + dumbbell(232, 100) + hand(28, 100) + hand(232, 100),
  // Desenvolvimento acima da cabeça
  shoulder: (av) => legs(126) + limb('M82 100C60 80 58 60 60 38') + limb('M178 100C200 80 202 60 200 38') + guy(av, 40, 58) + dumbbell(60, 30) + dumbbell(200, 30) + hand(60, 30) + hand(200, 30),
  // Pular corda
  body: (av) => line('M22 128C-6 -30 266 -30 238 128', 7, K) + line('M22 128C-6 -30 266 -30 238 128', 3, GOLD) + limb('M112 112L106 146') + limb('M148 112L154 146') + guy(av, 40, 42)
    + limb('M82 100C70 132 44 142 24 132') + limb('M178 100C190 132 216 142 236 132') + shoe(104, 154, -1) + shoe(156, 154) + hand(22, 130) + hand(238, 130),
  // Troféu
  trophy: (av) => legs(130) + guy(av, 40, 66) + limb('M82 106C48 92 64 52 104 46') + limb('M178 106C212 92 196 52 156 46')
    + line('M104 20C84 18 88 42 110 42M156 20C176 18 172 42 150 42', 9, K) + line('M104 20C84 18 88 42 110 42M156 20C176 18 172 42 150 42', 4, GOLD)
    + `<path d="M102 10H158V26C158 48 142 54 130 54S102 48 102 26Z" fill="${GOLD}" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>` + box(122, 53, 16, 10, GOLD, 2) + hand(104, 48) + hand(156, 48),
  // Descanso no sofá
  rest: (av) => box(14, 74, 232, 88, RED, 24) + limb('M112 140L104 174') + limb('M148 140L156 174') + guy({ ...av, eyes: 'feliz' }, 40, 68) + box(4, 112, 34, 66, '#C2382B', 14) + box(222, 112, 34, 66, '#C2382B', 14) + shoe(102, 184, -1) + shoe(158, 184),
  // De pé, acenando
  hi: (av) => legs(122) + limb('M82 100C62 112 52 126 60 142') + limb('M178 100C202 88 214 64 212 40') + guy(av, 40, 54) + hand(60, 144) + hand(212, 36)
};
SCENES.squat = SCENES.leg;

export function sceneSvg(kind, av, cls = '') {
  return `<svg class="cena ${cls}" viewBox="0 0 260 200" width="260" height="200" aria-hidden="true">
    <circle cx="130" cy="98" r="96" fill="#fff" opacity=".16"/><ellipse cx="130" cy="188" rx="104" ry="8" fill="#000" opacity=".2"/>
    ${(SCENES[kind] || SCENES.hi)(av)}</svg>`;
}
