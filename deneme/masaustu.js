/* Masaüstü programının şifre penceresi ve güncellemesi. calistir.js'e girmez; Electron ister, elle koşulur:
   cd masaustu && npm ci && node node_modules/electron/install.js && cd ../deneme && xvfb-run -a node masaustu.js [sifre|guncelle]
   Güncelleyici taklittir: internetten bir şey inmez, kurulum yapılmaz. RESIM=klasör verilirse pencerenin görüntüleri oraya yazılır. */
const { _electron } = require('playwright'), fs = require('fs'), os = require('os'), path = require('path'), http = require('http'), assert = require('assert');
const KOK = path.join(__dirname, '..', 'masaustu'), RESIM = process.env.RESIM;
const giris = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'giris-')), 'giris.js');
fs.writeFileSync(giris, `
const M = require('module'), { app, powerMonitor } = require('electron'), EE = require('events');
const u = global.G = new EE(); u.kuruldu = 0; u.bakildi = 0; u.checkForUpdates = async () => { u.bakildi++ }; u.quitAndInstall = () => { u.kuruldu++ };
const es = M._load; M._load = function (a) { return a === 'electron-updater' ? { autoUpdater: u } : es.apply(this, arguments) };
Object.defineProperty(app, 'isPackaged', { get: () => true }); global.BOS = 0; powerMonitor.getSystemIdleTime = () => global.BOS; global.PM = powerMonitor;
require(${JSON.stringify(path.join(KOK, 'main.js'))});`);
const bekle = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const s = http.createServer((q, r) => { r.setHeader('content-type', 'text/html'); r.end('<title>Deneme</title>fon') }).listen(0); await new Promise(r => s.once('listening', r));
  const veri = fs.mkdtempSync(path.join(os.tmpdir(), 'veri-')), AYAR = path.join(veri, 'ayar.json'), oku = () => JSON.parse(fs.readFileSync(AYAR, 'utf8'));
  const ac = async (...ek) => { const a = await _electron.launch({ executablePath: path.join(KOK, 'node_modules/electron/dist/electron'), args: ['--no-sandbox', giris, ...ek], env: { ...process.env, NODE_OPTIONS: '', AJANDA_VERI: veri, AJANDA_ADRES: `http://localhost:${s.address().port}/` } }); await a.evaluate(({ dialog }) => { dialog.showOpenDialog = async () => ({ canceled: true, filePaths: [] }) }); return a };
  const kilit = async a => { for (let i = 0; i < 100; i++) { const p = a.windows().find(w => w.url().includes('kilit.html')); if (p && await p.locator('#s').textContent().catch(() => '')) return p; await bekle(100) } throw new Error('şifre penceresi yok') };
  const cagir = a => a.evaluate(({ app }) => { app.emit('second-instance', {}, []) }), yaz = async (p, x) => { await p.fill('#p1', x); await p.click('#b') }, m = p => p.locator('#m').textContent();
  const kapali = async a => { for (let i = 0; i < 50; i++) { if (!a.windows().some(w => w.url().includes('kilit.html'))) return; await bekle(100) } throw new Error('pencere kapanmadı') };
  const resim = async (p, ad) => { if (RESIM) await p.screenshot({ path: path.join(RESIM, ad + '.png') }) }, tamam = t => console.log('✓ ' + t);
  let a, p; const parca = process.argv[2] || '', bitti = () => { s.close(); console.log('Hepsi geçti'); process.exit(0) };
  if (parca !== 'guncelle') {
  a = await ac(); p = await kilit(a); await resim(p, 'yeni');
  await p.fill('#p1', 'elma1'); await p.fill('#p2', 'elma1'); await p.click('#b'); await kapali(a); assert(oku().sifre); assert(!fs.existsSync(AYAR + '.yeni')); tamam('ilk şifre konur ve dosyaya yazılır'); await a.close();

  a = await ac(); p = await kilit(a);
  await yaz(p, 'yanlis'); await p.waitForFunction(() => /4 deneme hakkınız kaldı/.test(document.getElementById('m').textContent)); await resim(p, 'yanlis');
  await p.check('#g'); assert.equal(await p.getAttribute('#p1', 'type'), 'text'); await p.uncheck('#g');
  for (let i = 0; i < 4; i++) { await yaz(p, 'yanlis'); await bekle(250) }
  assert.match(await m(p), /5 kez yanlış girildi\. \d+ saniye/); assert(await p.isDisabled('#b')); await resim(p, 'kilit'); tamam('5 yanlıştan sonra kilit ve kalan süre yazar');
  await p.click('#x'); await kapali(a); await cagir(a); p = await kilit(a); await bekle(300); assert.match(await m(p), /\d+ saniye sonra/); tamam('pencere yeniden açılınca süre sürer');
  await p.waitForFunction(() => !document.getElementById('b').disabled, null, { timeout: 35000 }); assert.match(await m(p), /yeniden deneyebilirsiniz/); await yaz(p, 'elma1'); await kapali(a); tamam('süre bitince doğru şifre açar');

  await a.evaluate(({ ipcMain, BrowserWindow }) => { const w = BrowserWindow.getAllWindows()[0]; ipcMain.emit('pasif', { sender: w.webContents }) });
  const eski = oku();
  // başka şifre dosyaya konur: program kapanmadan geçerli olur
  const c = require('crypto'), salt = c.randomBytes(16).toString('hex'); fs.writeFileSync(AYAR, JSON.stringify({ ...eski, sifre: { salt, hash: c.scryptSync('armut2', Buffer.from(salt, 'hex'), 32).toString('hex') } }));
  await cagir(a); p = await kilit(a); await yaz(p, 'elma1'); await p.waitForFunction(() => /yanlış/.test(document.getElementById('m').textContent)); await yaz(p, 'armut2'); await kapali(a); tamam('değişen dosyadaki şifre hemen geçerli');
  await a.evaluate(({ ipcMain, BrowserWindow }) => { const w = BrowserWindow.getAllWindows()[0]; ipcMain.emit('pasif', { sender: w.webContents }) });
  fs.writeFileSync(AYAR, '{bozuk'); await cagir(a); p = await kilit(a); assert(!await p.isVisible('#p2')); tamam('okunamayan dosya şifreyi düşürmez');
  fs.rmSync(AYAR); await p.fill('#p1', 'x'); await p.click('#b'); await p.waitForSelector('#p2:visible'); await p.fill('#p1', 'kiraz3'); await p.fill('#p2', 'kiraz3'); await p.click('#b'); await kapali(a); assert(oku().sifre); tamam('dosya silinince yeni şifre istenir');

  // Güncelleme
  await bekle(8500); const G = f => a.evaluate(f);
  await a.evaluate(({ ipcMain, BrowserWindow }) => { const w = BrowserWindow.getAllWindows()[0]; ipcMain.emit('pasif', { sender: w.webContents }) });
  await G(() => { G.emit('update-downloaded', { version: '9.9.9' }) }); assert.equal(await G(() => G.kuruldu), 0); tamam('kullanılırken kendiliğinden kurmaz');
  await cagir(a); p = await kilit(a); await p.waitForSelector('#k:visible'); await resim(p, 'guncelleme');
  await G(() => { BOS = 500; PM.emit('lock-screen') }); assert.equal(await G(() => G.kuruldu), 0); tamam('şifre penceresi açıkken kendiliğinden kurmaz');
  await G(() => { BOS = 0; PM.emit('unlock-screen') }); await p.click('#k'); await bekle(300); assert.equal(await G(() => G.kuruldu), 1); tamam('"şimdi kur" hemen kurar');
  await p.click('#x'); await kapali(a); await G(() => { PM.emit('lock-screen') }); assert.equal(await G(() => G.kuruldu), 2); tamam('Windows ekranı kilitlenince kurar'); await a.close();
  }
  if (parca !== 'sifre') {
  fs.rmSync(path.join(veri, 'guncellendi'), { force: true }); a = await ac(); p = await kilit(a); await bekle(8500); await a.evaluate(({ ipcMain, BrowserWindow }) => { ipcMain.emit('kilit-guncelle', { sender: BrowserWindow.getAllWindows().find(w => w.webContents.getURL().includes('kilit.html')).webContents }) });
  assert.equal(await a.evaluate(() => G.bakildi), 1); await a.evaluate(() => { G.emit('update-available', { version: '9.9.9' }); G.emit('update-downloaded', { version: '9.9.9' }) }); assert.equal(await a.evaluate(() => G.kuruldu), 1); tamam('"Şimdi güncelle" bakar, inince beklemeden kurar'); await a.close();
  }
  bitti();
})().catch(e => { console.error('✗', e); process.exit(1) });
