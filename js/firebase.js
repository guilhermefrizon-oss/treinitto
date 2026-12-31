// ==========================================================
// Acesso ao Firebase (login por e-mail/senha + Firestore).
// Só é carregado quando firebase-config.js tem apiKey.
//
// Estrutura no Firestore (os dados do app vão como texto JSON no campo "json",
// o que evita as limitações do Firestore com listas dentro de listas):
//   users/{uid}                       → { json: perfil, updatedAt }
//   users/{uid}/logs/{chave}          → { json: treino, at }
//   users/{uid}/state/session         → { json: treino em andamento, savedAt }
//   users/{uid}/state/foto_{treino}   → { img: JPEG em texto, at }
//   users/{uid}/state/fotos           → { json: { treino: { at, gone } } } (lista das fotos)
//   leagues/{leagueId}/members/{uid}  → { name, weeklyXp } (ranking)
// ==========================================================

import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {
  getAuth, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword,
  signOut, sendPasswordResetEmail
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {
  getFirestore, doc, getDoc, setDoc, deleteDoc, collection,
  query, orderBy, limit, getDocs
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

let auth;
let db;
let current = null;             // { uid, email } ou null
let resolved = false;           // o Firebase já respondeu quem está logado?
const listeners = new Set();

// Espera o Firebase dizer quem está logado (ou que ninguém está). Não trava offline: desiste em 4 s.
export async function init(config) {
  const app = initializeApp(config);
  auth = getAuth(app);
  db = getFirestore(app);
  await new Promise((resolve) => {
    const timer = setTimeout(resolve, 4000);
    onAuthStateChanged(auth, (u) => {
      current = u ? { uid: u.uid, email: u.email } : null;
      resolved = true;
      clearTimeout(timer);
      resolve();
      listeners.forEach((fn) => fn(current));
    });
  });
}

export const user = () => current;
export const settled = () => resolved;
export const onUser = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };

export async function signIn(email, password) { await signInWithEmailAndPassword(auth, email, password); }
export async function signUp(email, password) { await createUserWithEmailAndPassword(auth, email, password); }
export async function signOutUser() { await signOut(auth); }
export async function resetPassword(email) { await sendPasswordResetEmail(auth, email); }

const ref = (...path) => doc(db, 'users', current.uid, ...path);
const parse = (snap, field = 'json') => {
  if (!snap.exists()) return null;
  try { return JSON.parse(snap.data()[field]); } catch { return null; }
};

export async function getProfile() {
  return parse(await getDoc(doc(db, 'users', current.uid)));
}

export async function saveProfile(profile) {
  await setDoc(doc(db, 'users', current.uid), { json: JSON.stringify(profile), updatedAt: profile.updatedAt || Date.now() });
}

// A chave identifica o treino: mandar o mesmo treino duas vezes não duplica.
const safeKey = (k) => String(k).replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 120);

export async function logWorkout(entry, key) {
  await setDoc(ref('logs', safeKey(key)), { json: JSON.stringify(entry), at: entry.at || Date.now() });
}

export async function getWorkouts() {
  const q = query(collection(db, 'users', current.uid, 'logs'), orderBy('at', 'desc'), limit(1200));
  const snap = await getDocs(q);
  return snap.docs.map((d) => { try { return JSON.parse(d.data().json); } catch { return null; } }).filter(Boolean);
}

export async function getSession() { return parse(await getDoc(ref('state', 'session'))); }
export async function saveSession(snapshot) {
  await setDoc(ref('state', 'session'), { json: JSON.stringify(snapshot), savedAt: snapshot.savedAt || Date.now() });
}
export async function clearSession() { await deleteDoc(ref('state', 'session')); }

export async function updateLeagueEntry(leagueId, name, weeklyXp) {
  await setDoc(doc(db, 'leagues', leagueId, 'members', current.uid), { name, weeklyXp: Math.max(0, Math.floor(weeklyXp || 0)) }, { merge: true });
}

export async function getLeague(leagueId) {
  const q = query(collection(db, 'leagues', leagueId, 'members'), orderBy('weeklyXp', 'desc'), limit(30));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data(), me: current ? d.id === current.uid : false }));
}

export async function deleteWorkout(key) {
  await deleteDoc(ref('logs', safeKey(key)));
}

// ---------- Fotos dos treinos (js/fotos.js) ----------
const fotoRef = (key) => ref('state', `foto_${safeKey(key)}`);
export async function getFotoLista() { return parse(await getDoc(ref('state', 'fotos'))); }
export async function salvaFotoLista(lista) { await setDoc(ref('state', 'fotos'), { json: JSON.stringify(lista), at: Date.now() }); }
export async function getFoto(key) { const d = await getDoc(fotoRef(key)); return d.exists() ? d.data().img : null; }
export async function mandaFoto(key, img, at) { await setDoc(fotoRef(key), { img, at }); }
export async function apagaFoto(key) { await deleteDoc(fotoRef(key)); }
