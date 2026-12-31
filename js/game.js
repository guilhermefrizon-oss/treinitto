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
  { id: 'hair', name: 'Cor', ico: 'palette' },
  { id: 'band', name: 'Faixa', ico: 'flag' },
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
    { id: 'vermelha', name: 'Vermelha', price: 40, colors: ['#D3242C', '#F2F0EA'] },
    { id: 'laranja', name: 'Laranja', price: 40, colors: ['#F07A1F', '#24408E'] },
    { id: 'turquesa', name: 'Turquesa', price: 40, colors: ['#17A79B', '#FFB52E'] },
    { id: 'vinho', name: 'Vinho', price: 40, colors: ['#8A1F3D', '#F0B7A0'] },
    { id: 'branca', name: 'Branca', price: 40, colors: ['#EFEBE2', '#D3242C'] },
    { id: 'marujo', name: 'Listrada', price: 80, colors: ['#F2F0EA', '#24408E'], estampa: 'listras' },
    { id: 'camuflada', name: 'Camuflada', price: 80, colors: ['#75854E', '#3E4B2A'], estampa: 'camuflada', short: '#3E4B2A' },
    { id: 'treino', name: 'Camiseta', price: 60, colors: ['#3A8FD9', '#24324A'], manga: .4 },
    { id: 'camisa10', name: 'Camisa 10', price: 100, colors: ['#FFD21F', '#1B7A43'], manga: .4, estampa: 'camisa10', short: '#24408E' },
    { id: 'xadrez', name: 'Xadrez', price: 100, colors: ['#D3242C', '#3A1518'], manga: .4, estampa: 'xadrez' },
    { id: 'havaiana', name: 'Havaiana', price: 120, colors: ['#1C9AC4', '#FFD21F'], manga: .4, estampa: 'havaiana', short: '#F3E7CF' },
    { id: 'moletom', name: 'Moletom', price: 120, colors: ['#8C97A6', '#D3242C'], manga: .9, estampa: 'moletom', calca: '#4B5563' },
    { id: 'kimono', name: 'Quimono', price: 150, colors: ['#F2F0EA', '#1F1F24'], manga: .72, estampa: 'kimono', calca: '#E8E5DB' },
    { id: 'natal', name: 'Natal', price: 150, colors: ['#C8202A', '#1F9D55'], manga: .9, estampa: 'natal' },
    { id: 'esqueleto', name: 'Esqueleto', price: 150, colors: ['#24242B', '#F2F0EA'], manga: .9, estampa: 'esqueleto', calca: '#24242B' },
    { id: 'heroi', name: 'Super-herói', price: 250, colors: ['#1F5FB8', '#D3242C'], manga: .9, estampa: 'heroi', capa: '#D3242C', calca: '#1F5FB8', short: '#D3242C' },
    { id: 'gladiador', name: 'Gladiador', price: 250, colors: ['#A2652F', '#E9AE1F'], estampa: 'gladiador', capa: '#B01D25', short: '#7A4A22' },
    { id: 'smoking', name: 'Smoking', price: 300, colors: ['#24242B', '#D3242C'], manga: .9, estampa: 'smoking', calca: '#24242B' },
    { id: 'oro', name: 'Ouro', level: 7, colors: ['#F2B705', '#F2B705'], sparkle: true }
  ],
  face: [
    { id: 'creme', name: 'Original', color: '#FFB079' },
    { id: 'areia', name: 'Areia', price: 30, color: '#F6CFA6' },
    { id: 'caramelo', name: 'Caramelo', price: 30, color: '#CC8A52' },
    { id: 'cacau', name: 'Cacau', price: 30, color: '#8D5A3B' },
    { id: 'clara', name: 'Clara', price: 30, color: '#FFD9C2' },
    { id: 'ebano', name: 'Ébano', price: 30, color: '#6B4230' },
    { id: 'menta', name: 'Menta', price: 60, color: '#A9DDBD' },
    { id: 'lilas', name: 'Lilás', price: 60, color: '#CDB6EC' },
    { id: 'azul', name: 'Azul', price: 60, color: '#9CC9F0' }
  ],
  eyes: [
    { id: 'normal', name: 'Normal' },
    { id: 'feliz', name: 'Feliz', price: 40 },
    { id: 'piscada', name: 'Piscadinha', price: 50 },
    { id: 'brilho', name: 'Brilhantes', price: 80 },
    { id: 'grau', name: 'Óculos', price: 60 },
    { id: 'tapa', name: 'Tapa-olho', price: 90 },
    { id: 'coracao', name: 'Apaixonado', price: 120 },
    { id: 'oculos', name: 'Óculos escuros', price: 120 },
    { id: 'estrela', name: 'Estrelas', price: 150 }
  ],
  stache: [
    { id: 'classico', name: 'Clássico' },
    { id: 'nenhum', name: 'Sem bigode' },
    { id: 'fino', name: 'Fino', price: 30 },
    { id: 'chevron', name: 'Cheio', price: 60 },
    { id: 'cavanhaque', name: 'Cavanhaque', price: 60 },
    { id: 'ferradura', name: 'Ferradura', price: 80 },
    { id: 'morsa', name: 'Morsa', price: 80 },
    { id: 'barba', name: 'Barba', price: 100 },
    { id: 'imperial', name: 'Imperial', price: 100 },
    { id: 'dali', name: 'Artista', price: 120 },
    { id: 'viking', name: 'Barba viking', price: 150 }
  ],
  // cor do bigode, da barba, das sobrancelhas e do cabelo
  hair: [
    { id: 'preto', name: 'Preto', color: '#1A1A1A' },
    { id: 'castanho', name: 'Castanho', price: 30, color: '#6B3F22' },
    { id: 'ruivo', name: 'Ruivo', price: 30, color: '#C4511C' },
    { id: 'loiro', name: 'Loiro', price: 30, color: '#D9A02B' },
    { id: 'grisalho', name: 'Grisalho', price: 30, color: '#8E949C' },
    { id: 'branco', name: 'Branco', price: 40, color: '#F4F1EA' },
    { id: 'azul', name: 'Azul', price: 60, color: '#1F6FD1' },
    { id: 'rosa', name: 'Rosa', price: 60, color: '#E0459B' },
    { id: 'verde', name: 'Verde', price: 60, color: '#1F9D55' }
  ],
  band: [
    { id: 'combina', name: 'Cor da roupa', grupo: 'Cores' },
    { id: 'vermelha', name: 'Vermelha', price: 20, colors: ['#DB2B2B'] },
    { id: 'azul', name: 'Azul', price: 20, colors: ['#1F6FD1'] },
    { id: 'preta', name: 'Preta', price: 20, colors: ['#1F1F24'] },
    { id: 'branca', name: 'Branca', price: 20, colors: ['#F7F5EF'] },
    { id: 'amarela', name: 'Amarela', price: 20, colors: ['#FFC61E'] },
    { id: 'laranja', name: 'Laranja', price: 20, colors: ['#F07A1F'] },
    { id: 'verde', name: 'Verde', price: 20, colors: ['#1F9D55'] },
    { id: 'roxa', name: 'Roxa', price: 20, colors: ['#7A3FC4'] },
    { id: 'rosa', name: 'Rosa', price: 20, colors: ['#F2559B'] },
    { id: 'retro', name: 'Retrô', price: 30, colors: ['#F7F5EF', '#F7F5EF'], fio: '#DB2B2B' },
    { id: 'neon', name: 'Neon', price: 30, colors: ['#C8F000', '#FF3DA6'], fio: '#FF3DA6' },
    { id: 'italia', name: 'Itália', level: 3, colors: ['#1F9D55', '#E03230'], flag: 'italia', grupo: 'Países' },
    { id: 'brasil', name: 'Brasil', price: 30, colors: ['#1F9D55', '#FFD21F'], flag: 'brasil' },
    { id: 'argentina', name: 'Argentina', price: 30, colors: ['#74B9E8', '#fff'], flag: 'argentina' },
    { id: 'uruguai', name: 'Uruguai', price: 30, colors: ['#3F7FCB', '#fff'], flag: 'uruguai' },
    { id: 'colombia', name: 'Colômbia', price: 30, colors: ['#FFD21F', '#24408E'], flag: 'colombia' },
    { id: 'mexico', name: 'México', price: 30, colors: ['#157A41', '#D3242C'], flag: 'mexico' },
    { id: 'eua', name: 'EUA', price: 30, colors: ['#C8202A', '#24408E'], flag: 'eua' },
    { id: 'canada', name: 'Canadá', price: 30, colors: ['#DB2B2B', '#fff'], flag: 'canada' },
    { id: 'jamaica', name: 'Jamaica', price: 30, colors: ['#1F9D55', '#FFD21F'], flag: 'jamaica' },
    { id: 'portugal', name: 'Portugal', price: 30, colors: ['#1B7A43', '#DB2B2B'], flag: 'portugal' },
    { id: 'espanha', name: 'Espanha', price: 30, colors: ['#C8202A', '#FFC61E'], flag: 'espanha' },
    { id: 'franca', name: 'França', price: 30, colors: ['#2346A0', '#E03230'], flag: 'franca' },
    { id: 'alemanha', name: 'Alemanha', price: 30, colors: ['#1A1A1A', '#FFC61E'], flag: 'alemanha' },
    { id: 'inglaterra', name: 'Inglaterra', price: 30, colors: ['#fff', '#D3242C'], flag: 'inglaterra' },
    { id: 'irlanda', name: 'Irlanda', price: 30, colors: ['#1F9D55', '#F58A2C'], flag: 'irlanda' },
    { id: 'holanda', name: 'Holanda', price: 30, colors: ['#C8202A', '#2A4FA2'], flag: 'holanda' },
    { id: 'suecia', name: 'Suécia', price: 30, colors: ['#1F6FB2', '#FFD21F'], flag: 'suecia' },
    { id: 'japao', name: 'Japão', price: 30, colors: ['#fff', '#D3242C'], flag: 'japao' }
  ],
  head: [
    { id: 'nada', name: 'Careca' },
    { id: 'topete', name: 'Topete', price: 60 },
    { id: 'coque', name: 'Coque', price: 60 },
    { id: 'gorro', name: 'Gorro', price: 60 },
    { id: 'moicano', name: 'Moicano', price: 80 },
    { id: 'bone', name: 'Boné', price: 80 },
    { id: 'fone', name: 'Fone', price: 120 },
    { id: 'chef', name: 'Chef', price: 150 },
    { id: 'black', name: 'Black power', price: 100 },
    { id: 'festa', name: 'Festa', price: 100 },
    { id: 'natal', name: 'Noel', price: 120 },
    { id: 'cowboy', name: 'Caubói', price: 150 },
    { id: 'pirata', name: 'Pirata', price: 150 },
    { id: 'viking', name: 'Viking', price: 200 },
    { id: 'gladiador', name: 'Gladiador', price: 200 },
    { id: 'coroa', name: 'Coroa', level: 9 }
  ],
  neck: [
    { id: 'nada', name: 'Nada' },
    { id: 'toalha', name: 'Toalha', price: 40 },
    { id: 'gravata', name: 'Gravata', price: 60 },
    { id: 'cachecol', name: 'Cachecol', price: 70 },
    { id: 'flores', name: 'Colar de flores', price: 90 },
    { id: 'apito', name: 'Apito', price: 70 },
    { id: 'medalha', name: 'Medalha', level: 5 },
    { id: 'corrente', name: 'Corrente', price: 200 }
  ]
};

export const DEFAULT_AVATAR = { plates: 'italia', face: 'creme', eyes: 'normal', stache: 'classico', hair: 'preto', band: 'combina', head: 'nada', neck: 'nada' };
export const itemOf = (cat, id) => AVATAR_ITEMS[cat].find((i) => i.id === id) || AVATAR_ITEMS[cat][0];
// A faixa tricolor já foi um item de Cabeça: quem a usava continua com ela, agora em Faixa.
export const arruma = (a) => a.head === 'faixa' ? { ...a, head: 'nada', band: !a.band || a.band === 'combina' ? 'italia' : a.band } : a;
export const isFree = (item) => !item.price && !item.level;

// Visual de cada fase da evolução (o que é liberado no nível).
export function stagePreset(stage) {
  const a = { ...DEFAULT_AVATAR };
  if (stage >= 2) a.band = 'italia';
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
