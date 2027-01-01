// Baixa todos os emblemas para o celular, ganhos ou não, para aparecerem mesmo sem internet na academia.
// Roda em segundo plano e só busca o que falta ou mudou (assets/badges/lista.json, feita por tools/emblemas.py).
// Quem entrega as imagens guardadas é o sw.js. O nome do cache precisa ser o mesmo nos dois arquivos.
const GUARDADO = 'treinitto-emblemas';
const PASTA = new URL('assets/badges/', document.baseURI).href;
const ANOTADO = `${PASTA}baixados.json`;   // só existe no cache: { arquivo: versão }
let rodando = false;

async function baixa() {
  if (rodando || !navigator.onLine) return;
  rodando = true;
  try {
    const res = await fetch(`${PASTA}lista.json`, { cache: 'no-cache' });
    if (!res.ok) return;
    const lista = await res.json();
    const cache = await caches.open(GUARDADO);
    const tem = await cache.match(ANOTADO).then((r) => (r ? r.json() : {})).catch(() => ({}));
    const anota = () => cache.put(ANOTADO, new Response(JSON.stringify(tem), { headers: { 'Content-Type': 'application/json' } }));
    for (const nome of Object.keys(tem)) if (!lista[nome]) { await cache.delete(PASTA + nome); delete tem[nome]; }
    // Miniaturas primeiro: com elas, nenhum emblema fica em branco.
    const fila = Object.keys(lista).filter((nome) => tem[nome] !== lista[nome]).sort((a, b) => a.startsWith('g/') - b.startsWith('g/'));
    let feitos = 0, falhas = 0;
    const pega = async () => {
      while (fila.length && falhas < 4) {
        const nome = fila.shift();
        try {
          const r = await fetch(`${PASTA}${nome}?v=${lista[nome]}`);   // com ?v=, o sw.js deixa passar direto para a rede
          if (!r.ok) throw new Error(r.status);
          await cache.put(PASTA + nome, r);
          tem[nome] = lista[nome]; feitos += 1;
          if (feitos % 15 === 0) await anota();
        } catch { falhas += 1; }   // o que faltar entra na próxima abertura ou quando a internet voltar
      }
    };
    await Promise.all([pega(), pega(), pega()]);
    if (feitos) await anota();
  } catch { /* sem rede ou sem espaço: tenta na próxima vez */ } finally { rodando = false; }
}

export function guardaEmblemas() {
  if (!('serviceWorker' in navigator) || !('caches' in window)) return;
  navigator.serviceWorker.ready.then(() => {
    navigator.storage?.persist?.().catch(() => {});   // pede para o celular não apagar sozinho
    setTimeout(baixa, 3000);   // deixa a tela abrir primeiro
    window.addEventListener('online', () => setTimeout(baixa, 2000));
  });
}
