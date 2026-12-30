/* Arca dei Colori — funzionamento senza connessione.
   Alla prima visita mette da parte tutti i file dell'app e i caratteri: da lì in poi l'app si apre anche offline.
   Quando c'è rete i file si aggiornano da soli in sottofondo, e all'apertura successiva si vede la versione nuova. */
const CACHE = 'arca-dei-colori-v3';
const CORE = [
  './', 'index.html', 'manifest.webmanifest', 'css/style.css',
  'js/util.js', 'js/icons.js', 'js/regions.js', 'js/brushes.js', 'js/fills.js', 'js/engine.js', 'js/numeri.js', 'js/artkit.js', 'js/catalogo.js', 'js/stili.js',
  'js/drawings-1.js', 'js/drawings-2.js', 'js/drawings-3.js', 'js/drawings-4.js', 'js/ui.js', 'js/gallery.js', 'js/install.js', 'js/app.js',
  'icons/icon.svg', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'
].concat([
  /* stili:inizio */
  'js/soggetti.js',
  'js/stili/botanica.js',
  'js/stili/realistico.js',
  'js/stili/artnouveau.js',
  'js/stili/bibbia.js',
  'js/stili/chibi.js',
  'js/stili/cozy.js',
  'js/stili/cute.js',
  'js/stili/fantasy.js',
  'js/stili/floreale.js',
  'js/stili/geometrici.js',
  'js/stili/grigi.js',
  'js/stili/kawaii.js',
  'js/stili/mandala.js',
  'js/stili/mosaico.js',
  'js/stili/natale.js',
  'js/stili/numeri.js',
  'js/stili/paesaggi.js',
  'js/stili/pasqua.js',
  'js/stili/popart.js',
  /* stili:fine */
]);
const FONT_CSS = 'https://fonts.googleapis.com/css2?family=Alegreya+Sans:wght@400;500;700&family=Marcellus&display=swap';
/* sul computer di sviluppo conta sempre il file appena modificato: la copia messa da parte serve solo se il server è spento */
const LOCAL = ['localhost', '127.0.0.1', '[::1]'].includes(self.location.hostname);
const isFont = (url) => /(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);

/* i caratteri arrivano da Google Fonts: qui si scaricano una volta e restano sul dispositivo */
async function cacheFonts(c) {
  const res = await fetch(FONT_CSS);
  if (!res.ok) return;
  const css = await res.clone().text();
  await c.put(FONT_CSS, res);
  const all = [], latin = [];
  css.replace(/(?:\/\*\s*([\w-]+)\s*\*\/\s*)?@font-face\s*\{[^}]*?url\((https:\/\/[^)]+)\)[^}]*\}/g, (m, subset, u) => {
    all.push(u);
    if (subset === 'latin' || subset === 'latin-ext') latin.push(u);
    return m;
  });
  await Promise.all((latin.length ? latin : all).map((u) => fetch(u).then((r) => (r.ok ? c.put(u, r) : null)).catch(() => null)));
}

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then(async (c) => {
    await c.addAll(CORE.map((u) => new Request(u, { cache: 'reload' })));
    await cacheFonts(c).catch(() => {});
    await self.skipWaiting();
  }));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const same = url.origin === self.location.origin;
  const font = !same && isFont(url);
  if (!same && !font) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const key = same ? url.origin + url.pathname : req.url;
    let hit = await c.match(key, { ignoreVary: true });
    if (!hit && same && req.mode === 'navigate') hit = await c.match('index.html');
    const fresh = fetch(font ? new Request(req.url, { mode: 'cors', credentials: 'omit' }) : req).then((res) => {
      if (res && res.ok) c.put(key, res.clone()).catch(() => {});
      return res;
    });
    if (hit && !LOCAL) { e.waitUntil(fresh.catch(() => {})); return hit; }
    try { return await fresh; } catch (err) { if (hit) return hit; throw err; }
  })());
});
