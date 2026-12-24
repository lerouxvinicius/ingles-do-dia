const C = 'ingles-v13';
const VOZ = 'ingles-voz-1'; // reconhecimento de voz (40 MB): baixado só quando usado e mantido entre versões. Se mudar algo em voz/, mude este nome
const FILES = ['./', 'index.html', 'app.js', 'lessons.js', 'mic.js', 'pron.js', 'correct.js', 'why.js', 'voz-worker.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
// Versões que ainda não sabiam se atualizar sozinhas: a página aberta é recarregada uma vez.
const OLD = ['ingles-v1', 'ingles-v2', 'ingles-v3', 'ingles-v4', 'ingles-v5'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'}))))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(x => x !== C && x !== VOZ).map(x => caches.delete(x)));
    await self.clients.claim();
    if (keys.some(k => OLD.includes(k))) for (const w of await self.clients.matchAll({type: 'window'})) w.navigate(w.url).catch(() => {}); // sem await: a página espera a ativação terminar
  })());
});
// Rede primeiro, sempre conferindo se o arquivo mudou no servidor; cache quando estiver offline.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (e.request.url.startsWith(new URL('voz/', self.location.href).href)) {
    e.respondWith(caches.open(VOZ).then(async c => (await c.match(e.request)) || fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); e.waitUntil(c.put(e.request, copy).catch(() => {})); } return r; })));
    return;
  }
  const own = new URL(e.request.url).origin === self.location.origin;
  e.respondWith((own ? fetch(e.request, {cache: 'no-cache'}) : fetch(e.request)).then(r => { const copy = r.clone(); caches.open(C).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request)));
});
