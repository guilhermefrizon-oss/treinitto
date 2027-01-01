// Service worker simples: guarda os arquivos do app para abrir offline.
// Ao mudar arquivos, troque a versão para forçar atualização.
const CACHE = 'treinitto-v114';
const SDK_CACHE = 'treinitto-firebase-sdk';   // SDK do Firebase guardado para o login funcionar offline
const BADGES = 'treinitto-emblemas';           // emblemas baixados por js/baixa-emblemas.js; não some quando a versão muda
const FILES = [
  './', 'index.html', 'manifest.json', 'css/style.css',
  'assets/maq/ball.webp', 'assets/maq/barbell.webp', 'assets/maq/bench.webp', 'assets/maq/box.webp', 'assets/maq/cable.webp', 'assets/maq/calf.webp', 'assets/maq/chestpress.webp', 'assets/maq/dip.webp', 'assets/maq/dumbbell.webp', 'assets/maq/ez.webp', 'assets/maq/hack.webp', 'assets/maq/hip.webp', 'assets/maq/hyper.webp', 'assets/maq/incline.webp', 'assets/maq/kettlebell.webp', 'assets/maq/lat.webp', 'assets/maq/legcurl.webp', 'assets/maq/legext.webp', 'assets/maq/legpress.webp', 'assets/maq/pecdeck.webp', 'assets/maq/plate.webp', 'assets/maq/preacher.webp', 'assets/maq/pullup.webp', 'assets/maq/rack.webp', 'assets/maq/row.webp', 'assets/maq/shoulderpress.webp', 'assets/maq/smith.webp', 'assets/maq/treadmill.webp', 'assets/maq/wheel.webp',
  'js/app.js', 'js/muscle-icons.js', 'js/line-icons.js', 'js/content.js', 'js/fichas.js', 'js/data.js', 'js/dialogo.js', 'js/emblema3d.js', 'js/baixa-emblemas.js', 'js/comofazer.js', 'js/game.js', 'js/conquistas.js', 'js/treinitto.js', 'js/abertura.js', 'js/cartao.js', 'js/fotos.js', 'js/firebase-config.js',
  'assets/fonts/nunito-latin-600-normal.woff2', 'assets/fonts/nunito-latin-700-normal.woff2', 'assets/fonts/nunito-latin-800-normal.woff2',
  'assets/fonts/baloo-2-latin-700-normal.woff2', 'assets/fonts/baloo-2-latin-800-normal.woff2',
  'assets/fonts/barlow-condensed-latin-700-normal.woff2',
  'assets/abertura.svg', 'assets/icon.svg', 'assets/icon-app.svg',
  'assets/icons/apple-touch-icon.png', 'assets/icons/icon-192.png', 'assets/icons/icon-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => ![CACHE, SDK_CACHE, BADGES].includes(k)).map((k) => caches.delete(k))))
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
  // Emblemas: a cópia guardada no celular primeiro. Com ?v= é o app baixando: direto da rede.
  if (/\/assets\/badges\/.+\.webp$/.test(url.pathname)) {
    if (url.search) return;
    e.respondWith(
      caches.open(BADGES).then((c) => c.match(e.request.url, { ignoreVary: true })).then((hit) => hit || fetch(e.request))
    );
    return;
  }
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' })   // sempre confere com o servidor, para a atualização chegar logo
      .then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); return res; })
      .catch(() => caches.match(e.request))
  );
});
