// ==========================================================
// Fichas: editar as do app, criar as próprias e montar por regras.
//
// profile.ficha   = id da ficha própria em uso (null = a do app/academia, ver profile.plan)
// profile.fichas  = { id: { id, name, updatedAt, deleted?, trainings: [{ key, name, removed?, items: [{ id, sets, custom? }] }] } }
// profile.edits   = { chaveDoTreino: { updatedAt, name?, swaps: {de: para}, removed: [ids], added: [ids] } }
//
// Nada é apagado de verdade (só marcado), para treinos antigos e em andamento continuarem abrindo.
// ==========================================================

import { exercises, workouts, SPLITS, prescribe, clearUnits } from './content.js';

export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
export const splitOfFicha = (id) => `f-${id}`;
export const workoutKey = (training) => `F-${training.key}`;

export const liveFichas = (profile) => Object.values(profile.fichas || {}).filter((f) => !f.deleted);
export const activeFicha = (profile) => {
  const f = profile.fichas?.[profile.ficha];
  return f && !f.deleted ? f : null;
};
const known = (items) => items.filter((it) => exercises[it.id]);
export const liveTrainings = (ficha) => ficha.trainings.filter((t) => !t.removed);
export const usableTrainings = (ficha) => liveTrainings(ficha).filter((t) => known(t.items).length);

const ICONS = [[/^Peito/, 'barbell'], [/^Costas/, 'back'], [/^(Ombro|Trapézio)/, 'shoulder'], [/^(Bíceps|Tríceps)/, 'bicep'],
  [/^Quadríceps/, 'leg'], [/^(Glúteos|Posterior)/, 'glute'], [/^Panturrilha/, 'leg']];
const iconFor = (items) => ICONS.find(([re]) => re.test(exercises[items[0]?.id]?.group || ''))?.[1] || 'body';

// Coloca as fichas próprias no catálogo de treinos e divisões (chamar sempre que o perfil mudar).
export function registerFichas(profile) {
  Object.values(profile.fichas || {}).forEach((f) => {
    f.trainings.forEach((t) => {
      const list = known(t.items).map((it) => ({ ...it, own: true }));
      workouts[workoutKey(t)] = { ico: iconFor(list), title: t.name, name: t.name, short: t.name, muscles: '', fixed: true, own: true, leve: list, normal: list, puxado: list };
    });
    SPLITS[splitOfFicha(f.id)] = { name: f.name, desc: 'Ficha sua', seq: usableTrainings(f).map((t) => [t.key, workoutKey(t)]) };
  });
  clearUnits();
}

// ---------- Edições nas fichas do app ----------
const EMPTY = () => ({ swaps: {}, removed: [], added: [] });
export const isEdited = (e) => Boolean(e && (e.name || e.removed?.length || e.added?.length || Object.keys(e.swaps || {}).length));

const rxFor = (id, sets, goal, level) => (exercises[id].kind === 'cardio'
  ? { id, sets: 1, repMin: 15, repMax: 15, rest: 0 }
  : prescribe([{ id, sets, own: true, fixed: exercises[id].unit === 's' ? 30 : undefined }], goal, level)[0]);

// Aplica trocas, retiradas e inclusões sobre o treino já prescrito.
export function applyEdits(items, edit, goal, level) {
  if (!isEdited(edit)) return items;
  const out = items.filter((it) => !(edit.removed || []).includes(it.id)).map((it) => {
    const to = edit.swaps?.[it.id];
    if (!to || !exercises[to]) return it;
    const rx = rxFor(to, it.sets, goal, level);
    // Ficha da academia: mantém séries e repetições passadas, menos quando o tipo muda (tempo x repetição).
    return it.custom && exercises[to].unit === exercises[it.id].unit ? { ...it, id: to, note: undefined } : rx;
  });
  (edit.added || []).filter((id) => exercises[id] && !out.some((it) => it.id === id)).forEach((id) => {
    const at = exercises[out.at(-1)?.id]?.kind === 'cardio' ? out.length - 1 : out.length;
    out.splice(at, 0, rxFor(id, 3, goal, level));
  });
  return out;
}

// De qual exercício original veio este item (quando foi trocado).
const originOf = (e, id) => Object.keys(e.swaps).find((k) => e.swaps[k] === id && !e.removed.includes(k)) || id;

function editOf(profile, key) {
  const e = { ...EMPTY(), ...(profile.edits?.[key] || {}) };
  e.updatedAt = Date.now();
  profile.edits = { ...(profile.edits || {}), [key]: e };
  return e;
}
export function editRemove(profile, key, id) {
  const e = editOf(profile, key);
  if (e.added.includes(id)) { e.added = e.added.filter((x) => x !== id); return; }
  const base = originOf(e, id);
  delete e.swaps[base];
  e.removed = [...new Set([...e.removed, base])];
}
export function editSwap(profile, key, from, to) {
  const e = editOf(profile, key);
  if (e.added.includes(from)) { e.added = e.added.map((x) => (x === from ? to : x)); return; }
  const base = originOf(e, from);
  if (to === base) delete e.swaps[base]; else e.swaps[base] = to;
}
export function editAdd(profile, key, id) {
  const e = editOf(profile, key);
  if (e.removed.includes(id)) e.removed = e.removed.filter((x) => x !== id);
  else e.added = [...new Set([...e.added, id])];
}
export function editName(profile, key, name) { editOf(profile, key).name = name; }
export function resetEdit(profile, key) {
  profile.edits = { ...(profile.edits || {}), [key]: { ...EMPTY(), updatedAt: Date.now() } };
}

// ---------- Fichas próprias ----------
export function createFicha(profile, name, trainings) {
  const id = newId();
  const ficha = { id, name, updatedAt: Date.now(), trainings: trainings.map((t) => ({ key: `k${newId()}`, name: t.name, items: t.items })) };
  profile.fichas = { ...(profile.fichas || {}), [id]: ficha };
  return ficha;
}
export const touch = (ficha) => { ficha.updatedAt = Date.now(); };

// Sincronização: junta o que existe só em um dos aparelhos (vale a alteração mais nova de cada ficha).
export function mergeFichas(winner, other) {
  let changed = false;
  for (const field of ['fichas', 'edits', 'customExercises', 'badges']) {
    Object.entries(other?.[field] || {}).forEach(([k, v]) => {
      const mine = winner[field]?.[k];
      if (!mine || (v.updatedAt || 0) > (mine.updatedAt || 0)) { winner[field] = { ...(winner[field] || {}), [k]: v }; changed = true; }
    });
  }
  return changed;
}

// ---------- Montar para mim ----------
export const BUILD = {
  days: [[2, '2'], [3, '3'], [4, '4'], [5, '5']],
  time: [[30, '30 min'], [45, '45 min'], [60, '1 hora']],
  level: [['iniciante', 'Iniciante'], ['intermediario', 'Intermediário'], ['avancado', 'Avançado']],
  focus: [['nenhum', 'Equilibrado'], ['gluteos', 'Pernas e glúteos'], ['peito', 'Peito'], ['costas', 'Costas'], ['bracos', 'Ombros e braços']],
  avoid: [['joelho', 'Joelho'], ['lombar', 'Lombar'], ['ombro', 'Ombro']]
};

// Cada movimento tem opções na ordem de quem está começando: máquina, halter e só então barra.
const MOVES = {
  quad: ['leg-press', 'hack-machine', 'agachamento-smith', 'agachamento-livre', 'agachamento-sumo'],
  extensao: ['cadeira-extensora'],
  unilateral: ['afundo-halteres', 'step-up', 'afundo-bulgaro'],
  posterior: ['mesa-flexora', 'cadeira-flexora', 'stiff-halteres', 'rdl-smith', 'flexora-em-pe'],
  posterior2: ['cadeira-flexora', 'mesa-flexora', 'stiff-halteres', 'rdl-smith'],
  gluteo: ['pelvica-maquina', 'elevacao-pelvica', 'gluteo-cross', 'cadeira-abdutora'],
  gluteo2: ['cadeira-abdutora', 'gluteo-cross', 'elevacao-pelvica'],
  panturrilha: ['panturrilha-sentado', 'panturrilha-pe', 'panturrilha-leg-press'],
  peito: ['supino-maquina', 'supino-reto-halteres', 'supino-reto', 'flexao'],
  inclinado: ['supino-inclinado-halteres', 'supino-reto-halteres', 'supino-inclinado-maquina', 'supino-inclinado-smith'],
  crucifixo: ['crucifixo-maquina', 'crossover', 'crucifixo-halteres'],
  puxada: ['puxada-frente', 'barra-fixa-graviton', 'puxada-aberta', 'puxada-triangulo'],
  remada: ['remada-maquina', 'remada-baixa', 'remada-unilateral', 'remada-curvada'],
  remada2: ['remada-baixa', 'remada-unilateral', 'remada-apoio', 'remada-curvada'],
  ombro: ['desenvolvimento-maquina', 'desenvolvimento-halteres', 'desenvolvimento-arnold'],
  lateral: ['elevacao-lateral', 'elevacao-lateral-polia'],
  posteriorOmbro: ['crucifixo-inverso', 'facepull', 'crucifixo-inverso-halteres'],
  biceps: ['rosca-polia', 'rosca-alternada', 'rosca-direta', 'rosca-maquina', 'rosca-scott'],
  biceps2: ['rosca-martelo', 'rosca-alternada', 'rosca-polia'],
  triceps: ['triceps-polia', 'triceps-corda', 'triceps-maquina'],
  triceps2: ['triceps-corda', 'triceps-frances', 'triceps-testa'],
  abdomen: ['abdominal-maquina', 'abdominal-supra', 'prancha', 'abdominal-declinado'],
  core: ['prancha', 'abdominal-supra', 'elevacao-pernas']
};
const BARBELL_FIRST = ['agachamento-livre', 'supino-reto', 'remada-curvada', 'rosca-direta', 'desenvolvimento-halteres', 'supino-reto-halteres', 'stiff-halteres'];
const HARD = ['levantamento-terra', 'agachamento-frontal', 'barra-fixa', 'mergulho', 'desenvolvimento-barra', 'agachamento-livre', 'supino-reto', 'remada-curvada', 'rdl-smith', 'afundo-bulgaro', 'triceps-testa', 'elevacao-pernas'];
const AVOID = {
  joelho: ['leg-press', 'agachamento-livre', 'agachamento-smith', 'hack-machine', 'agachamento-sumo', 'afundo-halteres', 'afundo-bulgaro', 'step-up', 'cadeira-extensora', 'agachamento-goblet', 'agachamento-frontal', 'passada'],
  lombar: ['agachamento-livre', 'agachamento-smith', 'agachamento-sumo', 'stiff-halteres', 'rdl-smith', 'remada-curvada', 'remada-curvada-cross', 'elevacao-pernas', 'rosca-direta', 'levantamento-terra', 'agachamento-frontal', 'remada-cavalinho', 'desenvolvimento-barra', 'encolhimento-barra', 'extensao-lombar', 'giro-russo'],
  ombro: ['desenvolvimento-maquina', 'desenvolvimento-halteres', 'desenvolvimento-arnold', 'supino-reto', 'supino-inclinado-halteres', 'triceps-frances', 'triceps-testa', 'barra-fixa-graviton', 'desenvolvimento-barra', 'supino-inclinado-barra', 'supino-inclinado-maquina', 'supino-inclinado-smith', 'supino-declinado', 'mergulho', 'mergulho-maquina', 'crucifixo-halteres', 'supino-fechado', 'barra-fixa']
};

const DAY = {
  inteiroA: ['Corpo todo A', ['quad', 'peito', 'puxada', 'posterior', 'lateral', 'abdomen', 'triceps']],
  inteiroB: ['Corpo todo B', ['gluteo', 'remada', 'inclinado', 'quad', 'ombro', 'biceps', 'core']],
  inteiroC: ['Corpo todo C', ['unilateral', 'puxada', 'peito', 'posterior2', 'lateral', 'biceps2', 'triceps2']],
  superiorA: ['Superior A', ['peito', 'puxada', 'ombro', 'remada', 'lateral', 'triceps', 'biceps']],
  superiorB: ['Superior B', ['remada2', 'inclinado', 'puxada', 'crucifixo', 'posteriorOmbro', 'biceps2', 'triceps2']],
  inferiorA: ['Inferior A', ['quad', 'posterior', 'extensao', 'gluteo', 'panturrilha', 'abdomen', 'unilateral']],
  inferiorB: ['Inferior B', ['gluteo', 'quad', 'posterior2', 'gluteo2', 'panturrilha', 'core', 'unilateral']],
  bracos: ['Ombros e braços', ['ombro', 'lateral', 'biceps', 'triceps', 'posteriorOmbro', 'biceps2', 'triceps2']]
};
const PLAN = {
  2: ['inteiroA', 'inteiroB'],
  3: ['inteiroA', 'inteiroB', 'inteiroC'],
  4: ['superiorA', 'inferiorA', 'superiorB', 'inferiorB'],
  5: ['superiorA', 'inferiorA', 'superiorB', 'inferiorB', 'bracos']
};
const FOCUS = {
  gluteos: ['gluteo', 'gluteo2', 'quad', 'posterior'],
  peito: ['peito', 'inclinado', 'crucifixo'],
  costas: ['puxada', 'remada', 'remada2'],
  bracos: ['lateral', 'biceps', 'triceps', 'ombro']
};

// Devolve os treinos (nome + itens) a partir das respostas. Sempre o mesmo resultado para as mesmas respostas.
export function buildTrainings({ days, time, level, focus, avoid = [] }, unavailable = {}) {
  const blocked = new Set([...avoid.flatMap((a) => AVOID[a] || []), ...Object.keys(unavailable).filter((id) => unavailable[id])]);
  const options = (move) => {
    let list = MOVES[move].filter((id) => exercises[id] && !blocked.has(id));
    if (level === 'iniciante') list = list.filter((id) => !HARD.includes(id));
    if (level === 'avancado') list = [...list].sort((a, b) => BARBELL_FIRST.includes(b) - BARBELL_FIRST.includes(a));
    return list;
  };
  const size = time <= 30 ? 4 : time <= 45 ? 6 : 7;
  const uses = {};
  return PLAN[days].map((day) => {
    const [name, moves] = DAY[day];
    const want = FOCUS[focus] || [];
    // O foco sobe para o começo do treino (e não fica de fora quando o tempo é curto).
    const ordered = [...moves.filter((m) => want.includes(m)), ...moves.filter((m) => !want.includes(m))];
    const items = [];
    for (const move of ordered) {
      if (items.length >= size) break;
      const free = options(move).filter((id) => !items.some((it) => it.id === id));
      if (!free.length) continue;
      // Varia entre os dias: entre as duas primeiras opções, pega a menos usada na semana.
      const id = free.slice(0, 2).sort((a, b) => (uses[a] || 0) - (uses[b] || 0))[0];
      uses[id] = (uses[id] || 0) + 1;
      let sets = level === 'avancado' && time >= 45 ? 4 : 3;
      if (want.includes(move) && level !== 'iniciante' && sets < 4) sets += 1;
      items.push({ id, sets });
    }
    return { name, items };
  });
}
