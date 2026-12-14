// ==========================================================
// Camada de dados. O resto do app só fala com este arquivo.
// Com Firebase configurado → Firestore. Sem → localStorage.
// ==========================================================

import { firebaseConfig, DEFAULT_LEAGUE_ID } from './firebase-config.js';

const STORAGE_KEY = 'treinitto:profile';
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

export async function logWorkout(entry) {
  if (fb) await fb.logWorkout(entry);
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
