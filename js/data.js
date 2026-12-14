// ==========================================================
// Camada de dados. O resto do app só fala com este arquivo.
// Com Firebase configurado → Firestore. Sem → localStorage.
// ==========================================================

import { firebaseConfig, DEFAULT_LEAGUE_ID } from './firebase-config.js';

const STORAGE_KEY = 'treinitto:profile';
const HISTORY_KEY = 'treinitto:history';
const HISTORY_MAX = 300;
const SESSION_KEY = 'treinitto:session';
const useFirebase = Boolean(firebaseConfig.apiKey);
let fb = null;

export const DEFAULT_PROFILE = {
  name: 'Você',
  goal: null,
  daysPerWeek: null,
  xp: 0,
  weeklyXp: 0,
  weekStart: null,
  streak: 0,
  freezes: 2,
  lastWorkoutDate: null,
  completedLessons: [],
  loads: {},
  lastSets: {},          // última vez de cada exercício: { data, séries }
  trainingDays: null,    // dias da semana de treino (0 = domingo … 6 = sábado)
  bestStreak: 0,
  weights: [],           // peso corporal: [{ date, kg }]
  coins: null,           // moedas para a loja de visuais (separadas do XP)
  avatar: null,          // visual do Treinitto: { plates, face, eyes, stache, head, neck }
  avatarOwned: [],       // itens comprados: ['plates:brasil', 'head:bone', …]
  leagueId: DEFAULT_LEAGUE_ID
};

export async function init() {
  if (!useFirebase) return;
  try {
    fb = await import('./firebase.js');
    await fb.init(firebaseConfig);
  } catch (err) {
    console.error('[Treinitto] Firebase indisponível, usando modo local.', err);
    fb = null;
  }
}

export const mode = () => (fb ? 'firebase' : 'local');

export async function getProfile() {
  let saved = null;
  if (fb) {
    saved = await fb.getProfile();
  } else {
    try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY)); } catch { saved = null; }
  }
  return { ...DEFAULT_PROFILE, ...(saved || {}) };
}

export async function saveProfile(profile) {
  if (fb) {
    await fb.saveProfile(profile);
    await fb.updateLeagueEntry(profile.leagueId, profile.name, profile.weeklyXp);
  } else {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(profile)); } catch { /* modo privado */ }
  }
}

// O histórico também fica no aparelho, para a tela Treinos abrir rápido e funcionar offline.
export async function logWorkout(entry) {
  try {
    const list = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
    list.unshift(entry);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, HISTORY_MAX)));
  } catch { /* modo privado */ }
  if (fb) await fb.logWorkout(entry);
}

// Treino em andamento: salvo no aparelho a cada toque, para sobreviver a recarregar a página,
// trocar de app ou a tela bloquear. Não vai para o Firebase (é rascunho).
export function saveSession(snapshot) {
  try { localStorage.setItem(SESSION_KEY, JSON.stringify(snapshot)); } catch { /* modo privado */ }
}
export function loadSession() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY)); } catch { return null; }
}
export function clearSession() {
  try { localStorage.removeItem(SESSION_KEY); } catch { /* modo privado */ }
}

// ---------- Backup ----------
// Um arquivo .json com perfil, histórico e treino em andamento.
export async function exportAll() {
  const profile = await getProfile();
  const history = await getWorkouts();
  return { app: 'treinitto', version: 1, exportedAt: new Date().toISOString(), profile, history, session: loadSession() };
}

export async function importAll(backup) {
  if (!backup || backup.app !== 'treinitto' || !backup.profile) throw new Error('Arquivo não é um backup do Treinitto.');
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify((backup.history || []).slice(0, HISTORY_MAX)));
    if (backup.session) localStorage.setItem(SESSION_KEY, JSON.stringify(backup.session));
    else localStorage.removeItem(SESSION_KEY);
  } catch { /* modo privado */ }
  await saveProfile({ ...DEFAULT_PROFILE, ...backup.profile });
}

export async function getWorkouts() {
  if (fb) {
    try { return await fb.getWorkouts(); } catch (err) { console.error(err); }
  }
  try { return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]'); } catch { return []; }
}

// Rivais de exemplo para o modo local (sem Firebase).
const MOCK_RIVALS = [
  { name: 'Ana Paula', weeklyXp: 1580 },
  { name: 'Rafa', weeklyXp: 1420 },
  { name: 'Marcos', weeklyXp: 1105 },
  { name: 'Bia', weeklyXp: 980 },
  { name: 'Diego', weeklyXp: 860 },
  { name: 'Lu', weeklyXp: 745 },
  { name: 'Thiago', weeklyXp: 610 },
  { name: 'Carla', weeklyXp: 320 },
  { name: 'Pedro', weeklyXp: 150 }
];

export async function getLeague(profile) {
  if (fb) return fb.getLeague(profile.leagueId);
  return [...MOCK_RIVALS, { name: profile.name, weeklyXp: profile.weeklyXp, me: true }]
    .sort((a, b) => b.weeklyXp - a.weeklyXp);
}
