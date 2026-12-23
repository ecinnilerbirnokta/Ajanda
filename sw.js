/* Kütüphane hizmet işçisi: uygulama dosyalarını çevrimdışı saklar, _blob/<id> resimlerini sayfadan ister. */
const SURUM = 'ktp-43';
const KABUK = ['./', 'index.html', 'shell.js', 'lib/anthropic.js', 'manifest.webmanifest?v=2', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(SURUM).then(c => c.addAll(KABUK)).then(() => self.skipWaiting())) });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== SURUM).map(k => caches.delete(k)))).then(() => self.clients.claim())) });
async function blobFrom(clientId, id) {
  const list = [];
  const c = clientId && await self.clients.get(clientId); if (c) list.push(c);
  for (const x of await self.clients.matchAll({ type: 'window' })) if (!list.includes(x)) list.push(x);
  for (const cl of list) {
    const r = await new Promise(res => { const ch = new MessageChannel(); const t = setTimeout(() => res(null), 8000); ch.port1.onmessage = e => { clearTimeout(t); res(e.data) }; cl.postMessage({ t: 'blob', id }, [ch.port2]) });
    if (r && r.blob) return r.blob;
  }
  return null;
}
let agYavas = 0; // ağ yavaş kaldıysa sonraki dosyalar bir süre doğrudan önbellekten gelir
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin) return;
  const m = u.pathname.match(/\/_blob\/([^/]+)$/);
  if (m) { e.respondWith(blobFrom(e.clientId, decodeURIComponent(m[1])).then(b => b ? new Response(b, { headers: { 'Content-Type': b.type || 'image/jpeg', 'Cache-Control': 'no-store' } }) : new Response('', { status: 404 }))); return }
  if (e.request.method !== 'GET') return;
  // Önce ağ, olmazsa önbellek (güncellemeler hemen gelsin)
  // Sunucu dosyaları 10 dakika önbellekte tutuyor; yeni sürüm hemen gelsin diye her seferinde sorulur (değişmediyse kısa cevap döner)
  const al = (e.request.mode === 'navigate' || /\.(html|js|json|webmanifest)$/.test(u.pathname) || u.pathname.endsWith('/')) ? fetch(u.href, { cache: 'no-cache', credentials: 'same-origin' }) : fetch(e.request);
  const ag = al.then(r => { if (r.ok && (u.pathname.endsWith('/') || /\.(html|js|json|txt|png|webmanifest|wasm)$/.test(u.pathname))) { const k = r.clone(); caches.open(SURUM).then(c => c.put(e.request, k)) } return r });
  e.waitUntil(ag.catch(() => { }));
  // Bilgisayar yeni açıldığında ağ hazır değilse sayfa beklemez: 2 saniyede cevap gelmezse önbellekteki kopya açılır, yenisi arkada iner.
  e.respondWith((async () => {
    if (Date.now() - agYavas < 15000) { const c = await caches.match(e.request); if (c) return c }
    const z = await Promise.race([ag.catch(() => null), new Promise(r => setTimeout(() => r('zaman'), 2000))]);
    if (z && z !== 'zaman') return z;
    agYavas = Date.now();
    const c = await caches.match(e.request); if (c) return c;
    try { return await ag } catch { return new Response('Çevrimdışı', { status: 503 }) }
  })());
});
