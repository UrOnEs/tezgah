// Keeps a copy of the app on the tablet so it opens without internet.
// A new version downloads in the background and is used the next time the app opens.
const CACHE = 'tezgah-3fc6dbb4c8', FILES = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith('tezgah-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method === 'POST' && e.request.url === new URL('share', location).href) return e.respondWith(receive(e.request));
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});

// "Share → Tezgâh" in another app sends its files here. They wait in their own place until the page picks them up.
async function receive(request) {
  const files = (await request.formData()).getAll('file').filter(f => f.name), box = await caches.open('gelen');
  await Promise.all(files.map((f, i) => box.put(`gelen/${Date.now()}-${i}`, new Response(f, { headers: { 'x-name': encodeURIComponent(f.name) } }))));
  return Response.redirect('./', 303);
}
