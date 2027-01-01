/* Masaüstü programı sayfayı bilgisayardan açıyor mu, yenisini indiriyor mu. calistir.js'e girmez; Electron ister, elle koşulur:
   cd masaustu && npm ci && node node_modules/electron/install.js && node paketle.js && cd ../deneme && xvfb-run -a node sayfa.js
   GitHub taklittir, program internete çıkamaz. ESKI=eski masaustu klasörü verilirse önce o program gerçek github.io adresiyle
   (internetle) açılır, sonra aynı kayıtlarla yenisine geçilir. EXE=derlenmiş program verilirse o denenir. RESIM=klasör verilirse görüntüler oraya yazılır. */
const { _electron } = require('playwright'), fs = require('fs'), os = require('os'), path = require('path'), http = require('http'), crypto = require('crypto'), assert = require('assert');
const M = path.join(__dirname, '..', 'masaustu'), EL = require(path.join(M, 'node_modules/electron')), SITE = path.join(M, 'site'), ADRES = 'https://ecinnilerbirnokta.github.io/Ajanda/', RESIM = process.env.RESIM;
const bekle = ms => new Promise(r => setTimeout(r, ms)), tamam = t => console.log('✓ ' + t), sha = b => crypto.createHash('sha1').update('blob ' + b.length + '\0').update(b).digest('hex');
const olsun = async (f, ad, sure = 30000) => { const t = Date.now(); while (Date.now() - t < sure) { try { const x = await f(); if (x) return x } catch { } await bekle(200) } throw new Error('olmadı: ' + ad) };
(async () => {
  const veri = fs.mkdtempSync(path.join(os.tmpdir(), 'veri-')), L = JSON.parse(fs.readFileSync(path.join(SITE, 'liste.json')));
  const eskiSur = /SURUM = '([^']+)'/.exec(fs.readFileSync(path.join(SITE, 'sw.js'), 'utf8'))[1], yeniSur = 'ktp-99999';
  // Taklit GitHub: anahtar isteyen gizli depo
  const D = { commit: L.commit, tarih: L.tarih, dosya: { ...L.dosya }, ek: {}, gizli: false, bozuk: false, istek: [] }, AN = 'github_pat_' + 'a'.repeat(40);
  const api = http.createServer((q, r) => {
    D.istek.push(q.url); const js = o => { r.setHeader('content-type', 'application/json'); r.end(JSON.stringify(o)) };
    if (q.headers.authorization && q.headers.authorization !== 'Bearer ' + AN) { r.statusCode = 401; return js({}) }
    if (D.gizli && !q.headers.authorization) { r.statusCode = 404; return js({}) }
    if (q.url.includes('/branches/main')) return js({ commit: { sha: D.commit, commit: { tree: { sha: 'agac' }, committer: { date: D.tarih } } } });
    if (q.url.includes('/git/trees/')) return js({ tree: [...Object.entries(D.dosya).map(([p, s]) => ({ path: p, sha: s, type: 'blob' })), { path: 'masaustu/main.js', sha: 'x', type: 'blob' }] });
    const b = q.url.match(/\/git\/blobs\/(\w+)/); if (b && D.ek[b[1]]) return r.end(D.bozuk ? 'bozuk' : D.ek[b[1]]);
    if (q.url.includes('/contents/sw.js')) return r.end('x'); r.statusCode = 404; js({});
  }).listen(0, '127.0.0.1'); await new Promise(r => api.once('listening', r));
  const ortam = { ...process.env, NODE_OPTIONS: '', AJANDA_VERI: veri, AJANDA_API: 'http://127.0.0.1:' + api.address().port }; for (const k of Object.keys(ortam)) if (/proxy/i.test(k)) delete ortam[k];
  const ac = async () => { const a = await _electron.launch({ executablePath: process.env.EXE || EL, args: ['--no-sandbox', ...(process.env.EXE ? [] : [M]), '--baslangic'], env: ortam }); a.process().stderr.on('data', d => { if (/sayfa|anahtar|sunucu/.test(d)) console.log('   ' + String(d).trim().slice(0, 200)) }); const p = await olsun(() => a.windows().find(w => w.url().startsWith(ADRES)), 'sayfa açılması'); await olsun(() => p.evaluate(() => !!window.ayarlarAc && !!document.getElementById('ktpSet')), 'uygulama'); return [a, p] };
  const surum = p => p.evaluate(() => document.querySelector('meta[name=ktp-surum]').content), izBirak = p => p.evaluate(() => new Promise(r => { localStorage.setItem('deneme.iz', 'duruyor'); const q = indexedDB.open('deneme-iz', 1); q.onupgradeneeded = () => q.result.createObjectStore('a').put('duruyor', 1); q.onsuccess = () => { q.result.close(); r() } }));
  const izOku = p => p.evaluate(() => new Promise(r => { const q = indexedDB.open('deneme-iz', 1); q.onupgradeneeded = () => q.transaction.abort(); q.onerror = () => r('yok'); q.onsuccess = () => { const g = q.result.transaction('a').objectStore('a').get(1); g.onsuccess = () => { q.result.close(); r(localStorage.getItem('deneme.iz') + '/' + g.result) } } }));
  let a, p;
  if (process.env.ESKI) {
    a = await _electron.launch({ executablePath: EL, args: ['--no-sandbox', '--ignore-certificate-errors', process.env.ESKI, '--baslangic'], env: { ...process.env, NODE_OPTIONS: '', AJANDA_VERI: veri } });
    p = await olsun(() => a.windows().find(w => w.url().startsWith(ADRES)), 'eski program', 60000); await olsun(() => p.evaluate(() => !!navigator.serviceWorker.controller), 'eski hizmet işçisi', 60000);
    await izBirak(p); tamam('eski program internetten açıldı, kayıt bırakıldı (' + await surum(p) + ')'); await bekle(1500); await a.close();
  }
  [a, p] = await ac(); if (!process.env.ESKI) await izBirak(p); else { assert.equal(await izOku(p), 'duruyor/duruyor'); tamam('yeni programda eski tarayıcı kayıtları duruyor') }
  await olsun(() => p.evaluate(() => !!navigator.serviceWorker.controller), 'hizmet işçisi');
  assert.equal(await surum(p), eskiSur); const c = await p.evaluate(async () => { const o = {}; for (const u of ['index.html', 'ocr/worker.min.js', 'yok.js', 'st/index.json']) { const r = await fetch(u, { cache: 'reload' }); o[u] = [r.status, r.headers.get('content-type')] } return o });
  assert.equal(c['ocr/worker.min.js'][0], 200); assert.equal(c['st/index.json'][0], 200); assert.equal(c['yok.js'][0], 404); tamam('internetsiz açılır, bütün dosyalar yerinde (' + eskiSur + ')');
  await p.evaluate(() => caches.keys().then(k => Promise.all(k.map(x => caches.delete(x))))); await p.reload(); await olsun(() => p.evaluate(() => !!window.ayarlarAc), 'önbelleksiz açılış'); tamam('tarayıcı önbelleği silinse de açılır');
  if (RESIM) await p.screenshot({ path: path.join(RESIM, 'sayfa.png') });
  // Yeni sürüm
  const koy = (yol, t) => { const b = Buffer.from(t), s = sha(b); D.ek[s] = b; D.dosya[yol] = s }, cek = yol => fs.readFileSync(path.join(SITE, yol), 'utf8');
  koy('sw.js', cek('sw.js').replace(`'${eskiSur}'`, `'${yeniSur}'`)); koy('index.html', cek('index.html').replace(`content="${eskiSur}"`, `content="${yeniSur}"`)); D.commit = 'b'.repeat(40); D.tarih = new Date().toISOString();
  const modul = `process.getBuiltinModule('module').createRequire(app.getAppPath() + '/main.js')('./sayfa.js')`, S = k => a.evaluate(({ app }, k) => eval(k), k.replace(/\$/g, modul));
  D.bozuk = true; assert.equal(await S('$.guncelle()'), 'hata'); assert.equal(await S('$.commit()'), L.commit); tamam('bozuk inen dosya kullanılmaz, eski sürüm kalır'); D.bozuk = false;
  D.gizli = true; assert.equal(await S('$.guncelle()'), 'anahtar'); tamam('depo gizlenince anahtar istenir, sayfa çalışır');
  assert.equal((await S(`$.anahtarYaz('ghp_x')`)).ok, false); assert.equal((await S(`$.anahtarYaz('github_pat_${'z'.repeat(40)}')`)).ok, false); const k = await S(`$.anahtarYaz('${AN}')`);
  if (!k.ok && process.platform === 'linux') { console.log('   (bu makinede şifreli saklama yok: ' + k.msg + ')'); D.gizli = false } else { assert(k.ok); assert(!fs.readFileSync(path.join(veri, 'github-anahtar')).includes(AN)); tamam('anahtar şifreli saklanır, yanlışı kabul edilmez') }
  D.istek = []; assert.equal(await S('$.guncelle()'), 'yeni'); assert.equal(D.istek.filter(x => x.includes('/blobs/')).length, 2); tamam('yalnız değişen iki dosya iner');
  await p.evaluate(() => window.ktpSurumBak()); await olsun(async () => await surum(p) === yeniSur, 'sayfanın yenilenmesi'); tamam('açık sayfa kendiliğinden yeni sürüme geçer');
  await a.close(); [a, p] = await ac(); assert.equal(await surum(p), yeniSur); assert.equal(await izOku(p), 'duruyor/duruyor'); tamam('yeniden açılınca yeni sürüm ve kayıtlar durur'); await a.close();
  api.close(); console.log('Hepsi geçti'); process.exit(0);
})().catch(e => { console.error('✗', e); process.exit(1) });
