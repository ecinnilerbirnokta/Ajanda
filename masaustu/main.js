// Ajanda Masaüstü: Ajanda'yı bilgisayarın ana ekranı yapan küçük Windows programı.
// Açılışta tam ekran ve pasif gelir, şifreyle aktif olur; "Pasif" deyince tıklanmayan bir fon olup öteki pencerelerin altında durur.
const { app, BrowserWindow, ipcMain, dialog, Tray, Menu, globalShortcut, Notification, screen, nativeImage, shell } = require('electron');
const path = require('path'), fs = require('fs'), fsp = fs.promises, crypto = require('crypto');

const ADRES = process.env.AJANDA_ADRES || 'https://ecinnilerbirnokta.github.io/Ajanda/';
const sayfa = require('./sayfa.js'); // sayfayı internetten değil bilgisayardan verir
const KISAYOL = 'Control+Alt+A';
const IKON = path.join(__dirname, 'icon.png');
// Bilgisayar açılırken başlatıldıysa (oturum açılışı) şifre sorulmaz, doğrudan pasif fon olarak gelir.
const BASLANGIC = process.argv.includes('--baslangic');
// Açılış süreleri (tepsi menüsünde gösterilir): program ne zaman başladı, ne zaman ekranda, ne zaman hazır
const T0 = Date.now() - Math.round(process.uptime() * 1000), ACILIS_UPTIME = require('os').uptime();
try { require('os').setPriority(0, require('os').constants.priority.PRIORITY_NORMAL) } catch { }

if (process.env.AJANDA_VERI) app.setPath('userData', process.env.AJANDA_VERI);
if (!app.requestSingleInstanceLock()) { app.quit(); return }
// Fon gibi öteki pencerelerin altında durduğu için Windows "görünmüyor" sayıp çizimi durdurmasın (son görüntünün alınması da buna bağlı)
app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion');

/* ---------- Ayar dosyası (klasör yolu, şifre özeti) ---------- */
const AYAR = () => path.join(app.getPath('userData'), 'ayar.json');
const AD = () => (cfg && cfg.ad) || 'Analecta';
let cfg = {};
let deneme = 0, bekle = 0; // yanlış şifre sayısı, kilidin biteceği an
let ayarVar = false; // ayar dosyası bu çalışmada okundu yahut yazıldı
try { cfg = JSON.parse(fs.readFileSync(AYAR(), 'utf8')); ayarVar = true } catch { cfg = {} }
// Dosyadaki şifre esastır. Program pencere kapanınca da arkada çalışır; kullanıcı o sırada ayar.json'u silerse yahut değiştirirse
// (şifresini unutan siler) bellekteki eski şifre bırakılır, dosyadaki geçerli olur; klasör seçimi kalır. Değiştiyse true döner.
// Dosya okunamıyorsa (o an başka program tutuyordur, bozuktur) bellekteki şifreye dokunulmaz.
function sifreTazele() {
  let s, var_ = true;
  try { s = JSON.parse(fs.readFileSync(AYAR(), 'utf8')).sifre } catch (e) { if (e.code !== 'ENOENT' || !ayarVar) return false; var_ = false }
  ayarVar = var_;
  if (JSON.stringify(s) === JSON.stringify(cfg.sifre)) return false;
  if (s) cfg.sifre = s; else delete cfg.sifre;
  deneme = 0; bekle = 0; return true;
}
// Önce yanına yazılır, sonra adı değiştirilir: bilgisayar yazarken kapanırsa dosya yarım kalıp şifre ve klasör kaybolmasın
function yaz() {
  const f = AYAR(), t = f + '.yeni', v = JSON.stringify(cfg, null, 2);
  try {
    fs.mkdirSync(path.dirname(f), { recursive: true });
    try { const d = fs.openSync(t, 'w'); try { fs.writeSync(d, v); fs.fsyncSync(d) } finally { fs.closeSync(d) } fs.renameSync(t, f) } catch { fs.writeFileSync(f, v) }
    ayarVar = true; return true;
  } catch (e) { console.error(e); return false }
}
const kaydet = () => { sifreTazele(); return yaz() };
const ozet = (pw, salt) => crypto.scryptSync(String(pw), Buffer.from(salt, 'hex'), 32).toString('hex');

/* ---------- Klasör erişimi (yalnızca seçilen e-Kütüphane klasörünün içi) ---------- */
function yol(segs) {
  if (!cfg.kok) throw new Error('Klasör seçilmedi');
  const kok = path.resolve(cfg.kok), p = path.resolve(kok, ...(segs || []).map(String));
  if (p !== kok && !p.startsWith(kok + path.sep)) throw new Error('Klasörün dışına çıkılamaz');
  return p;
}
const ISLEM = {
  async exists(a) { try { await fsp.access(yol(a)); return true } catch { return false } },
  async stat(a) { const s = await fsp.stat(yol(a)); return { size: s.size, mtimeMs: s.mtimeMs, isFile: s.isFile(), isDirectory: s.isDirectory() } },
  async read(a) { return new Uint8Array(await fsp.readFile(yol(a))) },
  async readf(a) { const p = yol(a), s = await fsp.stat(p); return { data: new Uint8Array(await fsp.readFile(p)), mtime: s.mtimeMs } },
  async write(a, data) { const p = yol(a); await fsp.mkdir(path.dirname(p), { recursive: true }); const t = p + '.yaziliyor'; await fsp.writeFile(t, Buffer.from(data)); await fsp.rename(t, p) },
  async mkdir(a) { await fsp.mkdir(yol(a), { recursive: true }) },
  async readdir(a) { return (await fsp.readdir(yol(a), { withFileTypes: true })).map(d => ({ name: d.name, isFile: d.isFile(), isDirectory: d.isDirectory() })) },
  async rm(a) { const p = yol(a); if (p === path.resolve(cfg.kok)) throw new Error('Kök silinemez'); await fsp.rm(p, { recursive: true }) },
  async rename(a, b) { const pa = yol(a), pb = yol(b); await fsp.mkdir(path.dirname(pb), { recursive: true }); await fsp.rename(pa, pb) },
};
ipcMain.handle('fs', (e, op, a, b) => { if (e.sender !== win?.webContents || !ISLEM[op]) throw new Error('İzin yok'); return ISLEM[op](a, b) });
/* Dosyayı bilgisayardaki programda açma (Word, Excel, PDF programı, Paint). Yalnız kütüphane klasörünün içindeki belge ve ortam dosyaları açılır; çalıştırılabilir dosya açılmaz */
const ACILIR = new Set('docx doc rtf odt dotx xlsx xls ods csv tsv pptx ppt odp ppsx pdf epub mobi azw3 djvu djv txt md json xml png jpg jpeg gif webp bmp tif tiff svg heic avif mp3 m4a aac wav ogg oga opus flac mp4 m4v webm mov mkv avi srt vtt zip rar 7z'.split(' '));
ipcMain.handle('disAc', async (e, a, k) => {
  if (e.sender !== win?.webContents) throw new Error('İzin yok');
  const p = yol(a), st = await fsp.stat(p).catch(() => null);
  if (!st) throw new Error('Dosya bulunamadı');
  if (k === 'goster') { shell.showItemInFolder(p); return true }
  if (!st.isFile() || !ACILIR.has(path.extname(p).slice(1).toLowerCase())) throw new Error('Bu tür dosya buradan açılmaz');
  // "Birlikte aç" penceresi yolu tırnaksız ister; kabuk kullanılmadığı için yol komut olarak yorumlanmaz
  if (k === 'birlikte' && process.platform === 'win32') { require('child_process').execFile('rundll32.exe', ['shell32.dll,OpenAs_RunDLL ' + p], { windowsVerbatimArguments: true }, () => { }); return true }
  const h = await shell.openPath(p); if (h) throw new Error(h); return true;
});
/* PDF: Not yaz sayfaları ekrandaki kağıt olarak, öteki kayıtlar ayrı ve kapalı bir pencerede (betiksiz) basılır */
ipcMain.handle('pdf', async e => { if (e.sender !== win?.webContents) throw new Error('İzin yok'); return new Uint8Array(await win.webContents.printToPDF({ printBackground: true, preferCSSPageSize: true })) });
ipcMain.handle('pdfHtml', async (e, t) => {
  if (e.sender !== win?.webContents) throw new Error('İzin yok');
  const f = path.join(app.getPath('temp'), 'analecta-' + crypto.randomBytes(8).toString('hex') + '.html'), w = new BrowserWindow({ show: false, webPreferences: { sandbox: true, contextIsolation: true, javascript: false } });
  try { await fsp.writeFile(f, String(t)); await w.loadFile(f); return new Uint8Array(await w.webContents.printToPDF({ printBackground: true, pageSize: 'A4' })) } finally { w.destroy(); await fsp.rm(f, { force: true }).catch(() => { }) }
});
ipcMain.handle('rootName', e => e.sender === win?.webContents && cfg.kok ? path.basename(cfg.kok) : null);
ipcMain.handle('pickRoot', async e => { if (e.sender !== win?.webContents) return null; return klasorSec() });
ipcMain.on('pasif', e => { if (e.sender === win?.webContents) pasif() });
// Pasifte fare yalnız "Aktif" düğmesinin üstündeyken pencereye geçer; geri kalan fon tıklanmaz.
ipcMain.on('fare', (e, ac) => { if (e.sender !== win?.webContents || mod !== 'pasif') return; ac ? win.setIgnoreMouseEvents(false) : win.setIgnoreMouseEvents(true, { forward: true }) });
// Takvime eklenen bağlantının kapak resmi ve başlığı (tarayıcı başka sitelerin sayfasını okuyamaz; program okur)
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36';
async function getir(u, max, tur) {
  const { net } = require('electron'); const ac = new AbortController(); const zt = setTimeout(() => ac.abort(), 12000);
  try {
    const r = await net.fetch(u, { headers: { 'user-agent': UA, 'accept-language': 'tr,en;q=0.8' }, signal: ac.signal, redirect: 'follow' });
    if (!r.ok) return null; const ct = r.headers.get('content-type') || ''; if (tur && !tur.test(ct)) return null;
    const rd = r.body.getReader(); const parts = []; let n = 0;
    for (; ;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; if (n > max) { try { rd.cancel() } catch { } ; if (tur && !/html/i.test(String(tur))) return null; break } }
    return { buf: Buffer.concat(parts.map(x => Buffer.from(x))), ct, url: r.url || u };
  } catch { return null } finally { clearTimeout(zt) }
}
const coz = t => String(t || '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#(\d+);/g, (m, d) => String.fromCodePoint(+d)).replace(/\s+/g, ' ').trim();
function metaBul(html, ad) {
  for (const m of html.matchAll(/<meta\b[^>]*>/gi)) { const tag = m[0]; const k = (tag.match(/\b(?:property|name|itemprop)\s*=\s*["']([^"']+)["']/i) || [])[1]; if (k && k.toLowerCase() === ad) { const v = (tag.match(/\bcontent\s*=\s*"([^"]*)"/i) || tag.match(/\bcontent\s*=\s*'([^']*)'/i) || [])[1]; if (v) return coz(v) } }
  return '';
}
// Bağlantı denetimi: yalnız cevabın durumu ve vardığı adres okunur
ipcMain.handle('denetle', async (e, u) => {
  if (e.sender !== win?.webContents) return null;
  try { if (!/^https?:$/.test(new URL(String(u)).protocol)) return null } catch { return null }
  const { net } = require('electron'); const ac = new AbortController(); const zt = setTimeout(() => ac.abort(), 15000);
  try { const r = await net.fetch(String(u), { headers: { 'user-agent': UA, 'accept-language': 'tr,en;q=0.8' }, signal: ac.signal, redirect: 'follow', credentials: 'omit' }); const o = { st: r.status, u: r.url || String(u) }; try { await r.body?.cancel() } catch { } return o } catch { return { st: 0 } } finally { clearTimeout(zt) }
});
// Sayfanın PDF kopyası: ayrı, kaydı tutulmayan bir oturumda görünmeyen pencerede açılır
ipcMain.handle('sayfaPdf', async (e, u) => {
  if (e.sender !== win?.webContents) return null;
  try { if (!/^https?:$/.test(new URL(String(u)).protocol)) return null } catch { return null }
  const w = new BrowserWindow({ show: false, width: 1200, height: 1600, webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false, partition: 'kopya' } });
  w.webContents.setAudioMuted(true); w.webContents.setWindowOpenHandler(() => ({ action: 'deny' })); w.webContents.session.setPermissionRequestHandler((a, b, izin) => izin(false));
  const indirme = ev => ev.preventDefault(); w.webContents.session.on('will-download', indirme);
  try {
    await Promise.race([w.loadURL(String(u), { userAgent: UA }), new Promise((r, j) => setTimeout(() => j(new Error('zaman')), 40000))]);
    await new Promise(r => setTimeout(r, 1500));
    return new Uint8Array(await w.webContents.printToPDF({ printBackground: true, pageSize: 'A4' }));
  } catch { return null } finally { w.webContents.session.off('will-download', indirme); w.destroy() }
});
// İngilizce okuma: sayfanın yahut yazı akışının kendisi (metni uygulama ayıklar)
ipcMain.handle('sayfa', async (e, u) => {
  if (e.sender !== win?.webContents) return null;
  try { if (!/^https?:$/.test(new URL(String(u)).protocol)) return null } catch { return null }
  const r = await getir(String(u), 4000000, /html|xml|rss|atom/i); if (!r) return null;
  const k = (r.ct.match(/charset=["']?([\w-]+)/i) || [])[1] || 'utf-8'; let t; try { t = new TextDecoder(k).decode(r.buf) } catch { t = r.buf.toString('utf8') }
  return { t, u: r.url };
});
ipcMain.handle('onizle', async (e, u) => {
  if (e.sender !== win?.webContents) return null;
  let url; try { url = new URL(String(u)); if (!/^https?:$/.test(url.protocol)) return null } catch { return null }
  let t = '', img = '', ld = '', tm = '', tx = '';
  const yt = String(u).match(/(?:youtube\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/);
  if (yt) {
    img = `https://i.ytimg.com/vi/${yt[1]}/hqdefault.jpg`;
    const j = await getir('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent(u), 200000); try { t = JSON.parse(j.buf.toString('utf8')).title || '' } catch { }
  } else {
    const r = await getir(url.href, 1500000, /html/i);
    if (r) {
      const html = r.buf.toString('utf8');
      t = metaBul(html, 'og:title') || metaBul(html, 'twitter:title') || coz((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1]);
      img = metaBul(html, 'og:image:secure_url') || metaBul(html, 'og:image') || metaBul(html, 'twitter:image') || metaBul(html, 'twitter:image:src') || coz((html.match(/<link\b[^>]*rel=["']image_src["'][^>]*href=["']([^"']+)/i) || [])[1]);
      if (img) { try { img = new URL(img, r.url).href } catch { img = '' } }
      // Etkinlik tarihini bulmak için (tarih uygulamada çözülür): JSON-LD, tarih/saat meta etiketleri, <time> ve düz metin
      ld = [...html.matchAll(/<script\b[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1]).join('\n').slice(0, 80000);
      tm = [...html.matchAll(/<meta\b[^>]*>/gi)].map(m => m[0]).filter(x => /date|time|start|tarih/i.test(x)).join('\n').slice(0, 8000)
        + '\n' + [...html.matchAll(/<time\b[^>]*datetime\s*=\s*["']([^"']+)["']/gi)].map(m => 'time:' + m[1]).slice(0, 20).join('\n');
      tx = coz(html.replace(/<(script|style|noscript|svg|head)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<br\s*\/?>|<\/(p|div|li|h\d|tr|td|span)>/gi, ' \n ').replace(/<[^>]+>/g, ' ')).slice(0, 120000);
    }
  }
  const o = { t: t.slice(0, 200), ld, tm, tx };
  if (img && /^https?:/.test(img)) { const r = await getir(img, 6000000, /^image\//i); if (r) { o.data = new Uint8Array(r.buf); o.type = r.ct.split(';')[0].trim() } }
  return o;
});
ipcMain.on('aktifIste', e => { if (e.sender === win?.webContents && mod === 'pasif') kilitAc() });
let medyaWin = null;
const MEDYA_HOST = /(^|\.)(youtube\.com|youtu\.be|spotify\.com|soundcloud\.com|vimeo\.com|archive\.org|mubi\.com|apple\.com|trtizle\.com|deezer\.com)$/i;
ipcMain.handle('medyaAc', async (e, u, ad) => {
  if (e.sender !== win?.webContents) throw new Error('İzin yok');
  let url; try { url = new URL(String(u)); if (url.protocol !== 'https:' || !MEDYA_HOST.test(url.hostname)) throw new Error('Geçersiz medya adresi') } catch { return { ok: false } }
  if (!medyaWin || medyaWin.isDestroyed()) {
    medyaWin = new BrowserWindow({
      width: 1180, height: 760, show: true, icon: IKON, title: ad || 'Analecta Medya', autoHideMenuBar: true,
      backgroundColor: '#121418',
      webPreferences: { partition: 'persist:medya', contextIsolation: true, nodeIntegration: false, sandbox: true }
    });
    const ua = medyaWin.webContents.getUserAgent().replace(/\s*Electron\/[\d.]+/i, '');
    medyaWin.webContents.setUserAgent(ua);
    medyaWin.webContents.setWindowOpenHandler(({ url: nu }) => {
      try { const x = new URL(nu); if (x.protocol === 'https:' && (MEDYA_HOST.test(x.hostname) || /(^|\.)(google\.com|accounts\.google\.com)$/i.test(x.hostname))) return { action: 'allow' } } catch { }
      if (/^https?:/i.test(nu)) shell.openExternal(nu);
      return { action: 'deny' };
    });
    medyaWin.on('closed', () => { medyaWin = null });
  }
  if (ad) medyaWin.setTitle(ad + ' · ' + AD());
  medyaWin.show(); medyaWin.focus();
  await medyaWin.loadURL(url.href).catch(() => { });
  return { ok: true };
});

async function klasorSec() {
  const tahmin = [path.join(app.getPath('home'), 'OneDrive', 'e-Kütüphane'), path.join(app.getPath('home'), 'OneDrive')].find(p => fs.existsSync(p));
  const r = await dialog.showOpenDialog(win && !win.isDestroyed() && mod === 'aktif' ? win : undefined, { title: 'e-Kütüphane klasörünü seçin', defaultPath: tahmin, properties: ['openDirectory'] });
  if (r.canceled || !r.filePaths[0]) return null;
  cfg.kok = r.filePaths[0]; kaydet(); return path.basename(cfg.kok);
}

/* ---------- Pencere: aktif / pasif ---------- */
let win = null, kilit = null, tray = null, mod = 'pasif';
let altaAl = () => { }, duvarYap = null;
try {
  if (process.platform === 'win32') {
    const koffi = require('koffi'), user32 = koffi.load('user32.dll');
    const SPI = user32.func('bool __stdcall SystemParametersInfoW(uint32_t a, uint32_t b, str16 p, uint32_t c)');
    duvarYap = p => SPI(0x0014, 0, p, 0x01 | 0x02); // SPI_SETDESKWALLPAPER, ini'ye yaz ve haber ver
    const SetWindowPos = user32.func('bool __stdcall SetWindowPos(intptr_t hWnd, intptr_t hAfter, int X, int Y, int cx, int cy, uint32_t uFlags)');
    altaAl = (w = win) => { try { const b = w.getNativeWindowHandle(); const h = b.length >= 8 ? b.readBigInt64LE(0) : BigInt(b.readInt32LE(0)); SetWindowPos(h, 1n, 0, 0, 0, 0, 0x0001 | 0x0002 | 0x0010 | 0x0200) } catch (e) { console.error(e) } };
  }
} catch (e) { console.error('koffi', e) }

function alan() { return screen.getPrimaryDisplay().workArea }
function anaPencere() {
  const a = alan();
  win = new BrowserWindow({
    x: a.x, y: a.y, width: a.width, height: a.height, frame: false, show: false, resizable: false, movable: false, minimizable: true, maximizable: false,
    skipTaskbar: true, focusable: false, backgroundColor: '#ece1cf', icon: IKON, title: AD(),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, spellcheck: true },
  });
  win.setMenu(null); sayfa.guven(win.webContents.session);
  // Yazım denetimi: Türkçe ve İngilizce; önerileri Shift ile sağ tık gösterir
  try { const ses = win.webContents.session, L = ses.availableSpellCheckerLanguages || []; ses.setSpellCheckerLanguages(['tr', 'tr-TR', 'en-US'].filter(x => L.includes(x))) } catch { }
  win.webContents.on('context-menu', (e, p) => {
    if (!p.misspelledWord) return;
    const o = p.dictionarySuggestions.slice(0, 8).map(x => ({ label: x, click: () => win.webContents.replaceMisspelling(x) }));
    Menu.buildFromTemplate([...(o.length ? o : [{ label: 'Öneri yok', enabled: false }]), { type: 'separator' }, { label: 'Sözlüğe ekle', click: () => win.webContents.session.addWordToSpellCheckerDictionary(p.misspelledWord) }]).popup({ window: win });
  });
  // Uygulamanın adı sayfada değişebilir (⚙ > Uygulamanın adı): pencere ve tepsi adı sayfa başlığını izler
  win.on('page-title-updated', (e, t) => { t = String(t || '').trim().slice(0, 40); if (t && t !== cfg.ad) { cfg.ad = t; kaydet(); trayMenu() } });
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:|^mailto:/i.test(url)) shell.openExternal(url); return { action: 'deny' } });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith(ADRES)) { e.preventDefault(); if (/^https?:/i.test(url)) shell.openExternal(url) } });
  win.webContents.on('did-fail-load', (e, code, desc, url, main) => { if (main && code !== -3) setTimeout(() => win && !win.isDestroyed() && win.loadURL(ADRES), 2000) });
  win.webContents.on('did-finish-load', () => { win.webContents.send('mod', mod); sure('hazir'); if (perde) setTimeout(perdeKaldir, 2500); goruntuPlanla(15000) });
  win.once('show', () => sure('ekran'));
  win.loadURL(ADRES);
  // Sayfanın yüklenmesi beklenmez: pencere hemen fon rengiyle gelir, sayfa (önbellekten) hemen ardından çizilir.
  if (mod === 'pasif') pasif();
  win.once('ready-to-show', () => { if (mod === 'pasif') pasif() });
  win.on('closed', () => { win = null });
  screen.on('display-metrics-changed', () => { if (win) win.setBounds(alan()) });
}
/* ---------- Açılışta anında görüntü ---------- */
// Pasif görüntü ara ara userData/son.png olarak saklanır. Program açılınca önce bu resim (perde) gelir, canlı sayfa arkada hazırlanır,
// hazır olunca perde kalkar. Böylece Ajanda program başlar başlamaz ekranda görünür.
let perde = null;
const SON = () => path.join(app.getPath('userData'), 'son.png');
function perdeAc() {
  try {
    if (!fs.existsSync(SON())) return;
    const a = alan(), h = path.join(app.getPath('userData'), 'perde.html');
    fs.writeFileSync(h, '<!doctype html><meta charset="utf-8"><body style="margin:0;overflow:hidden;background:#ece1cf"><img src="son.png?' + Date.now() + '" style="display:block;width:100vw;height:100vh" draggable="false">');
    perde = new BrowserWindow({ x: a.x, y: a.y, width: a.width, height: a.height, frame: false, show: false, resizable: false, movable: false, skipTaskbar: true, focusable: false, backgroundColor: '#ece1cf', icon: IKON, title: AD(), webPreferences: { sandbox: true, contextIsolation: true, javascript: false } });
    perde.setMenu(null); perde.setIgnoreMouseEvents(true);
    perde.once('ready-to-show', () => { if (!perde) return; perde.showInactive(); altaAl(perde); sure('ekran') });
    perde.on('closed', () => { perde = null });
    perde.loadFile(h);
    setTimeout(perdeKaldir, 30000);
  } catch (e) { console.error('perde:', e && e.message); perde = null }
}
function perdeKaldir() {
  if (!perde) return;
  const p = perde; perde = null;
  if (win && !win.isDestroyed()) { if (mod === 'pasif') pasif(); else aktif() }
  setTimeout(() => { try { p.destroy() } catch { } }, 400);
}
async function goruntuAl() {
  if (!win || win.isDestroyed() || perde || mod !== 'pasif' || (kilit && !kilit.isDestroyed())) return;
  try {
    const img = await win.webContents.capturePage(undefined, { stayHidden: true, stayAwake: true });
    if (!img || img.isEmpty()) return;
    const t = SON() + '.yeni'; await fsp.writeFile(t, img.toPNG()); await fsp.rename(t, SON());
  } catch (e) { console.error('görüntü:', e && e.message) }
}
let goruntuZaman = null;
function goruntuPlanla(ms) { clearTimeout(goruntuZaman); goruntuZaman = setTimeout(goruntuAl, ms) }
setInterval(goruntuAl, 10 * 60 * 1000);

/* ---------- Duvar kâğıdı: kullanıcı vazgeçti, 1.0.6-1.0.7'nin değiştirdiği eski duvar kâğıdı bir kez geri konur ---------- */
async function duvarGeriKoy() {
  if (cfg.duvarGeri || process.platform !== 'win32' || !duvarYap) return;
  cfg.duvarGeri = 1; cfg.duvar = false; kaydet();
  const e = cfg.eskiDuvar; if (!e) return;
  const { execFile } = require('child_process');
  const reg = (args) => new Promise(r => execFile('reg', args, { windowsHide: true, timeout: 10000 }, (err, out) => r(err ? '' : String(out))));
  const simdi = ((await reg(['query', 'HKCU\\Control Panel\\Desktop', '/v', 'Wallpaper'])).match(/Wallpaper\s+REG_\w+\s+(.*)/) || [])[1] || '';
  // Kullanıcı bu arada kendisi başka bir duvar kâğıdı seçtiyse dokunulmaz
  if (simdi.trim() && !simdi.trim().toLowerCase().startsWith(app.getPath('userData').toLowerCase())) return;
  await reg(['add', 'HKCU\\Control Panel\\Desktop', '/v', 'WallpaperStyle', '/t', 'REG_SZ', '/d', String(e.stil || '10'), '/f']);
  await reg(['add', 'HKCU\\Control Panel\\Desktop', '/v', 'TileWallpaper', '/t', 'REG_SZ', '/d', String(e.doseme || '0'), '/f']);
  try { duvarYap(e.kopya && fs.existsSync(e.kopya) ? e.kopya : (e.yol || '')) } catch { }
}

/* ---------- Açılış süreleri ---------- */
const SURE = {};
function sure(ad) {
  if (SURE[ad]) return; SURE[ad] = Date.now();
  if (ad === 'hazir') {
    cfg.acilis = { tarih: new Date().toISOString(), surum: app.getVersion(), baslangic: BASLANGIC, gorev: process.argv.includes('--gorev'), uptime: Math.round(ACILIS_UPTIME), electron: SURE.electron ? (SURE.electron - T0) / 1000 : null, ekran: SURE.ekran ? (SURE.ekran - T0) / 1000 : null, hazir: (SURE.hazir - T0) / 1000 };
    kaydet(); trayMenu();
    // Masaüstünün (explorer) ne zaman başladığı sonradan, açılışı yavaşlatmadan sorulur: program masaüstünden kaç saniye sonra başladı
    if (BASLANGIC && process.platform === 'win32') setTimeout(() => {
      require('child_process').execFile('powershell', ['-NoProfile', '-NonInteractive', '-Command', "(Get-Process explorer -ErrorAction SilentlyContinue | Sort-Object StartTime | Select-Object -First 1).StartTime.ToUniversalTime().ToString('o')"], { windowsHide: true, timeout: 30000 }, (e, out) => {
        const t = Date.parse(String(out || '').trim());
        if (!e && t && cfg.acilis) { cfg.acilis.masaustu = (T0 - t) / 1000; kaydet(); trayMenu() }
      });
    }, 20000);
  }
}
const sn = x => x == null ? '?' : (Math.round(x * 10) / 10).toString().replace('.', ',');
function acilisSatiri() {
  const a = cfg.acilis; if (!a) return null;
  const on = a.baslangic && a.masaustu != null ? 'masaüstü gelince program ' + sn(a.masaustu) + ' sn sonra başladı, ' : '';
  return 'Son açılış: ' + on + (a.electron != null ? sn(a.electron) + ' sn hazırlandı, ' : '') + sn(a.ekran) + ' sn\'de ekranda, ' + sn(a.hazir) + ' sn\'de hazır' + (a.baslangic ? (a.gorev ? ' (görevle)' : ' (Başlangıç listesinden)') : '');
}

function pasif() {
  if (!win) return; mod = 'pasif';
  // Kullanıcı istedi: Pasif yalnız kilitler; pencere yerinde ve görünür kalır (gizlenmez, en alta itilmez, görev çubuğu durumu değişmez)
  win.setIgnoreMouseEvents(true, { forward: true }); win.setFocusable(false);
  if (!perde && (!win.isVisible() || win.isMinimized())) { win.showInactive(); altaAl() } // yalnız ilk açılışta fon olarak en alta
  win.blur(); trayMenu();
  win.webContents.send('mod', 'pasif');
  if (!perde) goruntuPlanla(5000);
}
function aktif() {
  if (!win) return; mod = 'aktif';
  if (perde) { const p = perde; perde = null; setTimeout(() => { try { p.destroy() } catch { } }, 400) }
  win.setIgnoreMouseEvents(false); win.setFocusable(true);
  if (win.isMinimized()) win.restore();
  if (!win.isVisible()) win.show();
  win.focus(); trayMenu();
  win.webContents.send('mod', 'aktif');
}

/* ---------- Şifre penceresi ---------- */
function kilitAc() {
  const degisti = sifreTazele();
  if (kilit && !kilit.isDestroyed()) { if (degisti) kilit.reload(); kilit.show(); kilit.focus(); return }
  kilit = new BrowserWindow({
    width: 420, height: 345, frame: false, resizable: false, alwaysOnTop: true, skipTaskbar: false, show: false, center: true, backgroundColor: '#f8f2e7', icon: IKON, title: AD(),
    webPreferences: { preload: path.join(__dirname, 'kilit-preload.js'), contextIsolation: true, sandbox: true },
  });
  kilit.setMenu(null);
  kilit.loadFile(path.join(__dirname, 'kilit.html'));
  kilit.once('ready-to-show', () => { kilit.show(); kilit.focus() });
  kilit.on('closed', () => { kilit = null; if (mod === 'pasif' && win) { win.setIgnoreMouseEvents(true, { forward: true }); if (hazirGuncelleme) setTimeout(kurVeYenidenAc, 1500) } });
}
const kilitten = e => kilit && e.sender === kilit.webContents;
const HAK = 5, SURESI = 30; // bu kadar yanlıştan sonra bu kadar saniye beklenir
const kalan = () => Math.max(0, Math.ceil((bekle - Date.now()) / 1000));
ipcMain.handle('kilit-durum', e => { if (!kilitten(e)) return null; sifreTazele(); return { yeni: !cfg.sifre, ad: AD(), bekle: kalan(), surum: app.getVersion(), guncelleme: hazirGuncelleme } });
ipcMain.handle('kilit-dene', async (e, pw) => {
  if (!kilitten(e)) return { ok: false };
  sifreTazele();
  if (!cfg.sifre) { kilit.reload(); return { ok: false } } // dosya silinmiş: yeni şifre ekranına geç
  if (kalan()) return { ok: false, bekle: kalan() };
  let ok = false; try { ok = crypto.timingSafeEqual(Buffer.from(ozet(pw, cfg.sifre.salt), 'hex'), Buffer.from(cfg.sifre.hash, 'hex')) } catch (x) { console.error(x) }
  if (!ok) {
    if (++deneme >= HAK) { deneme = 0; bekle = Date.now() + SURESI * 1000; return { ok: false, bekle: SURESI } }
    return { ok: false, msg: 'Şifre yanlış. ' + (HAK - deneme) + ' deneme hakkınız kaldı.' };
  }
  deneme = 0; await acildi(); return { ok: true };
});
ipcMain.handle('kilit-kur', async (e, pw) => {
  if (!kilitten(e)) return { ok: false };
  sifreTazele();
  if (cfg.sifre) { kilit.reload(); return { ok: false } } // bu arada şifre konmuş: giriş ekranına geç
  if (String(pw || '').length < 4) return { ok: false, msg: 'Şifre en az 4 karakter olmalı.' };
  const salt = crypto.randomBytes(16).toString('hex'); cfg.sifre = { salt, hash: ozet(pw, salt) };
  if (!yaz()) { delete cfg.sifre; return { ok: false, msg: 'Şifre kaydedilemedi. Biraz sonra yeniden deneyin.' } }
  await acildi(); return { ok: true };
});
ipcMain.on('kilit-guncelle', e => { if (kilitten(e)) simdiGuncelle() });
ipcMain.on('kilit-kapat', e => { if (kilitten(e)) kilit.close() });
async function acildi() {
  if (kilit && !kilit.isDestroyed()) kilit.close();
  aktif();
  if (!cfg.kok) { const n = await klasorSec(); if (n) win.webContents.reload() }
}

/* ---------- Sağ alttaki simge ve kısayol tuşu ---------- */
function trayMenu() {
  if (!tray) return;
  tray.setToolTip((mod === 'aktif' ? AD() + ' (aktif)' : AD() + ' (pasif) · açmak için tıklayın yahut Ctrl+Alt+A') + ' · sürüm ' + app.getVersion());
  tray.setContextMenu(Menu.buildFromTemplate([
    mod === 'aktif' ? { label: 'Pasif yap', click: pasif } : { label: 'Aktif et (şifre)', click: kilitAc },
    { label: 'Kütüphane klasörünü değiştir', click: async () => { if (mod !== 'aktif') return kilitAc(); const n = await klasorSec(); if (n && win) win.webContents.reload() } },
    { label: 'Sayfayı yenile', click: () => win?.webContents.reload() },
    { type: 'separator' },
    { label: 'Sürüm ' + app.getVersion() + (hazirGuncelleme ? ' (yenisi indi)' : ''), enabled: false },
    ...(acilisSatiri() ? [{ label: acilisSatiri(), enabled: false }] : []),
    ...(gDurum ? [{ label: gDurum, enabled: false }] : []),
    ...(sDurum ? [{ label: sDurum, enabled: false }] : []),
    { label: 'Şimdi güncelle', click: () => simdiGuncelle() },
    { label: 'GitHub anahtarı', click: () => mod === 'aktif' ? anahtarAc() : kilitAc() },
    { label: 'Kapat (' + AD() + ')', click: () => { app.isQuitting = true; app.quit() } },
  ]));
}

/* ---------- Sayfanın güncellenmesi ve GitHub anahtarı ---------- */
let sDurum = '', anahtarWin = null, anahtarSoylendi = false;
async function sayfaBak() {
  if (!sayfa.acik()) return;
  const s = await sayfa.guncelle();
  sDurum = { yeni: 'Sayfa yenilendi (' + saat() + ')', guncel: 'Sayfa güncel (' + saat() + ' denetlendi)', anahtar: 'Yeni sürümler için GitHub anahtarı gerekli', hata: 'Sayfa denetlenemedi (' + saat() + ')' }[s]; trayMenu();
  if (s === 'yeni') win?.webContents.executeJavaScript('void window.ktpSurumBak?.()').catch(() => { }); // sayfa kendi yenileme kuralıyla (yazı yazılırken bekleyerek) yenilenir
  if (s === 'anahtar' && !anahtarSoylendi) { anahtarSoylendi = true; bildir('Yeni sürümler inemiyor. Sağ alttaki simgeye sağ tıklayıp "GitHub anahtarı"nı açın.') }
  if (s === 'yeni' || s === 'guncel') anahtarSoylendi = false;
}
function anahtarAc() {
  if (anahtarWin && !anahtarWin.isDestroyed()) return anahtarWin.focus();
  anahtarWin = new BrowserWindow({
    width: 520, height: 400, frame: false, resizable: false, alwaysOnTop: false, show: false, center: true, parent: win || undefined, backgroundColor: '#f8f2e7', icon: IKON, title: 'GitHub anahtarı',
    webPreferences: { preload: path.join(__dirname, 'anahtar-preload.js'), contextIsolation: true, sandbox: true },
  });
  anahtarWin.setMenu(null); anahtarWin.loadFile(path.join(__dirname, 'anahtar.html'));
  anahtarWin.once('ready-to-show', () => { anahtarWin.show(); anahtarWin.focus() }); anahtarWin.on('closed', () => { anahtarWin = null });
}
const anahtardan = e => anahtarWin && e.sender === anahtarWin.webContents;
ipcMain.handle('anahtar-durum', async e => anahtardan(e) ? !!await sayfa.anahtarOku() : null);
ipcMain.handle('anahtar-kaydet', async (e, t) => { if (!anahtardan(e)) return { ok: false }; const r = await sayfa.anahtarYaz(t); if (r.ok) { await kaynakSec(); sayfaBak(); gBak() } return r });
ipcMain.on('anahtar-github', e => { if (anahtardan(e)) shell.openExternal('https://github.com/settings/personal-access-tokens/new?name=Ajanda&description=' + encodeURIComponent('Ajanda programı yeni sürümleri indirir') + '&target_name=ecinnilerbirnokta&expires_in=none&contents=read') });
ipcMain.on('anahtar-kapat', e => { if (anahtardan(e)) anahtarWin.close() });
// Anahtar varsa programın kurulum dosyası da onunla iner (depo gizlenince herkese açık indirme adresi kapanır)
async function kaynakSec() { const token = await sayfa.anahtarOku(); if (token && guncelleyici) guncelleyici.setFeedURL({ provider: 'github', owner: 'ecinnilerbirnokta', repo: 'Ajanda', private: true, token }) }

/* ---------- Açılışta başlama, eski Chrome kısayolunu kaldırma ---------- */
function baslangic() {
  if (!app.isPackaged || process.platform !== 'win32') return;
  try { app.setLoginItemSettings({ openAtLogin: true, args: ['--baslangic'] }) } catch { }
  // Windows, oturum açılışında "Başlangıç" programlarını birkaç saniye (çoğu zaman 10 saniyeden fazla) bekletir.
  // Oturum açılışında çalışan bir Görev Zamanlayıcı görevi bu beklemeye girmez. Kurulamazsa bu kullanıcı için başlangıç gecikmesi kapatılır.
  // Görev XML ile kurulur: schtasks'ın varsayılanı pildeyken görevi hiç başlatmaz, düşük öncelik (7) verir ve 72 saat sonra kapatır.
  const exe = process.execPath, gv = 'v2|' + exe;
  if (cfg.gorev !== gv) {
    const { execFile } = require('child_process'), os = require('os');
    const x = v => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const kim = (process.env.USERDOMAIN ? process.env.USERDOMAIN + '\\' : '') + (process.env.USERNAME || os.userInfo().username);
    const xml = `<?xml version="1.0" encoding="UTF-16"?>
<Task version="1.2" xmlns="http://schemas.microsoft.com/windows/2004/02/mit/task">
  <RegistrationInfo><Description>Ajanda Masaüstü oturum açılınca hemen başlar</Description></RegistrationInfo>
  <Triggers><LogonTrigger><Enabled>true</Enabled><UserId>${x(kim)}</UserId></LogonTrigger></Triggers>
  <Principals><Principal id="Author"><UserId>${x(kim)}</UserId><LogonType>InteractiveToken</LogonType><RunLevel>LeastPrivilege</RunLevel></Principal></Principals>
  <Settings>
    <MultipleInstancesPolicy>IgnoreNew</MultipleInstancesPolicy>
    <DisallowStartIfOnBatteries>false</DisallowStartIfOnBatteries>
    <StopIfGoingOnBatteries>false</StopIfGoingOnBatteries>
    <AllowHardTerminate>true</AllowHardTerminate>
    <StartWhenAvailable>false</StartWhenAvailable>
    <IdleSettings><StopOnIdleEnd>false</StopOnIdleEnd><RestartOnIdle>false</RestartOnIdle></IdleSettings>
    <AllowStartOnDemand>true</AllowStartOnDemand>
    <Enabled>true</Enabled>
    <Hidden>false</Hidden>
    <ExecutionTimeLimit>PT0S</ExecutionTimeLimit>
    <Priority>4</Priority>
  </Settings>
  <Actions Context="Author"><Exec><Command>${x(exe)}</Command><Arguments>--baslangic --gorev</Arguments></Exec></Actions>
</Task>`;
    const dosya = path.join(app.getPath('userData'), 'gorev.xml');
    try { fs.writeFileSync(dosya, Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(xml.replace(/\n/g, '\r\n'), 'utf16le')])) } catch { }
    const yedek = () => execFile('schtasks', ['/Create', '/F', '/SC', 'ONLOGON', '/TN', 'Ajanda Masaustu', '/TR', `"${exe}" --baslangic --gorev`, '/RL', 'LIMITED'], { windowsHide: true, timeout: 15000 }, err => {
      if (!err) { cfg.gorev = 'v1|' + exe; kaydet() }
      execFile('reg', ['add', 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Serialize', '/v', 'StartupDelayInMSec', '/t', 'REG_DWORD', '/d', '0', '/f'], { windowsHide: true, timeout: 15000 }, () => { });
    });
    execFile('schtasks', ['/Create', '/F', '/TN', 'Ajanda Masaustu', '/XML', dosya], { windowsHide: true, timeout: 15000 }, err => {
      if (!err) { cfg.gorev = gv; kaydet() } else { console.error('görev:', err.message); yedek() }
    });
  }
  if (cfg.eskiKisayol) return;
  try {
    const dir = path.join(process.env.APPDATA || '', 'Microsoft', 'Windows', 'Start Menu', 'Programs', 'Startup');
    for (const n of fs.readdirSync(dir)) if (/ajanda/i.test(n) && /\.lnk$/i.test(n)) { try { fs.unlinkSync(path.join(dir, n)) } catch { } }
  } catch { }
  cfg.eskiKisayol = 1; kaydet();
}

/* ---------- Kendiliğinden güncelleme ---------- */
// Yeni sürüm arka planda iner; Ajanda pasifken sessizce kurulur ve şifre sormadan pasif açılır. Şifre ve ayarlar korunur.
let hazirGuncelleme = false, guncelleyici = null;
const BAYRAK = () => path.join(app.getPath('userData'), 'guncellendi');
// Bilgisayar 3 dakikadır kullanılmıyorken yahut Windows ekranı kilitliyken kurulur. Eskiden 10 dakika bekleniyordu; dizüstü çoğu
// zaman daha önce uykuya geçtiği için inen sürüm günlerce kurulmadan kalabiliyordu. "Şimdi güncelle" (hemen) hiç beklemez.
let istendi = false, ekranKilitli = false;
function kurVeYenidenAc(hemen) {
  if (!guncelleyici || !hazirGuncelleme) return;
  if (hemen !== true) {
    if (mod !== 'pasif' || (kilit && !kilit.isDestroyed())) return;
    try { if (!ekranKilitli && require('electron').powerMonitor.getSystemIdleTime() < 180) return } catch { }
  }
  try { fs.writeFileSync(BAYRAK(), '1') } catch { }
  app.isQuitting = true; guncelleyici.quitAndInstall(true, true);
}
function bildir(t) { try { new Notification({ title: AD(), body: t, icon: IKON }).show() } catch (e) { console.error(e) } }
function simdiGuncelle() {
  if (hazirGuncelleme) return kurVeYenidenAc(true);
  if (!guncelleyici) return bildir('Program yeni açıldı. Güncelleme için 10 saniye sonra yeniden deneyin.');
  if (istendi) return bildir('Güncelleme sürüyor.');
  istendi = true; gBak(); sayfaBak();
}
const istekBitti = t => { if (istendi) { istendi = false; bildir(t) } };
let gDurum = '', gBak = () => { };
const saat = () => new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
function gYaz(t) { gDurum = t; trayMenu() }
function guncelle() {
  if (!app.isPackaged) return;
  try {
    const { autoUpdater } = require('electron-updater');
    guncelleyici = autoUpdater; autoUpdater.autoDownload = true;
    // Programdan çıkınca kurulum YAPILMAZ: çıkıştan hemen sonra program yeniden açılınca kurulum onu kapatıyordu (kullanıcı: "şifreyi bile giremiyorum, kapatıyor kendini"). Kurulum yalnız bilgisayar boştayken yapılır ve program kendiliğinden yeniden açılır.
    autoUpdater.autoInstallOnAppQuit = false;
    autoUpdater.on('checking-for-update', () => gYaz('Güncelleme denetleniyor'));
    autoUpdater.on('update-not-available', () => { gYaz('Güncel (' + saat() + ' denetlendi)'); istekBitti('Program güncel. Sürüm ' + app.getVersion()) });
    autoUpdater.on('update-available', i => { gYaz('Yeni sürüm ' + (i && i.version || '') + ' iniyor'); if (istendi) bildir('Yeni sürüm iniyor. İnince program kapanıp kendiliğinden yeniden açılacak.') });
    autoUpdater.on('download-progress', p => { const y = Math.floor(p.percent || 0); if (y % 10 === 0) gYaz('Yeni sürüm iniyor: %' + y) });
    autoUpdater.on('error', e => { console.error('güncelleme:', e && e.message); gYaz('Güncelleme hatası (' + saat() + '): ' + String(e && e.message || e).split('\n')[0].slice(0, 70)); istekBitti('Güncelleme yapılamadı. İnternet bağlantınızı denetleyip yeniden deneyin.') });
    autoUpdater.on('update-downloaded', i => { hazirGuncelleme = true; gYaz('Yeni sürüm ' + (i && i.version || '') + ' indi; bilgisayar boşta kalınca kurulacak'); kilit?.webContents.send('guncelleme'); kurVeYenidenAc(istendi) });
    const pm = require('electron').powerMonitor; pm.on('lock-screen', () => { ekranKilitli = true; kurVeYenidenAc() }); pm.on('unlock-screen', () => { ekranKilitli = false });
    // Yeni sürüm en geç 10 dakika içinde fark edilsin (önceden 2 saatte bir bakılıyordu)
    gBak = () => { if (!hazirGuncelleme) autoUpdater.checkForUpdates().catch(() => { }) };
    // İnen sürüm, bilgisayar kullanılmıyorken kurulur
    setInterval(() => { if (hazirGuncelleme) kurVeYenidenAc() }, 60 * 1000);
    kaynakSec().catch(e => console.error(e)).then(() => setTimeout(gBak, 7 * 1000)); setInterval(gBak, 10 * 60 * 1000);
  } catch (e) { console.error(e) }
}

app.on('second-instance', (e, argv) => {
  if ((argv || []).includes('--baslangic')) return; // açılışta iki yoldan başlatıldıysa ikincisi sessizce kapanır
  if (mod === 'aktif') { win?.show(); win?.focus() } else kilitAc() });
app.whenReady().then(() => {
  SURE.electron = Date.now();
  if (process.platform === 'win32') app.setAppUserModelId('io.github.ecinnilerbirnokta.ajanda');
  if (process.platform === 'win32' || process.env.AJANDA_PERDE) perdeAc();
  anaPencere();
  setTimeout(() => { baslangic(); duvarGeriKoy() }, 3000);
  let sessiz = false; try { sessiz = fs.existsSync(BAYRAK()); if (sessiz) fs.unlinkSync(BAYRAK()) } catch { }
  if (!sessiz && !BASLANGIC) kilitAc();
  setTimeout(sayfaBak, 5000); setInterval(sayfaBak, 5 * 60 * 1000);
  setTimeout(guncelle, 8000); // güncelleyicinin yüklenmesi ilk görüntüyü geciktirmesin
  try { tray = new Tray(nativeImage.createFromPath(IKON).resize({ width: 16, height: 16 })); tray.on('click', () => mod === 'aktif' ? (win.show(), win.focus()) : kilitAc()); trayMenu() } catch (e) { console.error(e) }
  try { globalShortcut.register(KISAYOL, () => mod === 'aktif' ? pasif() : kilitAc()) } catch { }
});
app.on('window-all-closed', () => { if (app.isQuitting || !win) app.quit() });
app.on('will-quit', () => globalShortcut.unregisterAll());
