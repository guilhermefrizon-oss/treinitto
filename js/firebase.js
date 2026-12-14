// ==========================================================
// Acesso ao Firebase (Auth anônimo + Firestore).
// Só é carregado quando firebase-config.js tem apiKey.
//
// Estrutura no Firestore:
//   users/{uid}                       → perfil (objetivo, XP, sequência, cargas…)
//   users/{uid}/logs/{id}             → histórico de treinos
//   leagues/{leagueId}/members/{uid}  → nome + XP da semana (ranking)
// ==========================================================

import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {
  getFirestore, doc, getDoc, setDoc, addDoc, collection,
  query, orderBy, limit, getDocs, serverTimestamp
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

let db;
let uid;

export async function init(config) {
  const app = initializeApp(config);
  const auth = getAuth(app);
  db = getFirestore(app);

  uid = await new Promise((resolve, reject) => {
    const stop = onAuthStateChanged(auth, (user) => {
      if (user) { stop(); resolve(user.uid); }
    }, reject);
    signInAnonymously(auth).catch(reject);
  });
}

export async function getProfile() {
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? snap.data() : null;
}

export async function saveProfile(profile) {
  await setDoc(doc(db, 'users', uid), { ...profile, updatedAt: serverTimestamp() }, { merge: true });
}

export async function logWorkout(entry) {
  await addDoc(collection(db, 'users', uid, 'logs'), { ...entry, createdAt: serverTimestamp() });
}

export async function getWorkouts() {
  const q = query(collection(db, 'users', uid, 'logs'), orderBy('createdAt', 'desc'), limit(100));
  const snap = await getDocs(q);
  return snap.docs.map((d) => { const { createdAt, ...rest } = d.data(); return rest; });
}

export async function updateLeagueEntry(leagueId, name, weeklyXp) {
  await setDoc(doc(db, 'leagues', leagueId, 'members', uid), { name, weeklyXp }, { merge: true });
}

export async function getLeague(leagueId) {
  const q = query(collection(db, 'leagues', leagueId, 'members'), orderBy('weeklyXp', 'desc'), limit(30));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data(), me: d.id === uid }));
}
