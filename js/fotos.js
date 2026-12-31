// ==========================================================
// Fotos dos treinos: uma por treino, separadas do histórico (um erro aqui nunca mexe nos treinos).
// No aparelho: IndexedDB. Na conta: users/{uid}/state/foto_{treino}, com a lista em state/fotos.
// A lista guarda { treino: { at, gone } }: em cada treino, vale a mudança mais recente.
// ==========================================================

const LADO = 1080, LIMITE = 900000;   // um documento do Firestore aceita até 1 MiB
let banco = null;
let epoca = 0;                        // muda ao sair da conta: o que estava no meio do caminho é descartado
let nuvem = () => null;               // devolve o acesso ao Firebase quando há alguém logado
const metas = new Map();              // treino → { key, at, sent, gone, mini }

const pede = (r) => new Promise((ok, erro) => { r.onsuccess = () => ok(r.result); r.onerror = () => erro(r.error); });
async function grava(fn) {
  const tx = banco.transaction(['meta', 'img'], 'readwrite');
  const fim = new Promise((ok, erro) => { tx.oncomplete = ok; tx.onerror = tx.onabort = () => erro(tx.error || new Error('sem espaço')); });
  fn(tx.objectStore('meta'), tx.objectStore('img'));
  await fim;
}
const avisa = () => window.dispatchEvent(new Event('treinitto-fotos'));

export async function init(acesso) {
  nuvem = acesso;
  try {
    const r = indexedDB.open('treinitto-fotos', 1);
    r.onupgradeneeded = () => { r.result.createObjectStore('meta', { keyPath: 'key' }); r.result.createObjectStore('img'); };
    banco = await Promise.race([pede(r), new Promise((_, erro) => setTimeout(() => erro(new Error('IndexedDB não respondeu')), 3000))]);
    (await pede(banco.transaction('meta').objectStore('meta').getAll())).forEach((m) => metas.set(m.key, m));
  } catch (err) { console.warn('[Treinitto] Fotos indisponíveis neste aparelho.', err); banco = null; }
}

export const disponivel = () => Boolean(banco);
export const mini = (key) => { const m = metas.get(String(key)); return m && !m.gone ? m.mini : null; };
export const lista = () => [...metas.values()].filter((m) => !m.gone).map((m) => m.key);
export const pendentes = () => [...metas.values()].filter((m) => m.sent !== m.at).length;
export async function abre(key) {
  return mini(key) ? (await pede(banco.transaction('img').objectStore('img').get(String(key)))) || null : null;
}

export const carrega = (src) => new Promise((ok, erro) => {
  const i = new Image(); i.onload = () => ok(i); i.onerror = () => erro(new Error('imagem inválida')); i.src = src;
});
// Diminui até o lado menor ter `lado` pixels. Redesenhar também tira da foto o local onde ela foi feita.
function reduz(img, lado, q) {
  const k = Math.min(1, lado / Math.min(img.naturalWidth, img.naturalHeight), 2400 / Math.max(img.naturalWidth, img.naturalHeight));
  const c = Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(img.naturalWidth * k)), height: Math.max(1, Math.round(img.naturalHeight * k)) });
  const x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', q);
}

export async function poe(key, arquivo) {
  if (!banco) throw new Error('sem banco');
  const url = URL.createObjectURL(arquivo);
  try {
    const img = await carrega(url);
    let src = '';
    for (const [lado, q] of [[LADO, .84], [LADO, .72], [LADO, .55], [800, .6], [600, .5]]) { src = reduz(img, lado, q); if (src.length <= LIMITE) break; }
    if (src.length > LIMITE || !src.startsWith('data:image/jpeg')) throw new Error('foto grande demais');
    await guarda(String(key), src, Date.now(), null, reduz(img, 320, .7));
  } finally { URL.revokeObjectURL(url); }
  sync();
}
async function guarda(key, src, at, sent, miniatura) {
  const m = { key, at, sent, mini: miniatura };
  await grava((meta, img) => { meta.put(m); img.put(src, key); });
  metas.set(key, m);
}
export async function tira(key) {
  key = String(key);
  if (!banco || !mini(key)) return;
  const m = { key, at: Date.now(), sent: null, gone: true };
  await grava((meta, img) => { meta.put(m); img.delete(key); });
  metas.set(key, m);
  sync();
}
// Ao sair da conta, as fotos saem do aparelho (estão na nuvem).
export async function limpa() {
  epoca += 1;
  metas.clear();
  if (banco) await grava((meta, img) => { meta.clear(); img.clear(); }).catch(() => {});
}

const noPrazo = (p, ms = 30000) => Promise.race([p, new Promise((_, erro) => setTimeout(() => erro(new Error('demorou demais')), ms))]);
let rodando = null, denovo = false;
export function sync() {
  if (rodando) { denovo = true; return rodando; }
  rodando = roda().catch((err) => { console.warn('[Treinitto] Fotos: não consegui sincronizar agora.', err); return false; })
    .finally(() => { rodando = null; if (denovo) { denovo = false; sync(); } });
  return rodando;
}
async function roda() {
  const fb = nuvem();
  if (!banco || !fb || navigator.onLine === false) return false;
  const uid = fb.user()?.uid, minha = epoca, valida = () => { if (epoca !== minha || fb.user()?.uid !== uid) throw new Error('a conta mudou'); };
  let idx = (await noPrazo(fb.getFotoLista())) || {};
  valida();
  // Primeiro manda o que só este aparelho tem.
  for (const m of [...metas.values()]) {
    if (m.at <= (idx[m.key]?.at || 0)) continue;
    if (m.gone) await noPrazo(fb.apagaFoto(m.key));
    else {
      const src = await abre(m.key);
      valida();
      if (!src) continue;
      await noPrazo(fb.mandaFoto(m.key, src, m.at));
    }
    valida();
    // Relê a lista antes de gravar, para não apagar o que outro aparelho acabou de pôr.
    idx = (await noPrazo(fb.getFotoLista())) || {};
    valida();
    if (m.at > (idx[m.key]?.at || 0)) { idx[m.key] = m.gone ? { at: m.at, gone: true } : { at: m.at }; await noPrazo(fb.salvaFotoLista(idx)); valida(); }
  }
  // Depois busca o que falta aqui, das mais novas para as mais antigas.
  let novas = false;
  for (const [key, n] of Object.entries(idx).sort((a, b) => b[1].at - a[1].at)) {
    const m = metas.get(key);
    if (m && m.at >= n.at) {
      if (m.at === n.at && m.sent !== m.at) { const ok = { ...m, sent: m.at }; await grava((meta) => meta.put(ok)); valida(); if (metas.get(key) === m) metas.set(key, ok); }
      continue;
    }
    if (n.gone) {
      const g = { key, at: n.at, sent: n.at, gone: true };
      await grava((meta, img) => { meta.put(g); img.delete(key); }); valida(); metas.set(key, g); novas = true;
      continue;
    }
    const src = await noPrazo(fb.getFoto(key));
    valida();
    if (!src?.startsWith?.('data:image/')) continue;
    const img = await carrega(src).catch(() => null);
    valida();
    // Trocada neste aparelho enquanto baixava? A daqui fica.
    if (!img || (metas.get(key)?.at || 0) >= n.at) continue;
    await guarda(key, src, n.at, n.at, reduz(img, 320, .7));
    novas = true;
  }
  if (novas) avisa();
  return true;
}
