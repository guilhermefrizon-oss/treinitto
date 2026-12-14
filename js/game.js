// ==========================================================
// Gamificação: níveis, evoluções do Treinitto e conquistas.
// Tudo é calculado a partir do perfil e do histórico de treinos,
// então não precisa guardar nada a mais (e funciona com dados antigos).
// ==========================================================

import { units } from './content.js';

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

// Treinitto desenhado em SVG, com os acessórios de cada fase.
let uid = 0;
export function mascotSvg(stage = 1, width = 120, { locked = false, className = 'mascot' } = {}) {
  const id = `tm${uid++}`;
  const gold = stage >= 4;
  const left = locked ? '#CFC6BB' : gold ? '#F2B705' : '#1F9D55';
  const right = locked ? '#CFC6BB' : gold ? '#F2B705' : '#D63A2A';
  const face = locked ? '#E8E1D8' : '#FFF4E2';
  const ink = locked ? '#B3A99D' : '#1E1B18';
  const headband = stage >= 2 ? `
    <g clip-path="url(#${id}f)">
      <rect x="58" y="29" width="42" height="9" fill="${locked ? '#C9C0B5' : '#1F9D55'}"/>
      <rect x="100" y="29" width="40" height="9" fill="${locked ? '#DDD5CB' : '#FFFFFF'}"/>
      <rect x="140" y="29" width="42" height="9" fill="${locked ? '#C9C0B5' : '#D63A2A'}"/>
    </g>
    <path d="M180 34 l10 -6 l-2 10 z M180 36 l12 4 l-10 4 z" fill="${locked ? '#C9C0B5' : '#D63A2A'}" stroke="${ink}" stroke-width="2" stroke-linejoin="round"/>` : '';
  const medal = stage >= 3 ? `
    <path d="M110 92 l10 14 l10 -14" fill="none" stroke="${locked ? '#C9C0B5' : '#1F6FB2'}" stroke-width="5" stroke-linejoin="round"/>
    <circle cx="120" cy="108" r="10" fill="${locked ? '#D9D0C5' : gold ? '#F2B705' : '#C27C3A'}" stroke="${ink}" stroke-width="2.5"/>
    <path d="M120 103 l1.6 3.4 3.7 .4 -2.8 2.5 .8 3.6 -3.3 -1.9 -3.3 1.9 .8 -3.6 -2.8 -2.5 3.7 -.4z" fill="${locked ? '#C9C0B5' : '#FFF4E2'}"/>` : '';
  const sparkles = stage >= 4 && !locked ? `
    <g fill="#F2B705" class="mascot__spark">
      <path d="M8 10 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z"/>
      <path d="M226 100 l1.6 4 4 1.6 -4 1.6 -1.6 4 -1.6 -4 -4 -1.6 4 -1.6z"/>
      <path d="M230 8 l1.4 3.4 3.4 1.4 -3.4 1.4 -1.4 3.4 -1.4 -3.4 -3.4 -1.4 3.4 -1.4z"/>
    </g>` : '';
  const crown = stage >= 5 ? `
    <path d="M98 24 l-4 -18 l14 10 l12 -14 l12 14 l14 -10 l-4 18 z" fill="${locked ? '#D9D0C5' : '#F2B705'}" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/>
    <circle cx="120" cy="14" r="3" fill="${locked ? '#C9C0B5' : '#D63A2A'}"/>` : '';
  const h = Math.round(width / 2);
  return `<svg class="${className}" width="${width}" height="${h}" viewBox="0 0 240 120" aria-hidden="true">
    <defs><clipPath id="${id}f"><rect x="58" y="26" width="124" height="68" rx="34"/></clipPath></defs>
    ${sparkles}
    <rect x="20" y="54" width="200" height="12" rx="6" fill="${locked ? '#B3A99D' : '#4A4540'}"/>
    <rect x="6" y="28" width="18" height="64" rx="8" fill="${left}" stroke="${ink}" stroke-width="3"/>
    <rect x="26" y="16" width="24" height="88" rx="10" fill="${left}" stroke="${ink}" stroke-width="3"/>
    <rect x="190" y="16" width="24" height="88" rx="10" fill="${right}" stroke="${ink}" stroke-width="3"/>
    <rect x="216" y="28" width="18" height="64" rx="8" fill="${right}" stroke="${ink}" stroke-width="3"/>
    <rect x="58" y="26" width="124" height="68" rx="34" fill="${face}" stroke="${ink}" stroke-width="3"/>
    ${headband}
    ${locked ? `<text x="120" y="70" text-anchor="middle" font-size="30" font-weight="800" fill="${ink}" font-family="sans-serif">?</text>` : `
    <path d="M92 44 q9 -6 18 0 M130 44 q9 -6 18 0" fill="none" stroke="${ink}" stroke-width="3.5" stroke-linecap="round"/>
    <ellipse cx="101" cy="55" rx="5.5" ry="7.5" fill="${ink}"/>
    <ellipse cx="139" cy="55" rx="5.5" ry="7.5" fill="${ink}"/>
    <circle cx="103" cy="52" r="2" fill="#FFFFFF"/>
    <circle cx="141" cy="52" r="2" fill="#FFFFFF"/>
    <ellipse cx="84" cy="70" rx="7" ry="4" fill="#F2A28F"/>
    <ellipse cx="156" cy="70" rx="7" ry="4" fill="#F2A28F"/>
    <path d="M120 68 C112 60 98 60 92 68 C88 73 80 72 80 66 C80 77 94 82 104 76 C110 73 116 72 120 70 C124 72 130 73 136 76 C146 82 160 77 160 66 C160 72 152 73 148 68 C142 60 128 60 120 68 Z" fill="#3B2A20"/>
    <path d="M112 83 q8 6 16 0" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>`}
    ${medal}
    ${crown}
  </svg>`;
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

// ---------- Conquistas ----------
const volumeOf = (w, exercises) => (w.results || []).reduce((t, r) => {
  const ex = exercises[r.exerciseId];
  return t + (r.sets || []).reduce((a, x) => a + x.load * (ex?.unit === 's' ? 0 : x.reps) * (ex?.perSide ? 2 : 1), 0);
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
  const unitDone = (u) => units[u].lessons.every((l) => done.has(l.id));
  const abcd = ['A', 'B', 'C', 'D'].filter((k) => letters.has(k)).length;

  const a = (id, name, desc, emoji, cur, goalN) => ({ id, name, desc, emoji, cur: Math.min(cur, goalN), goal: goalN, done: cur >= goalN });
  return [
    a('primeiro', 'Primeiro passo', 'Conclua seu primeiro treino', '👟', n, 1),
    a('abcd', 'Ciclo completo', 'Faça os treinos A, B, C e D', '🔄', abcd, 4),
    a('seq3', 'Pegando ritmo', '3 treinos na sequência', '🔥', best, 3),
    a('semana', 'Semana perfeita', 'Treine todos os dias marcados de uma semana', '📅', perfectWeeks, 1),
    a('carga', 'Subiu a carga', 'Aumente a carga de um exercício', '📈', ups, 1),
    a('dez', 'Frequentador', 'Conclua 10 treinos', '🏋️', n, 10),
    a('puxado', 'Sem medo do puxado', 'Conclua um treino no nível Puxado', '💥', list.some((w) => w.level === 'puxado') ? 1 : 0, 1),
    a('seq7', 'Imparável', '7 treinos na sequência', '⚡', best, 7),
    a('base', 'Base concluída', 'Termine a Unidade 1', '🧱', unitDone(0) ? 1 : 0, 1),
    a('tonelada', '5 toneladas', 'Levante 5.000 kg em um treino', '🦾', Math.round(maxVol), 5000),
    a('evolucao', 'Evolução constante', 'Aumente a carga 15 vezes', '🚀', ups, 15),
    a('vinte5', 'Rato de academia', 'Conclua 25 treinos', '🐭', n, 25),
    a('semanas4', 'Mês de ferro', '4 semanas perfeitas', '🗓️', perfectWeeks, 4),
    a('desafio', 'Corpo todo', 'Vença o desafio da Unidade 3', '🏆', list.some((w) => w.workout === 'DESAFIO') ? 1 : 0, 1),
    a('cinquenta', 'Leggenda', 'Conclua 50 treinos', '👑', n, 50)
  ];
}
