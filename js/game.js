// ==========================================================
// Gamificação: níveis, evoluções do Treinitto e conquistas.
// Tudo é calculado a partir do perfil e do histórico de treinos,
// então não precisa guardar nada a mais (e funciona com dados antigos).
// ==========================================================

import { unitAt, splitAt, orderAt, SPLITS } from './content.js';

// ---------- Níveis ----------
// Um treino Normal dá ~110 XP. Nível 10 ≈ 85 treinos (uns 5 meses a 4x/semana).
export const LEVELS = [
  { xp: 0, title: 'Bambino' },
  { xp: 150, title: 'Ragazzo' },
  { xp: 400, title: 'Studente' },
  { xp: 800, title: 'Forte' },
  { xp: 1400, title: 'Fortissimo' },
  { xp: 2200, title: 'Campione' },
  { xp: 3300, title: 'Gran Campione' },
  { xp: 4800, title: 'Maestro' },
  { xp: 6800, title: 'Gran Maestro' },
  { xp: 9500, title: 'Leggenda' }
];

export function levelInfo(xp) {
  let i = 0;
  while (i < LEVELS.length - 1 && xp >= LEVELS[i + 1].xp) i += 1;
  const cur = LEVELS[i];
  const next = LEVELS[i + 1] || null;
  const pct = next ? Math.round(((xp - cur.xp) / (next.xp - cur.xp)) * 100) : 100;
  return { level: i + 1, title: cur.title, xp, from: cur.xp, to: next?.xp ?? null, nextTitle: next?.title ?? null, pct, stage: stageOf(i + 1) };
}

// ---------- Evoluções do Treinitto (5 fases) ----------
export const STAGES = [
  { level: 1, name: 'Treinitto', desc: 'O haltere que começou ontem.' },
  { level: 3, name: 'Treinitto Tricolore', desc: 'Ganhou a faixa da Itália na testa.' },
  { level: 5, name: 'Treinitto Medaglia', desc: 'Primeira medalha no peito.' },
  { level: 7, name: 'Treinitto d’Oro', desc: 'Anilhas douradas e brilho de campeão.' },
  { level: 9, name: 'Re Treinitto', desc: 'A coroa do rei da academia.' }
];
export const stageOf = (level) => STAGES.reduce((s, st, i) => (level >= st.level ? i + 1 : s), 1);

// ---------- Avatar personalizável ----------
// Cada categoria tem itens grátis, itens comprados com moedas (price) e itens liberados por nível (level).
export const AVATAR_CATS = [
  { id: 'plates', name: 'Anilhas', ico: 'dumbbell' },
  { id: 'face', name: 'Rosto', ico: 'smile' },
  { id: 'eyes', name: 'Olhos', ico: 'eye' },
  { id: 'stache', name: 'Bigode', ico: 'mustache' },
  { id: 'head', name: 'Cabeça', ico: 'cap' },
  { id: 'neck', name: 'Pescoço', ico: 'bow' }
];

export const AVATAR_ITEMS = {
  plates: [
    { id: 'italia', name: 'Itália', colors: ['#1F9D55', '#D63A2A'] },
    { id: 'brasil', name: 'Brasil', price: 40, colors: ['#1F9D55', '#F2C200'] },
    { id: 'oceano', name: 'Oceano', price: 40, colors: ['#1F6FB2', '#3AB0D9'] },
    { id: 'rosa', name: 'Rosa', price: 40, colors: ['#E0569B', '#F39AC4'] },
    { id: 'roxo', name: 'Roxo', price: 60, colors: ['#6B3FB5', '#A57BE0'] },
    { id: 'noite', name: 'Noite', price: 80, colors: ['#3A3530', '#6B635B'] },
    { id: 'neon', name: 'Neon', price: 120, colors: ['#2EE07A', '#FF3DA6'] },
    { id: 'oro', name: 'Ouro', level: 7, colors: ['#F2B705', '#F2B705'], sparkle: true }
  ],
  face: [
    { id: 'creme', name: 'Creme', color: '#FFF4E2' },
    { id: 'areia', name: 'Areia', price: 30, color: '#F3D9B5' },
    { id: 'caramelo', name: 'Caramelo', price: 30, color: '#D9A066' },
    { id: 'cacau', name: 'Cacau', price: 30, color: '#8D5A3B' },
    { id: 'menta', name: 'Menta', price: 60, color: '#CDEFD9' },
    { id: 'lilas', name: 'Lilás', price: 60, color: '#E3D5F5' }
  ],
  eyes: [
    { id: 'normal', name: 'Normal' },
    { id: 'feliz', name: 'Feliz', price: 40 },
    { id: 'piscada', name: 'Piscadinha', price: 50 },
    { id: 'brilho', name: 'Brilhantes', price: 80 },
    { id: 'oculos', name: 'Óculos escuros', price: 120 },
    { id: 'estrela', name: 'Estrelas', price: 150 }
  ],
  stache: [
    { id: 'classico', name: 'Clássico' },
    { id: 'nenhum', name: 'Sem bigode' },
    { id: 'fino', name: 'Fino', price: 30 },
    { id: 'chevron', name: 'Cheio', price: 60 },
    { id: 'imperial', name: 'Imperial', price: 100 }
  ],
  head: [
    { id: 'nada', name: 'Nada' },
    { id: 'faixa', name: 'Faixa tricolor', level: 3 },
    { id: 'bone', name: 'Boné', price: 80 },
    { id: 'fone', name: 'Fone', price: 120 },
    { id: 'chef', name: 'Chef', price: 150 },
    { id: 'coroa', name: 'Coroa', level: 9 }
  ],
  neck: [
    { id: 'nada', name: 'Nada' },
    { id: 'gravata', name: 'Gravata', price: 60 },
    { id: 'apito', name: 'Apito', price: 70 },
    { id: 'medalha', name: 'Medalha', level: 5 },
    { id: 'corrente', name: 'Corrente', price: 200 }
  ]
};

export const DEFAULT_AVATAR = { plates: 'italia', face: 'creme', eyes: 'normal', stache: 'classico', head: 'nada', neck: 'nada' };
export const itemOf = (cat, id) => AVATAR_ITEMS[cat].find((i) => i.id === id) || AVATAR_ITEMS[cat][0];
export const isFree = (item) => !item.price && !item.level;

// Visual de cada fase da evolução (o que é liberado no nível).
export function stagePreset(stage) {
  const a = { ...DEFAULT_AVATAR };
  if (stage >= 2) a.head = 'faixa';
  if (stage >= 3) a.neck = 'medalha';
  if (stage >= 4) a.plates = 'oro';
  if (stage >= 5) a.head = 'coroa';
  return a;
}

const EYES = {
  normal: (k) => `<ellipse cx="101" cy="55" rx="5.5" ry="7.5" fill="${k}"/><ellipse cx="139" cy="55" rx="5.5" ry="7.5" fill="${k}"/>
    <circle cx="103" cy="52" r="2" fill="#fff"/><circle cx="141" cy="52" r="2" fill="#fff"/>`,
  feliz: (k) => `<path d="M94 57 q7 -9 14 0 M132 57 q7 -9 14 0" fill="none" stroke="${k}" stroke-width="4" stroke-linecap="round"/>`,
  piscada: (k) => `<ellipse cx="101" cy="55" rx="5.5" ry="7.5" fill="${k}"/><circle cx="103" cy="52" r="2" fill="#fff"/>
    <path d="M132 56 q7 4 14 0" fill="none" stroke="${k}" stroke-width="4" stroke-linecap="round"/>`,
  brilho: (k) => `<ellipse cx="101" cy="54" rx="8" ry="10" fill="${k}"/><ellipse cx="139" cy="54" rx="8" ry="10" fill="${k}"/>
    <circle cx="104" cy="50" r="3.2" fill="#fff"/><circle cx="142" cy="50" r="3.2" fill="#fff"/><circle cx="98" cy="58" r="1.6" fill="#fff"/><circle cx="136" cy="58" r="1.6" fill="#fff"/>`,
  oculos: (k) => `<path d="M86 46 h68" stroke="${k}" stroke-width="3"/>
    <rect x="86" y="46" width="30" height="16" rx="6" fill="${k}"/><rect x="124" y="46" width="30" height="16" rx="6" fill="${k}"/>
    <path d="M91 50 l8 0" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/><path d="M129 50 l8 0" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/>`,
  estrela: () => `<path d="M101 45 l3 7 7.5 .6 -5.7 4.9 1.8 7.3 -6.6 -4 -6.6 4 1.8 -7.3 -5.7 -4.9 7.5 -.6z" fill="#F2B705" stroke="#1E1B18" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M139 45 l3 7 7.5 .6 -5.7 4.9 1.8 7.3 -6.6 -4 -6.6 4 1.8 -7.3 -5.7 -4.9 7.5 -.6z" fill="#F2B705" stroke="#1E1B18" stroke-width="1.5" stroke-linejoin="round"/>`
};
const STACHE = {
  classico: () => `<path d="M120 68 C112 60 98 60 92 68 C88 73 80 72 80 66 C80 77 94 82 104 76 C110 73 116 72 120 70 C124 72 130 73 136 76 C146 82 160 77 160 66 C160 72 152 73 148 68 C142 60 128 60 120 68 Z" fill="#3B2A20"/>`,
  nenhum: () => '',
  fino: () => `<path d="M120 70 C112 66 102 66 94 70 C100 70 110 71 120 73 C130 71 140 70 146 70 C138 66 128 66 120 70 Z" fill="#3B2A20"/>`,
  chevron: () => `<path d="M96 66 Q120 58 144 66 L148 78 Q120 72 92 78 Z" fill="#3B2A20"/>`,
  imperial: () => `<path d="M120 68 C110 60 96 62 88 70 C82 76 70 74 70 64 C66 72 70 84 86 82 C100 80 112 74 120 72 C128 74 140 80 154 82 C170 84 174 72 170 64 C170 74 158 76 152 70 C144 62 130 60 120 68 Z" fill="#3B2A20"/>
    <circle cx="70" cy="62" r="4" fill="#3B2A20"/><circle cx="170" cy="62" r="4" fill="#3B2A20"/>`
};
const HEAD = {
  nada: () => '',
  faixa: (k, id) => `<g clip-path="url(#${id}f)"><rect x="58" y="29" width="42" height="9" fill="#1F9D55"/><rect x="100" y="29" width="40" height="9" fill="#fff"/><rect x="140" y="29" width="42" height="9" fill="#D63A2A"/></g>
    <path d="M180 34 l10 -6 l-2 10 z M180 36 l12 4 l-10 4 z" fill="#D63A2A" stroke="${k}" stroke-width="2" stroke-linejoin="round"/>`,
  bone: (k) => `<path d="M68 36 C70 14 170 14 172 36 Z" fill="#1F6FB2" stroke="${k}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M150 34 C170 30 192 32 198 38 C186 40 166 40 150 38 Z" fill="#17558A" stroke="${k}" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="120" cy="16" r="3.5" fill="#17558A" stroke="${k}" stroke-width="2"/>`,
  fone: (k) => `<path d="M66 50 C66 4 174 4 174 50" fill="none" stroke="${k}" stroke-width="7" stroke-linecap="round"/>
    <path d="M66 50 C66 4 174 4 174 50" fill="none" stroke="#E8731A" stroke-width="3" stroke-linecap="round"/>
    <rect x="52" y="42" width="16" height="26" rx="7" fill="#E8731A" stroke="${k}" stroke-width="3"/><rect x="172" y="42" width="16" height="26" rx="7" fill="#E8731A" stroke="${k}" stroke-width="3"/>`,
  chef: (k) => `<circle cx="102" cy="14" r="11" fill="#fff" stroke="${k}" stroke-width="2.5"/><circle cx="138" cy="14" r="11" fill="#fff" stroke="${k}" stroke-width="2.5"/>
    <circle cx="120" cy="10" r="12" fill="#fff" stroke="${k}" stroke-width="2.5"/>
    <rect x="94" y="16" width="52" height="14" rx="3" fill="#fff" stroke="${k}" stroke-width="2.5"/>`,
  coroa: (k) => `<path d="M98 24 l-4 -18 l14 10 l12 -14 l12 14 l14 -10 l-4 18 z" fill="#F2B705" stroke="${k}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="120" cy="14" r="3" fill="#D63A2A"/>`
};
const NECK = {
  nada: () => '',
  gravata: (k) => `<path d="M120 102 L104 94 L104 112 Z M120 102 L136 94 L136 112 Z" fill="#D63A2A" stroke="${k}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="120" cy="103" r="4.5" fill="#B42A1A" stroke="${k}" stroke-width="2.5"/>`,
  apito: (k) => `<path d="M100 92 L120 108 L140 92" fill="none" stroke="#D63A2A" stroke-width="3"/><rect x="113" y="104" width="18" height="10" rx="4" fill="#C9C0B5" stroke="${k}" stroke-width="2.5"/><circle cx="117" cy="109" r="2" fill="${k}"/>`,
  medalha: (k) => `<path d="M110 92 l10 14 l10 -14" fill="none" stroke="#1F6FB2" stroke-width="5" stroke-linejoin="round"/>
    <circle cx="120" cy="108" r="10" fill="#C27C3A" stroke="${k}" stroke-width="2.5"/>
    <path d="M120 103 l1.6 3.4 3.7 .4 -2.8 2.5 .8 3.6 -3.3 -1.9 -3.3 1.9 .8 -3.6 -2.8 -2.5 3.7 -.4z" fill="#FFF4E2"/>`,
  corrente: (k) => `<path d="M94 90 Q120 122 146 90" fill="none" stroke="#F2B705" stroke-width="5" stroke-dasharray="5 3"/><path d="M114 106 h12 l-6 10 z" fill="#F2B705" stroke="${k}" stroke-width="2" stroke-linejoin="round"/>`
};

let uid = 0;
// Desenha o Treinitto com um avatar ({ plates, face, eyes, stache, head, neck }).
export function avatarSvg(av = DEFAULT_AVATAR, width = 120, { locked = false, className = 'mascot' } = {}) {
  const id = `tm${uid++}`;
  const a = { ...DEFAULT_AVATAR, ...av };
  const plates = itemOf('plates', a.plates);
  const [left, right] = locked ? ['#CFC6BB', '#CFC6BB'] : plates.colors;
  const face = locked ? '#E8E1D8' : itemOf('face', a.face).color;
  const k = locked ? '#B3A99D' : '#1E1B18';
  const sparkles = plates.sparkle && !locked ? `<g fill="#F2B705" class="mascot__spark">
      <path d="M8 10 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z"/><path d="M226 100 l1.6 4 4 1.6 -4 1.6 -1.6 4 -1.6 -4 -4 -1.6 4 -1.6z"/><path d="M230 8 l1.4 3.4 3.4 1.4 -3.4 1.4 -1.4 3.4 -1.4 -3.4 -3.4 -1.4 3.4 -1.4z"/></g>` : '';
  const brows = ['oculos', 'estrela'].includes(a.eyes) ? '' : `<path d="M92 44 q9 -6 18 0 M130 44 q9 -6 18 0" fill="none" stroke="${k}" stroke-width="3.5" stroke-linecap="round"/>`;
  const features = locked
    ? `<text x="120" y="70" text-anchor="middle" font-size="30" font-weight="800" fill="${k}" font-family="sans-serif">?</text>`
    : `${brows}${(EYES[a.eyes] || EYES.normal)(k)}
      <ellipse cx="84" cy="70" rx="7" ry="4" fill="#F2A28F"/><ellipse cx="156" cy="70" rx="7" ry="4" fill="#F2A28F"/>
      ${(STACHE[a.stache] || STACHE.classico)(k)}
      <path d="M112 83 q8 6 16 0" fill="none" stroke="${k}" stroke-width="3" stroke-linecap="round"/>`;
  return `<svg class="${className}" width="${width}" height="${Math.round(width / 2)}" viewBox="0 0 240 120" aria-hidden="true">
    <defs><clipPath id="${id}f"><rect x="58" y="26" width="124" height="68" rx="34"/></clipPath></defs>
    ${sparkles}
    <rect x="20" y="54" width="200" height="12" rx="6" fill="${locked ? '#B3A99D' : '#4A4540'}"/>
    <rect x="6" y="28" width="18" height="64" rx="8" fill="${left}" stroke="${k}" stroke-width="3"/>
    <rect x="26" y="16" width="24" height="88" rx="10" fill="${left}" stroke="${k}" stroke-width="3"/>
    <rect x="190" y="16" width="24" height="88" rx="10" fill="${right}" stroke="${k}" stroke-width="3"/>
    <rect x="216" y="28" width="18" height="64" rx="8" fill="${right}" stroke="${k}" stroke-width="3"/>
    <rect x="58" y="26" width="124" height="68" rx="34" fill="${face}" stroke="${k}" stroke-width="3"/>
    ${features}
    ${locked ? '' : (HEAD[a.head] || HEAD.nada)(k, id)}
    ${locked ? '' : (NECK[a.neck] || NECK.nada)(k)}
  </svg>`;
}

// Treinitto de uma fase da evolução (usado na trilha de evolução do Perfil).
export const mascotSvg = (stage = 1, width = 120, opts = {}) => avatarSvg(stagePreset(stage), width, opts);

// ---------- Dias da semana ----------
export const WEEKDAYS = [
  { d: 1, short: 'S', name: 'Seg' }, { d: 2, short: 'T', name: 'Ter' }, { d: 3, short: 'Q', name: 'Qua' },
  { d: 4, short: 'Q', name: 'Qui' }, { d: 5, short: 'S', name: 'Sex' }, { d: 6, short: 'S', name: 'Sáb' },
  { d: 0, short: 'D', name: 'Dom' }
];
export const defaultDays = (n = 4) => ({ 2: [1, 4], 3: [1, 3, 5], 4: [1, 2, 4, 5], 5: [1, 2, 3, 4, 5], 6: [1, 2, 3, 4, 5, 6] }[n] || [1, 2, 4, 5]);

const iso = (d) => d.toLocaleDateString('sv-SE');
const addDays = (isoDate, n) => { const d = new Date(`${isoDate}T12:00:00`); d.setDate(d.getDate() + n); return iso(d); };

// Dias de treino marcados que ficaram para trás entre duas datas (sem contar as pontas).
export function missedDays(fromIso, toIso, days) {
  let n = 0;
  for (let d = addDays(fromIso, 1); d < toIso; d = addDays(d, 1)) {
    if (days.includes(new Date(`${d}T12:00:00`).getDay())) n += 1;
  }
  return n;
}

// ---------- Conquistas ----------
const volumeOf = (w, exercises) => (w.results || []).reduce((t, r) => {
  const ex = exercises[r.exerciseId];
  return t + (r.sets || []).reduce((a, x) => a + x.load * (ex?.unit || ex?.assisted ? 0 : x.reps) * (ex?.perSide ? 2 : 1), 0);
}, 0);

const weekKey = (isoDate) => { const d = new Date(`${isoDate}T12:00:00`); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return iso(d); };

// Cada conquista: id, nome, descrição, ícone (emoji simples, funciona em qualquer celular) e progresso [atual, meta].
export function achievements(profile, history, exercises) {
  const list = history || [];
  const n = list.length;
  const best = Math.max(profile.bestStreak || 0, profile.streak || 0);
  const letters = new Set(list.map((w) => w.workout));
  const ups = list.reduce((t, w) => t + (w.results || []).filter((r) => r.up).length, 0);
  const maxVol = list.reduce((m, w) => Math.max(m, volumeOf(w, exercises)), 0);
  const goal = (profile.trainingDays || []).length || profile.daysPerWeek || 4;
  const perWeek = {};
  list.forEach((w) => { const k = weekKey(w.date); (perWeek[k] = perWeek[k] || new Set()).add(w.date); });
  const perfectWeeks = Object.values(perWeek).filter((s) => s.size >= goal).length;
  const done = new Set(profile.completedLessons || []);
  const unitDone = (u) => unitAt(u + 1, splitAt(profile, u + 1), orderAt(profile, u + 1, splitAt(profile, u + 1))).lessons.every((l) => done.has(l.id));
  // Ciclo completo: todos os treinos diferentes da divisão atual.
  const curSplit = (profile.splits?.length ? profile.splits[profile.splits.length - 1].split : 'abcd');
  const cycle = [...new Set(SPLITS[curSplit].seq.map(([, wk]) => wk))];
  const abcd = cycle.filter((k) => letters.has(k)).length;

  const a = (id, name, desc, ico, cur, goalN) => ({ id, name, desc, ico, cur: Math.min(cur, goalN), goal: goalN, done: cur >= goalN });
  return [
    a('primeiro', 'Primeiro passo', 'Conclua seu primeiro treino', 'flag', n, 1),
    a('abcd', 'Ciclo completo', 'Faça todos os treinos da sua divisão', 'repeat', abcd, cycle.length),
    a('seq3', 'Pegando ritmo', '3 treinos na sequência', 'flame2', best, 3),
    a('semana', 'Semana perfeita', 'Treine todos os dias marcados de uma semana', 'calendar', perfectWeeks, 1),
    a('carga', 'Subiu a carga', 'Aumente a carga de um exercício', 'trend', ups, 1),
    a('dez', 'Frequentador', 'Conclua 10 treinos', 'dumbbell', n, 10),
    a('puxado', 'Sem medo do puxado', 'Conclua um treino no nível Puxado', 'target', list.some((w) => w.level === 'puxado') ? 1 : 0, 1),
    a('seq7', 'Imparável', '7 treinos na sequência', 'bolt2', best, 7),
    a('base', 'Base concluída', 'Termine a Semana 1', 'layers', unitDone(0) ? 1 : 0, 1),
    a('tonelada', '5 toneladas', 'Levante 5.000 kg em um treino', 'weight', Math.round(maxVol), 5000),
    a('evolucao', 'Evolução constante', 'Aumente a carga 15 vezes', 'up', ups, 15),
    a('vinte5', 'Rato de academia', 'Conclua 25 treinos', 'medal', n, 25),
    a('semanas4', 'Mês de ferro', '4 semanas perfeitas', 'calendar', perfectWeeks, 4),
    a('desafio', 'Corpo todo', 'Vença o desafio da Semana 3', 'trophy', list.some((w) => w.workout === 'DESAFIO') ? 1 : 0, 1),
    a('cinquenta', 'Leggenda', 'Conclua 50 treinos', 'crown', n, 50)
  ];
}
