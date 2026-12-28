// Garde l'application sur l'appareil : elle s'ouvre tout de suite, même sans réseau, et se met à jour seule.
const PREFIXE = 'histoire-art-'; // tes autres applications partagent la même adresse github.io : on ne touche qu'à nos caches
const COQUE = PREFIXE + 'coque-2';
const TOILES = PREFIXE + 'images-1'; // à augmenter seulement si une image change en gardant le même nom
const SUIVIS = ['./', 'app.js', 'data.js', 'manifest.webmanifest']; // relus à chaque ouverture
const FIXES = ['fonts/syne.woff2', 'fonts/hanken.woff2', 'icones/icone-192.png'];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(COQUE).then(c => c.addAll([...SUIVIS, ...FIXES].map(f => new Request(f, { cache: 'no-cache' })))));
});
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith(PREFIXE) && k !== COQUE && k !== TOILES) await caches.delete(k);
  await self.clients.claim();
})()));

// Compare la version gardée avec celle du site. Si elle a changé, garde la nouvelle et prévient la page.
let encours = null;
const verifie = () => encours ||= (async () => {
  try {
    const c = await caches.open(COQUE);
    const neufs = await Promise.all(SUIVIS.map(f => fetch(f, { cache: 'no-cache' })));
    if (neufs.some(r => !r.ok)) return;
    const textes = await Promise.all(neufs.map(r => r.clone().text()));
    const anciens = await Promise.all(SUIVIS.map(async f => (await c.match(f))?.text()));
    for (const f of FIXES) if (!await c.match(f)) await c.add(f);
    if (textes.every((t, i) => t === anciens[i])) return;
    await Promise.all(SUIVIS.map((f, i) => c.put(f, neufs[i])));
    if (anciens.some(Boolean)) for (const p of await self.clients.matchAll({ type: 'window' })) p.postMessage('nouvelle-version');
  } catch { /* pas de réseau : on garde la version actuelle */ } finally { encours = null; }
})();
self.addEventListener('message', e => { if (e.data === 'verifie') e.waitUntil(verifie()); });

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || !u.href.startsWith(self.registration.scope)) return;
  if (e.request.mode === 'navigate') {
    e.respondWith(caches.open(COQUE).then(c => c.match('./')).then(r => r || fetch(e.request)));
  } else if (u.pathname.endsWith('.webp')) {
    e.respondWith(caches.open(TOILES).then(async c => {
      const garde = await c.match(e.request.url); if (garde) return garde;
      const r = await fetch(e.request); if (r.ok) e.waitUntil(c.put(e.request.url, r.clone()));
      return r;
    }));
  } else e.respondWith(caches.open(COQUE).then(c => c.match(e.request.url, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
