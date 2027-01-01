// Ajanda'nın sayfası bilgisayardan açılır: dosyalar programla gelir, yenileri GitHub deposundan iner. GitHub Pages'e gerek yoktur.
// Adres bilerek eskisi gibi (github.io) bırakıldı: tarayıcı kayıtları (YZ anahtarları, ayarlar, hizmet işçisi, Microsoft girişi) adrese bağlıdır,
// adres değişse hepsi kaybolmuş görünürdü. Yalnız bu adın gösterdiği yer değişir: internet yerine bu programın içindeki sunucu (127.0.0.1).
const { app } = require('electron');
const https = require('https'), crypto = require('crypto'), fs = require('fs'), fsp = fs.promises, path = require('path');

const HOST = 'ecinnilerbirnokta.github.io', KOK = '/Ajanda/', DEPO = 'ecinnilerbirnokta/Ajanda', DAL = 'main';
const API = process.env.AJANDA_API || 'https://api.github.com'; // yalnız denemeler değiştirir
const PAKET = process.env.AJANDA_SITE || path.join(__dirname, 'site'); // paketle.js doldurur
const EV = () => path.join(app.getPath('userData'), 'sayfa'), ANAHTAR = () => path.join(app.getPath('userData'), 'github-anahtar');
const TUR = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', mjs: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json; charset=utf-8', webmanifest: 'application/manifest+json; charset=utf-8', txt: 'text/plain; charset=utf-8', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', svg: 'image/svg+xml', gif: 'image/gif', webp: 'image/webp', wasm: 'application/wasm', woff: 'font/woff', woff2: 'font/woff2', ttf: 'font/ttf', pdf: 'application/pdf', mp3: 'audio/mpeg' };

/* ---------- Hangi dosyalar ---------- */
// Liste: { commit, tarih, dosya: { yol: git özeti } }. Dosyalar özetleriyle saklanır; liste tek seferde değiştiği için sayfa hiç yarım sürümle açılmaz.
const disarida = p => /^(masaustu|deneme|\.github)\//.test(p) || /^(README\.md|\.gitignore|\.nojekyll)$/.test(p);
const ozet = b => crypto.createHash('sha1').update('blob ' + b.length + '\0').update(b).digest('hex');
const listeOku = f => { try { const l = JSON.parse(fs.readFileSync(f, 'utf8')); return l && l.dosya && l.dosya['index.html'] ? l : null } catch { return null } };
let paket = null, paketYol = new Map(), liste = null, acik = false;
function yukle() {
  paket = listeOku(path.join(PAKET, 'liste.json')); paketYol = new Map(Object.entries(paket?.dosya || {}).map(([p, s]) => [s, p]));
  const inen = listeOku(path.join(EV(), 'liste.json'));
  // Program güncellenince içindeki sayfa, daha önce inenden yeni olabilir; yenisi kullanılır. İnen kopyanın dosyası eksikse de programdakine dönülür.
  liste = inen && !(paket && Date.parse(paket.tarih) > Date.parse(inen.tarih)) && Object.values(inen.dosya).every(var_) ? inen : paket;
}
const inenYol = s => path.join(EV(), 'b', s);
const var_ = s => paketYol.has(s) || fs.existsSync(inenYol(s));
const oku = s => fsp.readFile(paketYol.has(s) ? path.join(PAKET, paketYol.get(s)) : inenYol(s));

/* ---------- Sunucu ---------- */
async function cevap(q, r) {
  const son = (k, b, h = {}) => { r.writeHead(k, { 'access-control-allow-origin': '*', 'cache-control': 'no-cache', ...h }); r.end(q.method === 'HEAD' ? undefined : b) };
  try {
    if (q.method !== 'GET' && q.method !== 'HEAD') return son(405, '');
    let p = decodeURIComponent(q.url.split(/[?#]/)[0]);
    if (p + '/' === KOK) return son(301, '', { location: KOK });
    if (!p.startsWith(KOK)) return son(404, '');
    p = p.slice(KOK.length); if (!p || p.endsWith('/')) p += 'index.html';
    const s = Object.hasOwn(liste.dosya, p) ? liste.dosya[p] : null; if (!s) return son(404, '');
    const etag = '"' + s + '"'; if (q.headers['if-none-match'] === etag) return son(304, '', { etag });
    const b = await oku(s); son(200, b, { etag, 'content-type': TUR[path.extname(p).slice(1).toLowerCase()] || 'application/octet-stream', 'content-length': b.length });
  } catch (e) { console.error('sayfa:', e && e.message); if (!r.headersSent) son(500, ''); else r.end() }
}
/* Her açılışta bellekte üretilen, diske yazılmayan sertifika; program yalnız bu adreste ve yalnız bu sertifikaya güvenir */
function sertifika() {
  const { publicKey, privateKey } = crypto.generateKeyPairSync('ec', { namedCurve: 'P-256' });
  const d = (t, ...x) => { const b = Buffer.concat(x.map(y => Buffer.isBuffer(y) ? y : Buffer.from(y))), n = b.length; return Buffer.concat([Buffer.from(n < 128 ? [t, n] : n < 256 ? [t, 0x81, n] : [t, 0x82, n >> 8, n & 255]), b]) };
  const dizi = (...x) => d(0x30, ...x), oid = h => d(6, Buffer.from(h, 'hex')), zaman = ms => d(0x17, new Date(ms).toISOString().replace(/^..|[-:T]|\.\d+/g, ''));
  const ad = dizi(d(0x31, dizi(oid('550403'), d(0x0c, 'Ajanda')))), alg = dizi(oid('2a8648ce3d040302')), no = crypto.randomBytes(16); no[0] = (no[0] & 0x7f) | 0x40;
  const san = d(0xa3, dizi(dizi(oid('551d11'), d(4, dizi(d(0x82, HOST))))));
  const tbs = dizi(d(0xa0, d(2, [2])), d(2, no), alg, ad, dizi(zaman(Date.now() - 864e5), zaman(Date.now() + 365 * 864e5)), ad, publicKey.export({ type: 'spki', format: 'der' }), san);
  const der = dizi(tbs, alg, d(3, [0], crypto.sign('sha256', tbs, privateKey)));
  return { cert: '-----BEGIN CERTIFICATE-----\n' + der.toString('base64').match(/.{1,64}/g).join('\n') + '\n-----END CERTIFICATE-----\n', key: privateKey.export({ type: 'pkcs8', format: 'pem' }), iz: 'sha256/' + crypto.createHash('sha256').update(der).digest('base64') };
}
let iz = '';
// Sunucu açılamazsa adres olduğu gibi kalır: depo herkese açıkken sayfa eskisi gibi internetten gelir
async function baslat() {
  try {
    yukle(); if (!liste) throw new Error('sayfa dosyaları yok');
    const c = sertifika(), s = https.createServer({ cert: c.cert, key: c.key }, cevap); iz = c.iz;
    await new Promise((ok, no) => { s.once('error', no); s.listen(0, '127.0.0.1', ok) }); s.on('error', e => console.error('sunucu:', e.message)); s.unref();
    app.commandLine.appendSwitch('host-resolver-rules', `MAP ${HOST}:443 127.0.0.1:${s.address().port}`); acik = true;
  } catch (e) { console.error('sayfa sunucusu:', e && e.message) }
}
function guven(ses) { if (acik) ses.setCertificateVerifyProc((q, cb) => cb(q.hostname === HOST && q.certificate.fingerprint === iz ? 0 : -3)) }

/* ---------- GitHub anahtarı (depo gizliyken indirmek için; yalnız okur) ---------- */
// Programın içinde durmaz: kullanıcı bir kez yapıştırır, Windows hesabına bağlı şifrelemeyle (DPAPI) saklanır. Sayfa bu anahtarı göremez.
let anahtar = null;
async function anahtarOku() {
  if (anahtar !== null) return anahtar; anahtar = '';
  try { const b = await fsp.readFile(ANAHTAR()), { safeStorage } = require('electron'); if (await safeStorage.isAsyncEncryptionAvailable()) anahtar = (await safeStorage.decryptStringAsync(b)).result } catch (e) { if (e.code !== 'ENOENT') console.error('anahtar:', e.message) }
  return anahtar;
}
async function anahtarYaz(t) {
  t = String(t || '').trim();
  if (!/^github_pat_\w{20,}$/.test(t)) return { ok: false, msg: 'Anahtar "github_pat_" ile başlamalı. GitHub\'da kopyaladığınız yazının tamamını yapıştırın.' };
  const r = await iste(`/repos/${DEPO}/contents/sw.js`, { anahtar: t, ham: true }).catch(() => null);
  if (!r) return { ok: false, msg: 'GitHub\'a ulaşılamadı. İnternet bağlantınızı denetleyin.' };
  if (r.status === 401) return { ok: false, msg: 'GitHub bu anahtarı tanımadı. Yeniden kopyalayıp yapıştırın.' };
  if (!r.ok) return { ok: false, msg: 'Anahtar Ajanda deposunu okuyamıyor. "Only select repositories" altında Ajanda seçili olmalı.' };
  const { safeStorage } = require('electron');
  try { if (!await safeStorage.isAsyncEncryptionAvailable()) throw new Error('şifreleme yok'); const f = ANAHTAR(); await fsp.writeFile(f + '.yeni', await safeStorage.encryptStringAsync(t)); await fsp.rename(f + '.yeni', f) } catch (e) { console.error(e); return { ok: false, msg: 'Anahtar kaydedilemedi: ' + e.message } }
  anahtar = t; etiket = ''; return { ok: true };
}

/* ---------- Sayfanın yeni sürümü ---------- */
async function iste(u, o = {}) {
  const { net } = require('electron'), h = { accept: o.ham ? 'application/vnd.github.raw+json' : 'application/vnd.github+json', 'x-github-api-version': '2022-11-28', 'user-agent': 'Ajanda' };
  const a = o.anahtar ?? await anahtarOku(); if (a) h.authorization = 'Bearer ' + a; if (o.etiket) h['if-none-match'] = o.etiket;
  return net.fetch(API + u, { headers: h, cache: 'no-store', credentials: 'omit', signal: AbortSignal.timeout(120000) });
}
const json = async r => { if (!r.ok) throw Object.assign(new Error('GitHub ' + r.status), { kod: r.status }); return r.json() };
let etiket = '', suruyor = null;
// Dönen: 'yeni' | 'guncel' | 'anahtar' (depo gizli, anahtar yok yahut geçersiz) | 'hata'
const guncelle = () => suruyor ||= (async () => {
  try {
    const r = await iste(`/repos/${DEPO}/branches/${DAL}`, { etiket }); if (r.status === 304) return 'guncel';
    const c = (await json(r)).commit, yeniEtiket = r.headers.get('etag') || '';
    if (c.sha === liste.commit) { etiket = yeniEtiket; return 'guncel' }
    const a = await json(await iste(`/repos/${DEPO}/git/trees/${c.commit.tree.sha}?recursive=1`)); if (a.truncated) throw new Error('dosya listesi eksik geldi');
    const y = { commit: c.sha, tarih: c.commit.committer.date, dosya: Object.fromEntries(a.tree.filter(x => x.type === 'blob' && !disarida(x.path)).map(x => [x.path, x.sha])) };
    for (const p of ['index.html', 'shell.js', 'sw.js']) if (!y.dosya[p]) throw new Error('eksik: ' + p);
    await fsp.mkdir(path.join(EV(), 'b'), { recursive: true });
    for (const s of new Set(Object.values(y.dosya))) if (!var_(s)) {
      const q = await iste(`/repos/${DEPO}/git/blobs/${s}`, { ham: true }); if (!q.ok) await json(q);
      const b = Buffer.from(await q.arrayBuffer()); if (ozet(b) !== s) throw new Error('dosya bozuk indi');
      await fsp.writeFile(inenYol(s) + '.yeni', b); await fsp.rename(inenYol(s) + '.yeni', inenYol(s));
    }
    const sur = (/SURUM\s*=\s*'([^']+)'/.exec(String(await oku(y.dosya['sw.js']))) || [])[1];
    if (!sur || !(await oku(y.dosya['index.html'])).includes('content="' + sur + '"')) throw new Error('sürüm numaraları uyuşmuyor');
    const f = path.join(EV(), 'liste.json'); await fsp.writeFile(f + '.yeni', JSON.stringify(y)); await fsp.rename(f + '.yeni', f);
    const eski = new Set([...Object.values(liste.dosya), ...Object.values(y.dosya)]); liste = y; etiket = yeniEtiket;
    for (const n of await fsp.readdir(path.join(EV(), 'b'))) if (!eski.has(n)) await fsp.rm(path.join(EV(), 'b', n), { force: true }).catch(() => { });
    return 'yeni';
  } catch (e) { console.error('sayfa güncellemesi:', e && e.message); return e.kod === 401 || e.kod === 404 ? 'anahtar' : 'hata' } finally { suruyor = null }
})();

module.exports = { baslat, guven, guncelle, anahtarOku, anahtarYaz, acik: () => acik, commit: () => liste?.commit || '' };
