/* Kütüphane hizmet işçisi: uygulama dosyalarını çevrimdışı saklar, _blob/<id> resimlerini sayfadan ister. */
const SURUM = 'ktp-266';
const KABUK = ['./', 'index.html', 'shell.js', 'lib/anthropic.js', 'lib/logolar.js', 'lib/fihrist_kanon.js', 'lib/ingilizce-sik.txt', 'lib/farsca-sik.txt', 'lib/yds-en.json', 'lib/yds-en-okuma.json', 'manifest.webmanifest?v=2', 'icon-192.png', 'icon-512.png', 'resim/gul.png'];
const RESIM = 'resim-1'; // galerinin resimleri: bir kez iner, sürüm değişince silinmez (yalnız ktp-<no> önbellekleri silinir; doğal sesin modeli de böylece kalır)
/* Sürüm asla geriye gitmez (kullanıcı: "bir anda eski haline döndü"): sunucunun ara belleği bir süre eski sw.js verirse daha eski sürüm kurulmaz; dosyalar sürüme özel adresle alınır ve index.html'in sürümü denetlenir. */
const surNo = k => +((/^ktp-(\d+)$/.exec(k) || [])[1] || 0);
self.addEventListener('install', e => { e.waitUntil((async () => {
  const ks = await caches.keys(); if (ks.some(k => surNo(k) > surNo(SURUM))) throw new Error('daha yeni sürüm kurulu; eski sürüm kurulmaz');
  const c = await caches.open(SURUM);
  await Promise.all(KABUK.map(async u => { const r = await fetch(u + (u.includes('?') ? '&' : '?') + 'sv=' + SURUM, { cache: 'reload' }); if (!r.ok) throw new Error('alınamadı: ' + u); await c.put(u, r) }));
  const ix = await (await c.match('index.html')).text(); if (!ix.includes('content="' + SURUM + '"')) { await caches.delete(SURUM); throw new Error('sunucu henüz eski index.html veriyor') }
  await self.skipWaiting() })()) });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => surNo(k) && k !== SURUM).map(k => caches.delete(k)))).then(() => self.clients.claim()).then(() => { setTimeout(eskiyiYenile, 300) })) });
// Not: eskiyiYenile etkinleşme beklenirken çağrılmaz; yeni sayfa isteği etkinleşmenin bitmesini beklediği için kilitlenirdi.
/* Yeni sürüm etkinleşince açık pencerelere haber verilir. Cevap vermeyen pencere eski koddadır (sürüm denetimi bozuk olan eski kopya): kendiliğinden yeniden yüklenir. */
async function eskiyiYenile() {
  const cs = await self.clients.matchAll({ type: 'window' });
  await Promise.all(cs.map(async c => {
    const ok = await new Promise(res => { const ch = new MessageChannel(); const t = setTimeout(() => res(false), 4000); ch.port1.onmessage = () => { clearTimeout(t); res(true) }; try { c.postMessage({ t: 'surum', v: SURUM }, [ch.port2]) } catch { res(false) } });
    if (!ok) { try { const u = new URL(c.url); u.hash = ''; u.searchParams.set('y', SURUM); await c.navigate(u.href) } catch { } }
  }));
}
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
  if (/\/resim\/(k\/)?[a-z0-9-]+\.jpg$/.test(u.pathname)) { e.respondWith((async () => { const o = await caches.open(RESIM), c = await o.match(u.href); if (c) return c; const r = await fetch(e.request); if (r.status === 200) o.put(u.href, r.clone()).catch(() => { }); return r })()); return }
  // Sürüm denetimi (sw.js) her zaman ağdan
  if (u.pathname.endsWith('/sw.js')) return;
  // Sunucu dosyaları 10 dakika önbellekte tutuyor; yeni sürüm hemen gelsin diye ağdan her seferinde sorulur (değişmediyse kısa cevap döner)
  const al = (e.request.mode === 'navigate' || /\.(html|js|json|webmanifest)$/.test(u.pathname) || u.pathname.endsWith('/')) ? fetch(u.href, { cache: 'no-cache', credentials: 'same-origin' }) : fetch(e.request);
  const ag = al.then(async r => { if (r.ok && (u.pathname.endsWith('/') || /\.(html|js|json|txt|png|webmanifest|wasm)$/.test(u.pathname))) { const k = r.clone(); try { await (await caches.open(SURUM)).put(e.request, k) } catch { } } return r });
  e.waitUntil(ag.catch(() => { }));
  // Olabilecek en hızlı açılış: önbellekte kopya varsa ağ hiç beklenmez, kopya hemen açılır; yenisi arkada iner ve önbelleğe yazılır.
  // Yeni sürüm 5 dakikalık denetimle fark edilip sayfa kendiliğinden yenilenir. Elle yenileme (Ctrl+R) ve o yenileme önce ağa sorar.
  const elle = e.request.cache === 'reload' || e.request.cache === 'no-cache' || e.request.cache === 'no-store';
  e.respondWith((async () => {
    if (!elle || Date.now() - agYavas < 15000) { const c = await caches.match(e.request); if (c) return c }
    const z = await Promise.race([ag.catch(() => null), new Promise(r => setTimeout(() => r('zaman'), 2000))]);
    if (z && z !== 'zaman') return z;
    agYavas = Date.now();
    const c = await caches.match(e.request); if (c) return c;
    try { return await ag } catch { return new Response('Çevrimdışı', { status: 503 }) }
  })());
});
