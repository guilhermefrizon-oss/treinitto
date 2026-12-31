// ==========================================================
// Camada de dados. O resto do app só fala com este arquivo.
// Com Firebase configurado → Firestore. Sem → localStorage.
// ==========================================================

import { firebaseConfig, DEFAULT_LEAGUE_ID } from './firebase-config.js';
import { mergeFichas } from './fichas.js';
import * as fotos from './fotos.js';
import { confirma } from './dialogo.js';

const STORAGE_KEY = 'treinitto:profile';
const HISTORY_KEY = 'treinitto:history';
// Uns 6 anos treinando 4x por semana (mesmo limite em firebase.js).
const HISTORY_MAX = 1200;
// Sem espaço no aparelho? Tira os mais antigos daqui (a nuvem guarda todos), nunca o treino novo.
function writeHistory(list) {
  for (let keep = Math.min(list.length, HISTORY_MAX); ; keep = Math.floor(keep * 0.8)) {
    try { localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, keep))); return; }
    catch (err) { if (keep < 20) throw err; }
  }
}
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
  badges: {},            // conquistas ganhas: { id: { date } }
  weights: [],           // peso corporal: [{ date, kg }]
  coins: null,           // moedas para a loja de visuais (separadas do XP)
  avatar: null,          // visual do Treinitto: { plates, face, eyes, stache, head, neck }
  avatarOwned: [],       // itens comprados: ['plates:brasil', 'head:bone', …]
  leagueId: DEFAULT_LEAGUE_ID
};

export async function init() {
  await fotos.init(() => (canCloud() ? fb : null));
  if (!useFirebase) return;
  try {
    fb = await import('./firebase.js');
    await fb.init(firebaseConfig);
    // Lembra que esta pessoa já entrou: se o Firebase demorar a responder (internet fraca), o app abre sem pedir login de novo.
    try { if (fb.user()) localStorage.setItem(LOGIN_HINT, '1'); else if (fb.settled()) localStorage.removeItem(LOGIN_HINT); } catch {}
    fb.onUser((u) => { try { if (u) localStorage.setItem(LOGIN_HINT, '1'); else localStorage.removeItem(LOGIN_HINT); } catch {} });
  } catch (err) {
    console.error('[Treinitto] Firebase indisponível, usando modo local.', err);
    fb = null;
  }
}

// ---------- Nuvem ----------
// O aparelho é a fonte rápida (funciona offline); a nuvem é a cópia que acompanha a pessoa entre aparelhos.
// Cada gravação vai primeiro para o localStorage e depois, com um pequeno atraso, para o Firestore.

export const mode = () => (fb ? 'firebase' : 'local');
const LOGIN_HINT = 'treinitto-login-hint';
// Firebase ainda não respondeu, mas esta pessoa já tinha entrado neste aparelho.
export const authPending = () => {
  try { return Boolean(fb && !fb.user() && !fb.settled() && localStorage.getItem(LOGIN_HINT)); } catch { return false; }
};
export const cloudUser = () => (fb ? fb.user() : null);
export const onCloudUser = (fn) => (fb ? fb.onUser(fn) : () => {});

let cloudState = 'idle';          // 'idle' | 'pending' | 'synced' | 'error'
let lastSyncAt = null;
export const syncStatus = () => ({ state: cloudState, at: lastSyncAt });

const timers = {};
function later(key, ms, fn) {
  clearTimeout(timers[key]);
  timers[key] = setTimeout(async () => {
    delete timers[key];
    cloudState = 'pending';
    try { await fn(); cloudState = Object.keys(timers).length ? 'pending' : 'synced'; lastSyncAt = Date.now(); }
    catch (err) { console.warn('[Treinitto] Não consegui sincronizar agora.', err); cloudState = 'error'; retrySoon(); }
  }, ms);
}
// Sem sinal? Tenta de novo sozinho (a cada 30 s, até 20 vezes) e quando o aparelho volta a ficar online.
let retryTimer = null; let retryCount = 0;
function retrySoon() {
  if (retryTimer || retryCount >= 20) return;
  retryTimer = setTimeout(async () => {
    retryTimer = null; retryCount += 1;
    if (!canCloud() || (typeof navigator !== 'undefined' && navigator.onLine === false)) { retrySoon(); return; }
    const r = await syncDown();
    if (r.error) retrySoon(); else { retryCount = 0; window.dispatchEvent(new CustomEvent('treinitto-synced', { detail: r })); }
  }, 30000);
}
if (typeof window !== 'undefined') {
  window.addEventListener('online', async () => {
    if (!canCloud()) return;
    retryCount = 0;
    const r = await syncDown();
    if (r.error) retrySoon(); else window.dispatchEvent(new CustomEvent('treinitto-synced', { detail: r }));
  });
}
const canCloud = () => Boolean(fb && fb.user());

const readLocal = (key) => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
export const entryKey = (e) => e.at || `${e.date}|${e.lessonId}|${e.level}|${e.xp}|${e.minutes ?? ''}`;

async function pushProfile() {
  const p = readLocal(STORAGE_KEY);
  if (!p) return;
  await fb.saveProfile(p);
  try { await fb.updateLeagueEntry(p.leagueId || DEFAULT_LEAGUE_ID, p.name, p.weeklyXp); } catch { /* a liga é secundária */ }
}

// Manda para a nuvem o que ainda está pendente (chamado ao sair do app).
export async function flush() {
  if (!canCloud()) return;
  const keys = Object.keys(timers);
  keys.forEach((k) => clearTimeout(timers[k]));
  keys.forEach((k) => delete timers[k]);
  try {
    if (keys.includes('profile')) await pushProfile();
    if (keys.includes('session')) { const sn = readLocal(SESSION_KEY); if (sn) await fb.saveSession(sn); }
    if (keys.length) { cloudState = 'synced'; lastSyncAt = Date.now(); }
  } catch (err) { cloudState = 'error'; console.warn(err); retrySoon(); }
}

// Junta o que está no aparelho com o que está na nuvem. Devolve { changed } se o aparelho recebeu dados novos.
// Regra do perfil: ganha quem tem mais XP (o XP nunca diminui); empate, o mais recente.
export async function syncDown() {
  if (!canCloud()) return { changed: false };
  cloudState = 'pending';
  let changed = false;
  try {
    const localP = readLocal(STORAGE_KEY);
    const cloudP = await fb.getProfile();
    const hasLocal = Boolean(localP && (localP.goal || localP.xp));
    if (cloudP && (!hasLocal || (cloudP.xp || 0) > (localP.xp || 0) || ((cloudP.xp || 0) === (localP.xp || 0) && (cloudP.updatedAt || 0) > (localP.updatedAt || 0)))) {
      const merged = mergeFichas(cloudP, localP);
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cloudP)); changed = true; } catch { /* modo privado */ }
      if (merged) await pushProfile();
    } else if (hasLocal) {
      if (mergeFichas(localP, cloudP)) { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(localP)); changed = true; } catch { /* modo privado */ } }
      await pushProfile();
    }

    // Histórico: une os dois lados, sem repetir.
    const localH = readLocal(HISTORY_KEY) || [];
    const cloudH = await fb.getWorkouts();
    // Falta de um lado, ou foi atualizado depois (updatedAt): o mais novo vale.
    const byKey = (list) => new Map(list.map((e) => [entryKey(e), e]));
    const newerThan = (other) => (e) => { const o = other.get(entryKey(e)); return !o || (e.updatedAt || 0) > (o.updatedAt || 0); };
    const missingInCloud = localH.filter(newerThan(byKey(cloudH)));
    const missingHere = cloudH.filter(newerThan(byKey(localH)));
    for (const e of missingInCloud) await fb.logWorkout(e, entryKey(e));
    if (missingHere.length) {
      const incoming = byKey(missingHere);
      const merged = [...localH.filter((e) => !incoming.has(entryKey(e))), ...missingHere].sort((a, b) => String(b.date).localeCompare(String(a.date)) || (b.at || 0) - (a.at || 0));
      try { writeHistory(merged); changed = true; } catch { /* modo privado */ }
    }

    // Treino em andamento: vale o mais recente.
    const localS = readLocal(SESSION_KEY);
    const cloudS = await fb.getSession();
    if (cloudS && (!localS || (cloudS.savedAt || 0) > (localS.savedAt || 0))) {
      try { localStorage.setItem(SESSION_KEY, JSON.stringify(cloudS)); changed = true; } catch { /* modo privado */ }
    } else if (localS && (!cloudS || (localS.savedAt || 0) > (cloudS.savedAt || 0))) {
      await fb.saveSession(localS);
    }
    cloudState = 'synced';
    lastSyncAt = Date.now();
    fotos.sync();   // à parte: foto lenta não segura os treinos
  } catch (err) {
    console.warn('[Treinitto] Sincronização falhou.', err);
    cloudState = 'error';
    retrySoon();
    return { changed, error: err };
  }
  return { changed };
}

// ---------- Conta ----------
export const authEnabled = () => Boolean(fb);
export async function signIn(email, password) { await fb.signIn(email, password); return syncDown(); }
export async function signUp(email, password) { await fb.signUp(email, password); return syncDown(); }
// Sair limpa os dados deste aparelho (eles estão na nuvem), para a próxima conta não misturar com os desta.
export async function signOutUser() {
  await flush();
  if (cloudState === 'error' && !(await confirma('Sair e perder dados?', 'Há dados que ainda não foram enviados para a nuvem.', 'Sair e perder', { perigo: true }))) return false;
  if (fotos.pendentes()) await fotos.sync();
  const n = fotos.pendentes();
  if (n && !(await confirma('Sair e perder fotos?', `${n === 1 ? 'Uma mudança nas fotos ainda não foi enviada' : `${n} mudanças nas fotos ainda não foram enviadas`} para a nuvem.`, 'Sair e perder', { perigo: true }))) return false;
  await fb.signOutUser();
  cloudState = 'idle';
  await fotos.limpa();
  try { [STORAGE_KEY, HISTORY_KEY, SESSION_KEY].forEach((k) => localStorage.removeItem(k)); } catch { /* modo privado */ }
  return true;
}
export const resetPassword = (email) => fb.resetPassword(email);

// ---------- Perfil ----------

export async function getProfile() {
  return { ...DEFAULT_PROFILE, ...(readLocal(STORAGE_KEY) || {}) };
}

export async function saveProfile(profile) {
  profile.updatedAt = Date.now();
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(profile)); } catch { /* modo privado */ }
  if (canCloud()) later('profile', 1500, pushProfile);
}

// O histórico também fica no aparelho, para a tela Treinos abrir rápido e funcionar offline.
export async function logWorkout(entry) {
  entry.at = entry.at || Date.now();
  try {
    const list = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
    list.unshift(entry);
    writeHistory(list);
  } catch { /* modo privado */ }
  if (canCloud()) {
    cloudState = 'pending';
    try { await fb.logWorkout(entry, entryKey(entry)); cloudState = 'synced'; lastSyncAt = Date.now(); } catch (err) { cloudState = 'error'; console.warn(err); retrySoon(); }
  }
}

// Troca um registro que já existe (exercício feito depois). updatedAt faz a versão nova ganhar na sincronização.
export async function updateWorkout(entry) {
  entry.updatedAt = Date.now();
  const k = entryKey(entry);
  try {
    const list = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]').map((e) => (entryKey(e) === k ? entry : e));
    localStorage.setItem(HISTORY_KEY, JSON.stringify(list));
  } catch { /* modo privado */ }
  if (canCloud()) {
    cloudState = 'pending';
    try { await fb.logWorkout(entry, k); cloudState = 'synced'; lastSyncAt = Date.now(); } catch (err) { cloudState = 'error'; console.warn(err); retrySoon(); }
  }
}

// Treino em andamento: salvo no aparelho a cada toque, para sobreviver a recarregar a página,
// trocar de app ou a tela bloquear. Vai para a nuvem com um atraso (e ao sair do app).
export function saveSession(snapshot) {
  try { localStorage.setItem(SESSION_KEY, JSON.stringify(snapshot)); } catch { /* modo privado */ }
  if (canCloud()) later('session', 4000, async () => { const sn = readLocal(SESSION_KEY); if (sn) await fb.saveSession(sn); });
}
export function loadSession() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY)); } catch { return null; }
}
export function clearSession() {
  try { localStorage.removeItem(SESSION_KEY); } catch { /* modo privado */ }
  if (canCloud()) {
    clearTimeout(timers.session); delete timers.session;
    fb.clearSession().catch((err) => console.warn(err));
  }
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
    writeHistory(backup.history || []);
    if (backup.session) localStorage.setItem(SESSION_KEY, JSON.stringify(backup.session));
    else localStorage.removeItem(SESSION_KEY);
  } catch { /* modo privado */ }
  await saveProfile({ ...DEFAULT_PROFILE, ...backup.profile });
}

export async function getWorkouts() {
  return readWorkouts();
}
export function readWorkouts() {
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
  if (canCloud()) {
    try { return await fb.getLeague(profile.leagueId || DEFAULT_LEAGUE_ID); } catch (err) { console.warn(err); }
  }
  return [...MOCK_RIVALS, { name: profile.name, weeklyXp: profile.weeklyXp, me: true }]
    .sort((a, b) => b.weeklyXp - a.weeklyXp);
}

// Apaga um treino do histórico (no aparelho e na nuvem).
export async function deleteWorkout(entry) {
  const k = entryKey(entry);
  try {
    const list = (JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]')).filter((e) => entryKey(e) !== k);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(list));
  } catch { /* modo privado */ }
  if (canCloud() && fb.deleteWorkout) { try { await fb.deleteWorkout(k); } catch (err) { console.warn(err); } }
}
