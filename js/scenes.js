// ==========================================================
// Cenários de fundo da trilha (um por unidade, em rodízio).
// Cada cenário é um conjunto de objetos ilustrados nas laterais
// (o centro fica livre para os círculos). Tudo em SVG: leve e offline.
// Para criar um cenário: acrescente em SCENE_PROPS com as posições (top em %).
// ==========================================================

const K = '#1E1B18';                 // contorno, igual ao do Treinitto
const sv = (w, h, body) => `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${body}</svg>`;

// ---------- Academia ----------
const gym = {
  window: sv(86, 78, `
    <rect x="3" y="3" width="80" height="72" rx="8" fill="#FFF" stroke="${K}" stroke-width="3"/>
    <rect x="9" y="9" width="68" height="60" rx="4" fill="#BFE3F5"/>
    <circle cx="58" cy="28" r="10" fill="#FFD35C"/>
    <path d="M9 56 q14 -12 26 -2 q12 -14 26 -2 q8 -6 16 0 v17 h-68z" fill="#8FD19E"/>
    <path d="M43 9 v60 M9 39 h68" stroke="${K}" stroke-width="3"/>`),
  clock: sv(56, 56, `
    <circle cx="28" cy="28" r="24" fill="#FFF" stroke="${K}" stroke-width="3"/>
    <circle cx="28" cy="28" r="18" fill="none" stroke="#E5DDD2" stroke-width="2" stroke-dasharray="2 7.4"/>
    <path d="M28 28 V14 M28 28 L38 33" stroke="${K}" stroke-width="3" stroke-linecap="round"/>
    <circle cx="28" cy="28" r="3" fill="#D63A2A"/>`),
  rack: sv(84, 104, `
    <path d="M10 8 V100 M74 8 V100" stroke="#6B635B" stroke-width="5" stroke-linecap="round"/>
    <path d="M6 34 H78 M6 66 H78 M6 96 H78" stroke="${K}" stroke-width="3" stroke-linecap="round"/>
    ${[[20, 26, '#D63A2A'], [50, 26, '#1F6FB2'], [20, 58, '#1F9D55'], [50, 58, '#F2B705'], [20, 88, '#4A4540'], [50, 88, '#D63A2A']]
      .map(([x, y, c]) => `<rect x="${x - 6}" y="${y - 8}" width="8" height="14" rx="2" fill="${c}" stroke="${K}" stroke-width="2"/><rect x="${x + 2}" y="${y - 2}" width="12" height="3" fill="${K}"/><rect x="${x + 14}" y="${y - 8}" width="8" height="14" rx="2" fill="${c}" stroke="${K}" stroke-width="2"/>`).join('')}`),
  mirror: sv(70, 120, `
    <rect x="3" y="3" width="64" height="114" rx="14" fill="#DCEFF7" stroke="${K}" stroke-width="3"/>
    <path d="M18 22 l18 -12 M16 40 l30 -22 M44 100 l14 -10" stroke="#FFF" stroke-width="5" stroke-linecap="round" opacity=".9"/>`),
  poster: sv(70, 86, `
    <rect x="3" y="3" width="64" height="80" rx="6" fill="#FFF4E2" stroke="${K}" stroke-width="3"/>
    <rect x="12" y="12" width="15" height="24" fill="#1F9D55"/><rect x="27" y="12" width="16" height="24" fill="#FFF" stroke="#E5DDD2"/><rect x="43" y="12" width="15" height="24" fill="#D63A2A"/>
    <text x="35" y="58" text-anchor="middle" font-family="Baloo 2, Nunito, sans-serif" font-weight="800" font-size="15" fill="${K}">FORZA!</text>
    <path d="M18 70 h34" stroke="#E5DDD2" stroke-width="4" stroke-linecap="round"/>`),
  kettlebells: sv(92, 62, `
    <path d="M20 22 a12 12 0 0 1 24 0" fill="none" stroke="${K}" stroke-width="6"/>
    <circle cx="32" cy="40" r="19" fill="#4A4540" stroke="${K}" stroke-width="3"/>
    <path d="M58 30 a9 9 0 0 1 18 0" fill="none" stroke="${K}" stroke-width="5"/>
    <circle cx="67" cy="45" r="14" fill="#E8731A" stroke="${K}" stroke-width="3"/>
    <path d="M24 34 l6 -4" stroke="#FFF" stroke-width="3" stroke-linecap="round" opacity=".6"/>`),
  bench: sv(96, 60, `
    <rect x="6" y="16" width="84" height="16" rx="8" fill="#D63A2A" stroke="${K}" stroke-width="3"/>
    <path d="M22 32 V54 M74 32 V54 M14 54 H30 M66 54 H82" stroke="${K}" stroke-width="4" stroke-linecap="round"/>`),
  plant: sv(60, 92, `
    <path d="M30 52 C10 40 8 20 14 8 C24 18 30 30 30 52 Z" fill="#1F9D55" stroke="${K}" stroke-width="2.5"/>
    <path d="M30 52 C50 40 54 22 46 10 C36 20 30 32 30 52 Z" fill="#2DB86A" stroke="${K}" stroke-width="2.5"/>
    <path d="M30 52 C22 38 28 22 30 16 C34 26 36 40 30 52 Z" fill="#157A41" stroke="${K}" stroke-width="2.5"/>
    <path d="M14 52 H46 L42 88 H18 Z" fill="#C27C3A" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>`),
  plates: sv(70, 70, `
    <ellipse cx="35" cy="58" rx="30" ry="9" fill="#4A4540" stroke="${K}" stroke-width="3"/>
    <ellipse cx="35" cy="46" rx="26" ry="8" fill="#1F6FB2" stroke="${K}" stroke-width="3"/>
    <ellipse cx="35" cy="35" rx="22" ry="7" fill="#F2B705" stroke="${K}" stroke-width="3"/>
    <rect x="31" y="8" width="8" height="30" rx="3" fill="#6B635B" stroke="${K}" stroke-width="2"/>`),
  bottle: sv(34, 70, `
    <rect x="11" y="4" width="12" height="10" rx="3" fill="#1F6FB2" stroke="${K}" stroke-width="2.5"/>
    <rect x="5" y="14" width="24" height="52" rx="8" fill="#BFE3F5" stroke="${K}" stroke-width="3"/>
    <rect x="5" y="34" width="24" height="14" fill="#1F9D55" opacity=".8"/>`)
};

// Posições: top em % da altura da unidade, lado e escala.
const SCENE_PROPS = {
  academia: [
    { el: gym.window, top: 20, side: 'left' },
    { el: gym.clock, top: 19, side: 'right' },
    { el: gym.rack, top: 38, side: 'left' },
    { el: gym.mirror, top: 37, side: 'right' },
    { el: gym.plates, top: 56, side: 'left' },
    { el: gym.poster, top: 56, side: 'right' },
    { el: gym.kettlebells, top: 72, side: 'left' },
    { el: gym.bottle, top: 73, side: 'right' },
    { el: gym.plant, top: 88, side: 'left' },
    { el: gym.bench, top: 89, side: 'right' }
  ]
  // parque, roma, praia, montanha: próximos cenários (por enquanto só a cor de fundo)
};

export function sceneLayer(scene) {
  const props = SCENE_PROPS[scene] || [];
  return `<div class="scene" aria-hidden="true">
    ${props.map((p) => `<span class="scene__prop scene__prop--${p.side}" style="top:${p.top}%">${p.el}</span>`).join('')}
    ${props.length ? '<span class="scene__fog"></span>' : ''}
  </div>`;
}
