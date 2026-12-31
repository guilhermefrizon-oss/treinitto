// Service worker simples: guarda os arquivos do app para abrir offline.
// Ao mudar arquivos, troque a versão para forçar atualização.
const CACHE = 'treinitto-v89';
const SDK_CACHE = 'treinitto-firebase-sdk';   // SDK do Firebase guardado para o login funcionar offline
const FILES = [
  './', 'index.html', 'manifest.json', 'css/style.css',
  'js/app.js', 'js/muscle-icons.js', 'js/line-icons.js', 'js/content.js', 'js/fichas.js', 'js/data.js', 'js/game.js', 'js/conquistas.js', 'js/firebase-config.js',
  'assets/fonts/nunito-latin-600-normal.woff2', 'assets/fonts/nunito-latin-700-normal.woff2', 'assets/fonts/nunito-latin-800-normal.woff2',
  'assets/fonts/baloo-2-latin-700-normal.woff2', 'assets/fonts/baloo-2-latin-800-normal.woff2',
  'assets/treinitto.svg', 'assets/cidades/roma.webp', 'assets/cidades/milao.webp', 'assets/cidades/rio.webp', 'assets/cidades/salvador.webp', 'assets/cidades/curitiba.webp', 'assets/cidades/porto-rico.webp', 'assets/cidades/madrid.webp', 'assets/cidades/barcelona.webp', 'assets/cidades/londres.webp', 'assets/cidades/berlim.webp', 'assets/icon.svg', 'assets/icon-app.svg',
  'assets/icons/apple-touch-icon.png', 'assets/icons/icon-192.png', 'assets/icons/icon-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== SDK_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Arquivos do próprio app e o SDK do Firebase (rede primeiro, cópia guardada se estiver offline).
// Fontes e YouTube vão direto para a rede.
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (url.hostname === 'www.gstatic.com' && url.pathname.startsWith('/firebasejs/')) {
    e.respondWith(
      fetch(e.request)
        .then((res) => { const copy = res.clone(); caches.open(SDK_CACHE).then((c) => c.put(e.request, copy)); return res; })
        .catch(() => caches.match(e.request))
    );
    return;
  }
  if (url.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' })   // sempre confere com o servidor, para a atualização chegar logo
      .then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); return res; })
      .catch(() => caches.match(e.request))
  );
});
