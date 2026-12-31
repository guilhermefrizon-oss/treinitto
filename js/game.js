// ==========================================================
// Gamificação: níveis e evoluções do Treinitto (conquistas: conquistas.js).
// Tudo é calculado a partir do perfil e do histórico de treinos,
// então não precisa guardar nada a mais (e funciona com dados antigos).
// ==========================================================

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
  { level: 1, name: 'Treinitto', desc: 'O personal que começou ontem.' },
  { level: 3, name: 'Treinitto Tricolore', desc: 'Ganhou a faixa da Itália na testa.' },
  { level: 5, name: 'Treinitto Medaglia', desc: 'Primeira medalha no peito.' },
  { level: 7, name: 'Treinitto d’Oro', desc: 'Roupa dourada e brilho de campeão.' },
  { level: 9, name: 'Re Treinitto', desc: 'A coroa do rei da academia.' }
];
export const stageOf = (level) => STAGES.reduce((s, st, i) => (level >= st.level ? i + 1 : s), 1);

// ---------- Avatar personalizável ----------
// O desenho fica em treinitto.js. Os ids são os que já estão salvos nos perfis: não mudar.
// Cada categoria tem itens grátis, itens comprados com moedas (price) e itens liberados por nível (level).
export const AVATAR_CATS = [
  { id: 'plates', name: 'Roupa', ico: 'shirt' },
  { id: 'face', name: 'Pele', ico: 'smile' },
  { id: 'eyes', name: 'Olhos', ico: 'eye' },
  { id: 'stache', name: 'Bigode', ico: 'mustache' },
  { id: 'head', name: 'Cabeça', ico: 'cap' },
  { id: 'neck', name: 'Pescoço', ico: 'bow' }
];

export const AVATAR_ITEMS = {
  plates: [
    { id: 'italia', name: 'Itália', colors: ['#1D773F', '#E03230'] },
    { id: 'brasil', name: 'Brasil', price: 40, colors: ['#1F9D55', '#F2C200'] },
    { id: 'oceano', name: 'Oceano', price: 40, colors: ['#1F6FB2', '#3AB0D9'] },
    { id: 'rosa', name: 'Rosa', price: 40, colors: ['#E0569B', '#F39AC4'] },
    { id: 'roxo', name: 'Roxo', price: 60, colors: ['#6B3FB5', '#A57BE0'] },
    { id: 'noite', name: 'Noite', price: 80, colors: ['#3A3530', '#8A8178'] },
    { id: 'neon', name: 'Neon', price: 120, colors: ['#2EE07A', '#FF3DA6'] },
    { id: 'oro', name: 'Ouro', level: 7, colors: ['#F2B705', '#F2B705'], sparkle: true }
  ],
  face: [
    { id: 'creme', name: 'Original', color: '#FFB079' },
    { id: 'areia', name: 'Areia', price: 30, color: '#F6CFA6' },
    { id: 'caramelo', name: 'Caramelo', price: 30, color: '#CC8A52' },
    { id: 'cacau', name: 'Cacau', price: 30, color: '#8D5A3B' },
    { id: 'menta', name: 'Menta', price: 60, color: '#A9DDBD' },
    { id: 'lilas', name: 'Lilás', price: 60, color: '#CDB6EC' }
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
    { id: 'nada', name: 'Faixa' },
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
