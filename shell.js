/* Kütüphane, bağımsız sürüm: Claude artifact ortamının yerine geçen katman.
   Veriler kullanıcının seçtiği kütüphane klasöründe (OneDrive/e-Kütüphane) _Kutuphane/ altında dosya olarak durur.
   Uygulama kodu window.claude.use(...) ile aynı arayüzü görür: db, assets, sample, downloads, dictation, desktop. */
(() => {
'use strict';
window.KTP_STANDALONE = true;
const VERI = '_Kutuphane/veri', DOSYA = '_Kutuphane/dosya';
const BIG = new Set(['items', 'cats', 'meta', 'cop']);           // tek dosyada tutulan koleksiyonlar
const LS = (k, v) => { try { if (v === undefined) return localStorage.getItem(k) || ''; localStorage.setItem(k, v) } catch { return '' } };
try { localStorage.setItem('kutuphane.kok', '@') } catch { }  // dskPath('x') → '@/x'

/* ---------- IndexedDB: önbellek, klasör tutamağı, dosya kopyaları ---------- */
const idb = (() => {
  let p;
  const open = () => p || (p = new Promise((res, rej) => {
    const r = indexedDB.open('kutuphane', 1);
    r.onupgradeneeded = () => { r.result.createObjectStore('kv'); r.result.createObjectStore('blob') };
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  }));
  const run = async (st, mode, fn) => { const d = await open(); return new Promise((res, rej) => { const t = d.transaction(st, mode); const q = fn(t.objectStore(st)); t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error) }) };
  return { get: (st, k) => run(st, 'readonly', s => s.get(k)), set: (st, k, v) => run(st, 'readwrite', s => s.put(v, k)), del: (st, k) => run(st, 'readwrite', s => s.delete(k)) };
})();

/* ---------- Kütüphane klasörü (File System Access API) ---------- */
const ROOT = { h: null, ok: false, name: '', waiters: [] };
const okNow = () => { ROOT.ok = true; ROOT.waiters.splice(0).forEach(f => f()); window.dispatchEvent(new Event('ktp-root')) };
const rootReady = () => ROOT.ok ? Promise.resolve() : new Promise(r => ROOT.waiters.push(r));
const AM = window.ajandaMasaustu || null;
async function rootInit() {
  if (AM) { const n = await AM.rootName(); if (n) { ROOT.h = { name: n, kind: 'directory' }; ROOT.name = n; okNow() } return }
  if (window.KTP_TEST_OPFS) { ROOT.h = await navigator.storage.getDirectory(); ROOT.name = 'test'; okNow(); return }
  try { ROOT.h = await idb.get('kv', 'root') } catch { }
  if (!ROOT.h) return;
  ROOT.name = ROOT.h.name;
  try { if ((await ROOT.h.queryPermission({ mode: 'readwrite' })) === 'granted') okNow() } catch { }
}
async function rootPick() {
  if (AM) { const n = await AM.pickRoot(); if (!n) throw Object.assign(new Error('iptal'), { name: 'AbortError' }); ROOT.h = { name: n, kind: 'directory' }; ROOT.name = n; okNow(); return }
  const h = await window.showDirectoryPicker({ id: 'ekutuphane', mode: 'readwrite', startIn: 'documents' });
  await idb.set('kv', 'root', h); ROOT.h = h; ROOT.name = h.name; okNow();
}
async function rootAsk() { if (!ROOT.h || AM) return rootPick(); if ((await ROOT.h.requestPermission({ mode: 'readwrite' })) === 'granted') okNow() }

const parts = p => String(p || '').replace(/\\/g, '/').replace(/^@\/?/, '').replace(/^~\/OneDrive\/e-Kütüphane\/?/, '').split('/').filter(x => x && x !== '.');
async function dirOf(ps, create) { let d = ROOT.h; for (const x of ps) d = await d.getDirectoryHandle(x, { create: !!create }); return d }
async function handle(p) { const ps = parts(p); if (!ps.length) return ROOT.h; const d = await dirOf(ps.slice(0, -1)); const n = ps[ps.length - 1]; try { return await d.getFileHandle(n) } catch (e) { if (e.name === 'TypeMismatchError') return d.getDirectoryHandle(n); throw e } }
const FS = {
  async exists(p) { try { await handle(p); return true } catch { return false } },
  async stat(p) { const h = await handle(p); if (h.kind === 'file') { const f = await h.getFile(); return { size: f.size, mtimeMs: f.lastModified, isFile: true, isDirectory: false } } return { size: 0, isFile: false, isDirectory: true } },
  async readFile(p, enc) { const f = await (await handle(p)).getFile(); return enc ? f.text() : new Uint8Array(await f.arrayBuffer()) },
  async file(p) { return (await handle(p)).getFile() },
  async writeFile(p, data) { const ps = parts(p); const d = await dirOf(ps.slice(0, -1), true); const fh = await d.getFileHandle(ps[ps.length - 1], { create: true }); const w = await fh.createWritable(); await w.write(data); await w.close() },
  async mkdir(p) { await dirOf(parts(p), true) },
  async readdir(p) { const d = await dirOf(parts(p)); const out = []; for await (const [name, h] of d.entries()) out.push({ name, isFile: h.kind === 'file', isDirectory: h.kind === 'directory' }); return out },
  async rm(p, o = {}) { const ps = parts(p); try { const d = await dirOf(ps.slice(0, -1)); await d.removeEntry(ps[ps.length - 1], { recursive: true }) } catch (e) { if (!o.force) throw e } },
  async rename(a, b) {
    const h = await handle(a), pb = parts(b), nd = await dirOf(pb.slice(0, -1), true), nn = pb[pb.length - 1];
    if (h.move) { try { await h.move(nd, nn); return } catch (e) { if (e.name !== 'NotSupportedError' && e.name !== 'TypeError') throw e } }
    const copy = async (src, dst, name) => {
      if (src.kind === 'file') { const fh = await dst.getFileHandle(name, { create: true }); const w = await fh.createWritable(); await w.write(await src.getFile()); await w.close(); return }
      const sub = await dst.getDirectoryHandle(name, { create: true }); for await (const [n, c] of src.entries()) await copy(c, sub, n);
    };
    await copy(h, nd, nn); await FS.rm(a);
  },
};
/* Ajanda Masaüstü (Windows programı): klasöre izin sormadan doğrudan erişim */
if (AM) {
  const u8 = async b => typeof b === 'string' ? new TextEncoder().encode(b) : b instanceof Blob ? new Uint8Array(await b.arrayBuffer()) : b instanceof ArrayBuffer ? new Uint8Array(b) : ArrayBuffer.isView(b) ? new Uint8Array(b.buffer, b.byteOffset, b.byteLength) : new TextEncoder().encode(String(b ?? ''));
  Object.assign(FS, {
    exists: p => AM.fs('exists', parts(p)),
    stat: p => AM.fs('stat', parts(p)),
    async readFile(p, enc) { const b = await AM.fs('read', parts(p)); return enc ? new TextDecoder().decode(b) : b },
    async file(p) { const ps = parts(p), r = await AM.fs('readf', ps), n = ps[ps.length - 1]; return new File([r.data], n, { type: /\.(png|webp|jpe?g|pdf)$/i.test(n) ? guessType(n) : '', lastModified: r.mtime }) },
    async writeFile(p, data) { return AM.fs('write', parts(p), await u8(data)) },
    mkdir: p => AM.fs('mkdir', parts(p)),
    readdir: p => AM.fs('readdir', parts(p)),
    async rm(p, o = {}) { try { await AM.fs('rm', parts(p)) } catch (e) { if (!o.force) throw e } },
    rename: (a, b) => AM.fs('rename', parts(a), parts(b)),
  });
}

/* ---------- Veritabanı: bellek + IndexedDB önbelleği + klasördeki JSON dosyaları ---------- */
const MEM = {}, SUBS = {}, LOADED = {}, MT = {}, TIMERS = {};
const col = c => MEM[c] || (MEM[c] = new Map());
const live = c => [...col(c).entries()].filter(([, d]) => !d._d);
function emit(c) { const docs = live(c).map(([id, d]) => ({ id, exists: true, data: () => strip(d) })); const snap = { docs, metadata: { fromCache: !LOADED[c] } }; (SUBS[c] || []).forEach(f => { try { f(snap) } catch (e) { console.error(e) } }) }
const strip = d => { const { _u, _d, ...r } = d; return JSON.parse(JSON.stringify(r)) };
const stamp = d => d._u || d.u || 0;
function merge(c, obj) { let ch = false; const m = col(c); for (const [id, d] of Object.entries(obj || {})) { const o = m.get(id); if (!o || stamp(d) > stamp(o)) { m.set(id, d); ch = true } } return ch }
const bigPath = c => VERI + '/' + c + '.json', docPath = (c, id) => VERI + '/' + c + '/' + encodeURIComponent(id) + '.json';
async function loadBig(c) {
  try { const cached = await idb.get('kv', 'col:' + c); if (cached) merge(c, cached) } catch { }
  emit(c);
  await rootReady();
  await pullBig(c, true);
}
async function pullBig(c, first) {
  try {
    const f = await FS.file(bigPath(c));
    if (!first && f.lastModified === MT[c]) return;
    const txt = await f.text(); MT[c] = f.lastModified;
    const ch = merge(c, JSON.parse(txt || '{}'));
    LOADED[c] = true; if (ch || first) { emit(c); cacheBig(c) }
    // bellekte dosyada olmayan yeni kayıt varsa yaz
    if (first) { const obj = JSON.parse(txt || '{}'); if ([...col(c).entries()].some(([id, d]) => !obj[id] || stamp(obj[id]) < stamp(d))) schedule(c) }
  } catch (e) {
    if (e.name === 'NotFoundError') { LOADED[c] = true; emit(c); if (col(c).size) schedule(c) }
    else console.warn('okuma', c, e);
  }
}
const cacheBig = c => idb.set('kv', 'col:' + c, Object.fromEntries(col(c))).catch(() => { });
function schedule(c) { clearTimeout(TIMERS[c]); TIMERS[c] = setTimeout(() => flushBig(c), 1200) }
const writing = {};
async function flushBig(c) {
  if (!ROOT.ok) return; if (writing[c]) { schedule(c); return } writing[c] = true;
  try {
    try { const f = await FS.file(bigPath(c)); await dailyBackup(c, f); if (f.lastModified !== MT[c]) { if (merge(c, JSON.parse((await f.text()) || '{}'))) emit(c) } } catch { }
    await FS.writeFile(bigPath(c), JSON.stringify(Object.fromEntries(col(c))));
    try { MT[c] = (await FS.file(bigPath(c))).lastModified } catch { }
    setState('');
  } catch (e) { console.warn('yazma', c, e); setState('Kaydedilemedi: ' + (e.message || e.name)); schedule(c) }
  finally { writing[c] = false }
}
// Günlük yedek: her koleksiyonun o günkü ilk hali _Kutuphane/yedek/<koleksiyon>-YYYY-AA-GG.json; son 30 gün tutulur
const YEDEK = '_Kutuphane/yedek';
async function dailyBackup(c, f) {
  const d = new Date(), day = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  if (LS('kutuphane.yedek.' + c) === day) return;
  const name = YEDEK + '/' + c + '-' + day + '.json';
  if (!(await FS.exists(name))) await FS.writeFile(name, f);
  LS('kutuphane.yedek.' + c, day);
  try { const old = (await FS.readdir(YEDEK)).filter(e => e.isFile && e.name.startsWith(c + '-')).map(e => e.name).sort(); for (const n of old.slice(0, Math.max(0, old.length - 30))) await FS.rm(YEDEK + '/' + n, { force: true }) } catch { }
}
async function getDoc(c, id) {
  if (BIG.has(c)) return col(c).get(id);
  let d = col(c).get(id);
  if (ROOT.ok) { try { const r = JSON.parse(await FS.readFile(docPath(c, id), 'utf8')); if (!d || stamp(r) >= stamp(d)) d = r; col(c).set(id, d) } catch { } }
  if (!d) { try { d = await idb.get('kv', 'doc:' + c + '/' + id); if (d) col(c).set(id, d) } catch { } }
  return d;
}
async function setDoc(c, id, data, del) {
  const d = del ? { _d: 1, _u: Date.now() } : { ...JSON.parse(JSON.stringify(data)), _u: Date.now() };
  col(c).set(id, d);
  if (c === 'ann') mdQueue(id); else if (c === 'items' && data) { if (data.s === 'kutuphane') mdQueue(id); else if (data.s === 'iktibas' && data.f?.kitap) mdQueue(data.f.kitap) }
  if (BIG.has(c)) { cacheBig(c); schedule(c); emit(c); return }
  idb.set('kv', 'doc:' + c + '/' + id, d).catch(() => { });
  if (!ROOT.ok) { pending.add(c + '\n' + id); return }
  await FS.writeFile(docPath(c, id), JSON.stringify(d));
}
const pending = new Set(), mdQ = new Set(); let mdT = null;
function mdQueue(id) { mdQ.add(id); clearTimeout(mdT); mdT = setTimeout(async () => { if (!ROOT.ok) return; for (const x of [...mdQ]) { mdQ.delete(x); try { await window.ktpNotesMd?.(x) } catch (e) { console.warn('md', e) } } }, 2500) }
async function flushPending() { for (const k of [...pending]) { const [c, id] = k.split('\n'); const d = col(c).get(id); if (d) { try { await FS.writeFile(docPath(c, id), JSON.stringify(d)); pending.delete(k) } catch { } } } }
const db = {
  collection(c) {
    return {
      doc(id) {
        return {
          async get() { const d = await getDoc(c, id); return { id, exists: !!(d && !d._d), data: () => d && !d._d ? strip(d) : undefined } },
          set(data) { return setDoc(c, id, data) },
          delete() { return setDoc(c, id, null, true) },
        }
      },
      onSnapshot(cb, err) { (SUBS[c] = SUBS[c] || []).push(cb); if (!loadStarted[c]) { loadStarted[c] = true; loadBig(c).catch(e => err && err(e)) } else emit(c); return () => { SUBS[c] = SUBS[c].filter(f => f !== cb) } },
    }
  },
};
const loadStarted = {};
// Başka cihazdan (OneDrive) gelen değişiklikler
setInterval(() => { if (ROOT.ok && document.visibilityState === 'visible') for (const c of BIG) if (LOADED[c]) pullBig(c) }, 20000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && ROOT.ok) for (const c of BIG) if (LOADED[c]) pullBig(c); else if (document.visibilityState === 'hidden') for (const c of BIG) if (TIMERS[c]) { clearTimeout(TIMERS[c]); flushBig(c) } });
window.addEventListener('ktp-root', () => flushPending());

/* ---------- Dosyalar (resimler): _Kutuphane/dosya/<id> ---------- */
const rid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
async function blobGet(id) {
  let b = null; try { b = await idb.get('blob', id) } catch { }
  if (b) return b;
  if (!ROOT.ok) return null;
  try { const f = await FS.file(DOSYA + '/' + id); b = new Blob([await f.arrayBuffer()], { type: f.type || guessType(id) }); idb.set('blob', id, b).catch(() => { }); return b } catch { return null }
}
const guessType = n => /\.png$/i.test(n) ? 'image/png' : /\.webp$/i.test(n) ? 'image/webp' : /\.pdf$/i.test(n) ? 'application/pdf' : 'image/jpeg';
const assets = {
  oku: id => blobGet(id),
  async upload(file) {
    const ext = (file.name && /\.[a-z0-9]{2,5}$/i.exec(file.name)?.[0]) || (file.type === 'image/png' ? '.png' : file.type === 'application/pdf' ? '.pdf' : '.jpg');
    const id = rid() + ext.toLowerCase();
    await idb.set('blob', id, file);
    if (ROOT.ok) await FS.writeFile(DOSYA + '/' + id, file);
    return { id, size: file.size, contentType: file.type };
  },
};
// Hizmet işçisi _blob/<id> isteklerini buraya sorar
navigator.serviceWorker?.addEventListener('message', async e => {
  if (e.data?.t !== 'blob') return; const b = await blobGet(e.data.id); e.ports[0]?.postMessage(b ? { blob: b } : { none: 1 });
});

/* ---------- Claude (kendi API anahtarıyla) ---------- */
async function sample(prompt, o = {}) {
  const key = LS('kutuphane.ai.claude.key'); const model = LS('kutuphane.ai.claude.m') || 'claude-opus-5-6';
  if (!key) { const e = new Error('Claude anahtarı girilmemiş. Ayarlar > Anahtarlar’dan girin.'); e.code = 'not_granted'; window.aiKeys?.(); throw e }
  const content = [];
  for (const im of o.images || []) { const b64 = await blobB64(im); content.push({ type: 'image', source: { type: 'base64', media_type: im.type || 'image/jpeg', data: b64 } }) }
  content.push({ type: 'text', text: String(prompt) });
  const client = new window.Anthropic({ apiKey: key, dangerouslyAllowBrowser: true });
  try {
    const stream = client.messages.stream({ model, max_tokens: 32000, output_config: { effort: 'low' }, messages: [{ role: 'user', content }] }, { signal: o.signal });
    let text = '';
    stream.on('text', d => { text += d; o.onText && o.onText({ text }) });
    const msg = await stream.finalMessage();
    if (msg.stop_reason === 'refusal') { const e = new Error('Claude bu isteği reddetti.'); e.code = 'refused'; throw e }
    return { text: msg.content.filter(b => b.type === 'text').map(b => b.text).join('') };
  } catch (e) {
    if (e.code) throw e;
    const x = new Error(e?.status === 401 ? 'Claude anahtarı geçersiz.' : e?.status === 429 ? 'Kullanım sınırına ulaşıldı; biraz sonra deneyin.' : (e?.name === 'AbortError' || /abort/i.test(e?.message || '')) ? 'Durduruldu.' : 'Claude: ' + (e?.message || e));
    x.code = e?.status === 429 ? 'rate_limited' : (e?.name === 'AbortError' || /abort/i.test(e?.message || '')) ? 'cancelled' : 'error'; throw x;
  }
}
sample.limits = async () => ({ images: { maxCount: 2 } });
const blobB64 = b => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.onerror = () => rej(r.error); r.readAsDataURL(b) });

/* ---------- İndirme ---------- */
const downloads = { async save({ filename, data }) { const b = data instanceof Blob ? data : new Blob([data]); const u = URL.createObjectURL(b); const a = Object.assign(document.createElement('a'), { href: u, download: filename }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000) } };

/* ---------- Sesle yazma (Web Speech API) ---------- */
function dictation() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) return null;
  let r = null; const h = { p: () => { }, f: () => { }, s: () => { } };
  return {
    onPartial(f) { h.p = f }, onFinal(f) { h.f = f }, onState(f) { h.s = f },
    async start(o = {}) { r = new SR(); r.lang = o.lang || 'tr-TR'; r.continuous = true; r.interimResults = true; r.onresult = e => { for (let i = e.resultIndex; i < e.results.length; i++) { const t = e.results[i][0].transcript; if (e.results[i].isFinal) h.f({ text: t }); else h.p({ text: t }) } }; r.onstart = () => h.s({ state: 'listening' }); r.onend = () => h.s({ state: 'idle' }); r.onerror = e => h.s({ state: 'error', error: e.error }); r.start() },
    async stop() { try { r?.stop() } catch { } },
  };
}

/* ---------- Masaüstü yerine: klasör erişimi ---------- */
const desktop = {
  fs: FS,
  // Masaüstü programında dosya bilgisayardaki kendi programında açılır; tarayıcıda indirilir
  shell: {
    async openPath(p) { if (AM?.ac) return AM.ac(parts(p)); const f = await FS.file(p); downloads.save({ filename: f.name, data: f }) },
    async birlikte(p) { if (AM?.birlikte) return AM.birlikte(parts(p)); return this.openPath(p) },
    async goster(p) { if (AM?.goster) return AM.goster(parts(p)) },
  },
  os: { platform: async () => 'web', tmpdir: async () => '@/_Kutuphane/gecici' },
  permissions: { state: async () => ROOT.ok ? 'granted' : 'prompt', request: async () => { await rootAsk(); return ROOT.ok ? 'granted' : 'denied' } },
  app: { dock: { setIcon: async () => { } } },
  install: { state: async () => 'installed', request: async () => { }, open: async () => { } },
};

/* ---------- claude.use yerine ---------- */
window.claude = {
  async use(name) {
    switch (name) {
      case 'db': return db;
      case 'assets': return assets;
      case 'sample': return sample;
      case 'downloads': return downloads;
      case 'dictation': return dictation();
      case 'desktop': await rootReady(); return desktop;
      default: return null;
    }
  },
};
window.KTP = { importZip, FS, ROOT, rootPick, rootAsk, rootReady, idb, blobGet, flushAll: () => Promise.all([...BIG].map(flushBig)) };

/* ---------- Eski uygulamadan aktarma (kutuphane-aktarim.zip, sıkıştırmasız) ---------- */
function unzipStore(buf) {
  const u8 = new Uint8Array(buf), dv = new DataView(buf), td = new TextDecoder(); let e = u8.length - 22;
  while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw new Error('zip dosyası değil');
  const n = dv.getUint16(e + 10, true); let o = dv.getUint32(e + 16, true); const out = [];
  for (let i = 0; i < n; i++) {
    const meth = dv.getUint16(o + 10, true), size = dv.getUint32(o + 20, true), nl = dv.getUint16(o + 28, true), xl = dv.getUint16(o + 30, true), cl = dv.getUint16(o + 32, true), lo = dv.getUint32(o + 42, true);
    const name = td.decode(u8.subarray(o + 46, o + 46 + nl)); if (meth !== 0) throw new Error('sıkıştırılmış zip desteklenmiyor: ' + name);
    const ls = lo + 30 + dv.getUint16(lo + 26, true) + dv.getUint16(lo + 28, true); out.push([name, u8.subarray(ls, ls + size)]); o += 46 + nl + xl + cl;
  }
  return out;
}
async function importZip(file) {
  if (!ROOT.ok) throw new Error('Önce kütüphane klasörünü seçin.');
  const F = unzipStore(await file.arrayBuffer()), td = new TextDecoder(); let n = 0;
  for (const [name, data] of F) {
    if (!name.startsWith('_Kutuphane/')) continue;
    const m = name.match(/^_Kutuphane\/veri\/(items|cats|meta)\.json$/);
    if (m) { const M = col(m[1]), now = Date.now(); for (const [id, d] of Object.entries(JSON.parse(td.decode(data)) || {})) { if (d && d._d) continue; const o = M.get(id); M.set(id, o && !o._d ? { ...o, ...d, ...(o.f || d.f ? { f: { ...(o.f || {}), ...(d.f || {}) } } : {}), _u: now } : { ...d, _u: now }) } cacheBig(m[1]); await flushBig(m[1]); emit(m[1]); n++; continue }
    if (/^_Kutuphane\/dosya\//.test(name)) { if (!(await FS.exists(name))) await FS.writeFile(name, data); n++; continue }
    if (/^_Kutuphane\/veri\/(ann|ocr)\//.test(name)) { let keep = true; try { const old = JSON.parse(await FS.readFile(name, 'utf8')); keep = stamp(JSON.parse(td.decode(data))) >= stamp(old) } catch { } if (keep) await FS.writeFile(name, data); n++ }
  }
  for (const [id, d] of col('items')) if (!d._d && d.s === 'kutuphane') mdQueue(id);
  return n;
}

/* ---------- Uygulama olarak ekle / ana sayfa yap ---------- */
let KURP = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); KURP = e });
const kurulu = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
function bilgi(baslik, html) {
  document.getElementById('ktpInfo')?.remove(); const o = document.createElement('div'); o.id = 'ktpInfo';
  o.style.cssText = 'position:fixed;inset:0;z-index:3400;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:16px';
  o.innerHTML = '<div style="background:#f8f2e7;color:#1d1d1b;border-radius:4px;max-width:520px;width:100%;padding:16px 18px;font:14px/1.55 system-ui;box-shadow:0 10px 40px rgba(0,0,0,.4)"><h3 style="margin:0 0 8px;font:600 17px Literata,serif"></h3><div class="ib"></div><div style="text-align:right;margin-top:12px"><button style="background:#3e3626;color:#fff;border:0;border-radius:3px;padding:6px 14px;cursor:pointer">Tamam</button></div></div>';
  o.querySelector('h3').textContent = baslik; o.querySelector('.ib').innerHTML = html; o.onclick = e => { if (e.target === o || e.target.tagName === 'BUTTON') o.remove() }; document.body.append(o) }
const ADRES = location.origin + location.pathname.replace(/index\.html$/, '');
async function uygEkle() {
  if (kurulu()) { bilgi('Uygulama olarak ekli', (window.KTP_AD || 'Analecta') + ' bu cihazda zaten uygulama olarak açık. Başlat menüsünde ve görev çubuğunda "Analecta" adıyla bulunur; görev çubuğundaki simgesine sağ tıklayıp <b>Görev çubuğuna sabitle</b> diyebilirsiniz.'); return }
  if (KURP) { KURP.prompt(); try { await KURP.userChoice } catch { } KURP = null; return }
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent), and = /android/i.test(navigator.userAgent);
  bilgi('Uygulama olarak ekle', ios ? 'Safari\'de alttaki <b>Paylaş</b> düğmesine basın, sonra <b>Ana Ekrana Ekle</b> deyin.' : and ? 'Chrome\'da sağ üstteki <b>⋮</b> menüsünden <b>Ana ekrana ekle</b> yahut <b>Uygulamayı yükle</b> deyin.' : 'Edge\'de sağ üstteki <b>…</b> menüsünden <b>Uygulamalar › Bu siteyi uygulama olarak yükle</b> deyin. Chrome\'da adres çubuğunun sağındaki yükleme simgesine yahut <b>⋮ › Yayınla, kaydet ve paylaş › Sayfayı uygulama olarak yükle</b> yoluna basın. Uygulama kendi penceresinde açılır, Başlat menüsüne ve görev çubuğuna eklenir.') }
function anaYap() {
  try { navigator.clipboard?.writeText(ADRES)?.catch?.(() => { }) } catch { }
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent), and = /android/i.test(navigator.userAgent);
  bilgi('Ana sayfa yap', 'Adres panoya kopyalandı: <code style="user-select:all">' + ADRES + '</code><br><br>' + (ios || and ? 'Telefonda en kolayı uygulama olarak eklemektir; uygulama ana ekranda simge olarak durur.' :
    '<b>Edge:</b> Ayarlar › Başlangıç, ana sayfa ve yeni sekmeler › "Bu sayfaları aç" › Yeni sayfa ekle › adresi yapıştırın. Aynı yerde "Ana sayfa düğmesini göster" de bu adres olabilir.<br><b>Chrome:</b> Ayarlar › Başlangıçta › Belirli bir sayfayı yahut sayfaları aç › Yeni sayfa ekle › adresi yapıştırın.<br><br><b>Bilgisayar açılınca kendiliğinden açılsın:</b> Önce uygulama olarak ekleyin; sonra Edge\'de <b>edge://apps</b> sayfasında Analecta\'nın ayrıntılarına girip "Cihaz oturum açınca başlat"ı açın.')) }
/* ---------- Ayarlar menüsü (üst çubukta ⚙) ---------- */
function settings() {
  const top = document.querySelector('header.top .hr1') || document.querySelector('header.top .in'); if (!top || document.getElementById('ktpSet')) return;
  const bt = document.createElement('button'); bt.id = 'ktpSet'; bt.textContent = '⚙'; bt.title = 'Ayarlar'; bt.setAttribute('aria-label', 'Ayarlar');
  bt.style.cssText = 'background:transparent;color:inherit;border:1px solid rgba(255,255,255,.4);border-radius:3px;min-height:30px;padding:2px 10px;font-size:16px;cursor:pointer';
  top.append(bt);
  if (AM && !document.getElementById('ktpPasif')) {
    const dg = (id, t, ti) => { const b = document.createElement('button'); b.id = id; b.textContent = t; b.title = ti; b.style.cssText = bt.style.cssText + ';font-size:13px'; top.insertBefore(b, bt); return b };
    const ab = AM.aktif ? dg('ktpAktif', 'Aktif', 'Şifreyi girip uygulamayı açar') : null;
    const pb = dg('ktpPasif', 'Pasif', 'Fon olur, tıklanmaz; yanındaki "Aktif" ile yeniden açılır');
    pb.onclick = () => AM.pasif();
    if (ab) { ab.onclick = () => AM.aktif(); ab.onmouseenter = () => AM.fare(true); ab.onmouseleave = () => AM.fare(false) }
    const boya = () => { const m = document.documentElement.dataset.masaustu || 'aktif'; for (const [b, on] of [[ab, m === 'aktif'], [pb, m === 'pasif']]) if (b) { b.style.background = on ? '#f8f2e7' : 'transparent'; b.style.color = on ? '#3b4720' : 'inherit'; b.style.fontWeight = on ? '600' : '400' } };
    boya(); new MutationObserver(boya).observe(document.documentElement, { attributes: true, attributeFilter: ['data-masaustu'] });
  }
  bt.onclick = () => {
    document.getElementById('ktpMenu')?.remove();
    const m = document.createElement('div'); m.id = 'ktpMenu';
    m.style.cssText = 'position:fixed;top:52px;right:12px;z-index:3300;background:#f8f2e7;color:#1d1d1b;border:1px solid #c9b48a;border-radius:3px;box-shadow:0 8px 30px rgba(0,0,0,.35);padding:6px;display:flex;flex-direction:column;min-width:240px;max-height:calc(100vh - 64px);overflow-y:auto;font:14px system-ui';
    const it = (t, f) => { const b = document.createElement('button'); b.textContent = t; b.style.cssText = 'text-align:left;background:none;border:0;padding:8px 10px;cursor:pointer;border-radius:3px;font:inherit;color:inherit'; b.onmouseenter = () => b.style.background = '#ece1cf'; b.onmouseleave = () => b.style.background = 'none'; b.onclick = () => { m.remove(); f() }; m.append(b) };
    const info = document.createElement('div'); info.style.cssText = 'padding:6px 10px 8px;color:#555;font-size:12.5px;border-bottom:1px solid #e0d3bb;margin-bottom:4px'; info.textContent = ROOT.h ? 'Klasör: ' + ROOT.name + (ROOT.ok ? '' : ' (onay bekliyor)') : 'Klasör seçilmedi'; m.append(info);
    { const sv = document.createElement('div'); sv.style.cssText = 'padding:0 10px 8px;color:#555;font-size:12.5px;border-bottom:1px solid #e0d3bb;margin-bottom:4px'; sv.textContent = 'Sürüm: ' + (KTP_SURUM.y || '?') + (KTP_SURUM.bekliyor ? ' · yeni sürüm hazır, "Yenile"ye basın' : ''); m.append(sv); info.style.borderBottom = '0'; info.style.marginBottom = '0'; info.style.paddingBottom = '2px' }
    it('Kütüphane klasörünü değiştir', async () => { try { await rootPick(); location.reload() } catch (e) { } });
    it('YZ anahtarları (Claude, Gemini, GPT)', () => window.aiKeys ? window.aiKeys() : alert('Bir kitap açıp tekrar deneyin'));
    it('Görünüm: renkler ve arka plan resmi', () => window.gorDlg?.());
    it('Uygulamanın adı', () => window.adDlg?.());
    it('Kutu araları', () => window.araMenu?.());
    it('Üst şerit: Analecta yazısı, saat ve tarih', () => window.seritMenu?.());
    it('Hızlı geçiş (Ctrl+K)', () => window.hizliAc?.());
    it('Klavye kısayolları (?)', () => window.kisaDlg?.());
    it('Etiketler', () => window.etkDlg?.());
    it('Şablonlar', () => window.sabDlg?.());
    it('Mükerrer kayıtlar', () => window.mukDlg?.());
    it('Silinenler (hepsi)', () => window.copDlg?.());
    it('Kapak yerleşimini ilk haline döndür', () => window.kdzIlk?.());
    it('Yenile (Ctrl+R)', ktpYenile);
    it('Önbelleği temizle ve yenile', onbellekTemizle);
    it(kurulu() ? 'Uygulama olarak ekli ✓' : 'Uygulama olarak ekle', uygEkle);
    it('Ana sayfa yap', anaYap);
    it('Eski uygulamadan aktar', () => { const i = Object.assign(document.createElement('input'), { type: 'file', accept: '.zip' }); i.onchange = async () => { const f = i.files[0]; if (!f) return; try { const n = await importZip(f); alert(n + ' dosya aktarıldı. Notlarınızın Markdown kopyaları da _Kutuphane/Notlar klasörüne yazılıyor.'); location.reload() } catch (e) { alert('Aktarılamadı: ' + e.message) } }; i.click() });
    it('Kapat', () => { });
    document.body.append(m); { const hb = document.querySelector('header.top')?.getBoundingClientRect(); if (hb) m.style.top = Math.round(hb.bottom + 4) + 'px' }
    setTimeout(() => document.addEventListener('click', function f(e) { if (!m.contains(e.target)) { m.remove(); document.removeEventListener('click', f) } }), 0);
  };
}

/* ---------- Durum ve klasör bağlama şeridi ---------- */
let stEl = null;
function setState(t) { if (!stEl) return; stEl.textContent = t; stEl.hidden = !t }
function banner() {
  if (ROOT.ok) return;
  const b = document.createElement('div'); b.id = 'ktpRoot';
  b.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:5000;background:#3e3626;color:#fff;padding:10px 14px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;font:14px system-ui';
  const msg = ROOT.h ? `“${ROOT.name}” klasörüne erişim için onay gerekiyor.` : 'Başlamak için kütüphane klasörünüzü seçin (OneDrive içindeki e-Kütüphane). Notlarınız bu klasörde _Kutuphane altında saklanır.';
  b.innerHTML = `<span style="flex:1;min-width:200px"></span><button style="background:#f8f2e7;color:#1d1d1b;border:0;border-radius:3px;padding:6px 12px;cursor:pointer"></button>`;
  b.querySelector('span').textContent = msg; const bt = b.querySelector('button'); bt.textContent = ROOT.h ? 'Devam' : 'Klasörü seç';
  bt.onclick = async () => { try { if (ROOT.h) await rootAsk(); else await rootPick(); if (ROOT.ok) b.remove() } catch (e) { if (e.name !== 'AbortError') alert('Klasör açılamadı: ' + e.message) } };
  if (!window.showDirectoryPicker && !window.KTP_TEST_OPFS) { b.querySelector('span').textContent = 'Bu tarayıcı klasör erişimini desteklemiyor. Bilgisayarda Edge yahut Chrome ile açın.'; bt.remove() }
  document.body.append(b);
}
addEventListener('DOMContentLoaded', () => {
  stEl = document.createElement('div'); stEl.style.cssText = 'position:fixed;right:10px;bottom:10px;z-index:5001;background:#7b1e2b;color:#fff;padding:6px 10px;border-radius:3px;font:13px system-ui'; stEl.hidden = true; document.body.append(stEl);
  setTimeout(banner, 300); settings();
});
addEventListener('beforeunload', e => { if (Object.values(TIMERS).some(Boolean) && ROOT.ok) for (const c of BIG) flushBig(c) });

/* Yeni sürüm yayınlanınca kendiliğinden yenilenme (kullanıcı nasıl yenileyeceğini bilemedi): yazı yazılırken, okuyucu yahut pencere açıkken beklenir */
const KTP_SURUM = { y: document.querySelector('meta[name=ktp-surum]')?.content || null, bekliyor: false, ag: null };
async function surumOku() { try { const t = await (await fetch('sw.js?t=' + Date.now(), { cache: 'no-store' })).text(); return (t.match(/SURUM\s*=\s*'([^']+)'/) || [])[1] || null } catch { return null } }
function yenilemeUygun() {
  if (document.querySelector('#rdr, #drd, #mcal, #lb, #sonMenu, #ktpMenu')) return false;
  const ov = document.getElementById('ovr'); if (ov && ov.innerHTML.trim()) return false;
  const a = document.activeElement; if (a && (a.isContentEditable || /^(TEXTAREA|SELECT)$/.test(a.tagName) || (a.tagName === 'INPUT' && a.value))) return false;
  for (const x of document.querySelectorAll('textarea,input:not([type=checkbox]):not([type=radio]):not([type=file])')) if (x.value !== x.defaultValue) return false;
  return true;
}
/* Yenilemede eski kopya gelmesin: ağ varsa önbellekteki sayfa dosyaları silinir, sayfa ağdan yeniden iner (ağ yoksa önbellek korunur) */
async function ktpYenile() { try { await window.KTP?.flushAll?.() } catch { } try { sessionStorage.setItem('ktp.guncellendi', '1') } catch { }
  const ag = await surumOku(); if (ag) { KTP_SURUM.ag = ag; try { const k = 'ktp.yd.' + ag; sessionStorage.setItem(k, String((+sessionStorage.getItem(k) || 0) + 1)) } catch { }
    try { for (const ad of await caches.keys()) { const c = await caches.open(ad); for (const f of ['./', 'index.html', 'shell.js', 'lib/anthropic.js', 'lib/logolar.js']) await c.delete(new URL(f, location.href).href, { ignoreSearch: true }) } } catch { } }
  try { await Promise.all(['./', 'index.html', 'shell.js', 'sw.js'].map(f => fetch(f, { cache: 'reload' }))) } catch { } try { const r = await navigator.serviceWorker?.getRegistration(); await r?.update() } catch { } location.reload() }
/* Kesin çözüm: kayıtlı kopyayı (hizmet işçisi ve önbellek) tamamen silip sayfayı ağdan yeniden yükler. Kayıtlar klasörde olduğu için hiçbiri silinmez. */
async function onbellekTemizle() { try { await window.KTP?.flushAll?.() } catch { } try { sessionStorage.setItem('ktp.guncellendi', '1') } catch { }
  try { for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister() } catch { } try { for (const k of await caches.keys()) await caches.delete(k) } catch { }
  const u = new URL(location.href); u.hash = ''; u.searchParams.set('t', Date.now()); location.replace(u.href) }
window.onbellekTemizle = onbellekTemizle;
try { const u = new URL(location.href); if (u.searchParams.has('t') || u.searchParams.has('y')) { u.searchParams.delete('t'); u.searchParams.delete('y'); history.replaceState(null, '', u.pathname + u.search + u.hash) } } catch { }
async function surumBak() {
  const y = await surumOku(); if (!y) return; KTP_SURUM.ag = y;
  if (!KTP_SURUM.y) { KTP_SURUM.y = y; return }
  /* sayfanın kendi sürümü (meta ktp-surum) ağdakinden farklıysa yenilenir; sunucu eski dosya verirse aynı oturumda en çok 3 deneme */
  if (y !== KTP_SURUM.y && (+(y.match(/\d+/) || [0])[0]) > (+(String(KTP_SURUM.y).match(/\d+/) || [0])[0])) { let n = 0; try { n = +sessionStorage.getItem('ktp.yd.' + y) || 0 } catch { } if (n >= 3) return; KTP_SURUM.bekliyor = true }
  if (KTP_SURUM.bekliyor && yenilemeUygun()) ktpYenile();
}
if (!window.KTP_TEST_OPFS || window.KTP_TEST_SURUM) {
  surumBak(); setInterval(surumBak, 5 * 60e3);
  setInterval(() => { if (KTP_SURUM.bekliyor && yenilemeUygun()) ktpYenile() }, 20e3);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) surumBak() });
}
window.ktpSurumBak = surumBak;
navigator.serviceWorker?.addEventListener('message', e => { if (e.data && e.data.t === 'surum') { try { e.ports[0]?.postMessage(1) } catch { } surumBak() } });
// F5 / Ctrl+R masaüstü programında da çalışsın (önce bekleyen kayıtlar yazılır)
document.addEventListener('keydown', e => { if (e.key === 'F5' || ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && (e.key === 'r' || e.key === 'R'))) { e.preventDefault(); ktpYenile() } });
try { if (sessionStorage.getItem('ktp.guncellendi')) { sessionStorage.removeItem('ktp.guncellendi'); window.addEventListener('load', () => setTimeout(() => { const t = document.createElement('div'); t.textContent = (window.KTP_AD || 'Analecta') + ' yenilendi'; t.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#1d1d1b;color:#fff;padding:8px 14px;border-radius:3px;font:14px system-ui;z-index:5000'; document.body.append(t); setTimeout(() => t.remove(), 2500) }, 800)) } } catch { }
if ('serviceWorker' in navigator && !window.KTP_NO_SW) navigator.serviceWorker.register('sw.js').catch(e => console.warn('sw', e));
window.KTP_BOOT = rootInit();
})();
