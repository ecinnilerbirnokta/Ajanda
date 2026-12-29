const http = require('http'), fs = require('fs'), path = require('path');
const KOK = path.resolve(__dirname, '..'), V = '_Kutuphane/veri/', Y = '_Kutuphane/yedek/';
const TUR = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/json', '.css': 'text/css' };
const sunucu = () => new Promise(res => {
  const s = http.createServer((q, r) => {
    let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
    if (p === '/bos.html') { r.setHeader('content-type', 'text/html'); return r.end('<html></html>') }
    const f = path.join(KOK, p); if (!f.startsWith(KOK) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.statusCode = 404; return r.end() }
    r.setHeader('content-type', TUR[path.extname(f)] || 'application/octet-stream');
    // index.html tek blok içindedir; deneme içerideki değişkenlere __e ile ulaşır
    if (p === '/index.html') { let t = fs.readFileSync(f, 'utf8'); const i = t.indexOf('/*EK-SON*/'); if (i < 0) throw new Error('EK-SON bulunamadı'); return r.end(t.slice(0, i) + ';window.__e=c=>eval(c);' + t.slice(i)) }
    fs.createReadStream(f).pipe(r);
  }).listen(0, () => res({ url: 'http://localhost:' + s.address().port + '/', kapat: () => s.close() }));
});
const bugun = (n = 0) => { const d = new Date(Date.now() - n * 864e5); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') };
/* n uydurma kayıt */
function ornek(n = 40) {
  const items = {}, cats = {}, B = ['kutuphane', 'film', 'iktibas', 'not', 'muzik'];
  for (const s of B) for (const k of [0, 1]) cats['c-' + s + k] = { s, name: 'Klasör ' + s + ' ' + k, parent: null, o: k, _u: 1 };
  for (let i = 0; i < n; i++) { const s = B[i % 5]; items['x' + i] = { s, t: 'Deneme kaydı ' + i, cat: 'c-' + s + i % 2, f: { yil: 1900 + i }, note: 'Kısa not ' + i, c: 1.7e12 + i, u: 1.7e12 + i, _u: 1.7e12 + i } }
  return { items, cats };
}
const dosyalar = (o = ornek(), ek = {}) => ({ [V + 'items.json']: JSON.stringify(o.items), [V + 'cats.json']: JSON.stringify(o.cats), [V + 'meta.json']: '{}', [V + 'cop.json']: '{}', ...ek });

class Ortam {
  constructor(ctx, url) { this.ctx = ctx; this.url = url; this.hata = [] }
  async sayfa() { const p = this.p = await this.ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', e => { /* Playwright'ın service worker engeli, bağlantı okuyan kapalı çerçevede kendisi hata yazar; uygulamanın hatası değildir */ if (!/serviceWorker' property.*sandboxed/.test(e.message)) this.hata.push(e.message.slice(0, 300)) }); p.on('dialog', d => d.accept().catch(() => { })); return p }
  async koy(F) {
    if (!this.p) await this.sayfa(); if (!this.p.url().startsWith(this.url)) await this.p.goto(this.url + 'bos.html');
    await this.p.evaluate(async F => { for (const [p, t] of Object.entries(F)) { const ps = p.split('/'); let d = await navigator.storage.getDirectory(); for (const x of ps.slice(0, -1)) d = await d.getDirectoryHandle(x, { create: true }); if (t === null) { await d.removeEntry(ps.at(-1)).catch(() => { }); continue } const w = await (await d.getFileHandle(ps.at(-1), { create: true })).createWritable(); await w.write(t); await w.close() } }, F);
  }
  async oku(yol) { return this.p.evaluate(async y => { try { const ps = y.split('/'); let d = await navigator.storage.getDirectory(); for (const x of ps.slice(0, -1)) d = await d.getDirectoryHandle(x); return await (await (await d.getFileHandle(ps.at(-1))).getFile()).text() } catch { return null } }, yol) }
  async json(yol) { return JSON.parse(await this.oku(yol)) }
  async liste(yol) { return this.p.evaluate(async y => { try { let d = await navigator.storage.getDirectory(); for (const x of y.split('/').filter(Boolean)) d = await d.getDirectoryHandle(x); const L = []; for await (const n of d.keys()) L.push(n); return L.sort() } catch { return [] } }, yol) }
  async ac(hazir = true) { if (!this.p) await this.sayfa(); await this.p.goto(this.url); await this.p.waitForFunction(h => window.__e && (!h || window.__e('S.ok')), hazir, { timeout: 20000 }) }
  /* bölüm açılınca bir kerelik işler (Müzik listeleri, Gitgel'in ilk düzeni) bitince sayfa bir daha çizilir; yavaş makinede bu, ölçümün ortasına denk geliyordu. Notların Havuz'a bir kerelik taşınması da (açılıştan 5 sn sonra, sırasında geri alma adımı yazılmaz) burada bitirilir; hazır video ve podcast kayıtlarının bir kerelik eklenmesi de beklenir, o da sonunda sayfayı bir daha çizer ve açık menüyü kapatır. Sayfa 350 ms yeniden çizilmeyene kadar beklenir */
  otur() { return this.e('while(SFT_IS)await new Promise(r=>setTimeout(r,50));if(window.KTP?.ROOT?.ok&&!sfHazir())await sfTasi(1);const k0=performance.now();while(window.KTP?.ROOT?.ok&&!(meta("kdo").v>=KDO_V&&meta("podek").ek?.length>=PODL.length&&meta("podek").mz&&meta("klyol").vd)&&performance.now()-k0<10000)await new Promise(r=>setTimeout(r,50));const M=document.getElementById("main");let y=M.firstElementChild,t=performance.now();const b=t;while(performance.now()-t<350&&performance.now()-b<15000){await new Promise(r=>setTimeout(r,30));if(M.firstElementChild!==y||mzIs){y=M.firstElementChild;t=performance.now()}}') }
  async kapat() { await this.p.goto(this.url + 'bos.html') }
  /* uygulamanın içinde çalıştır */
  e(kod, ...a) { return this.p.evaluate(([k, a]) => { window.__a = a; return window.__e('(async()=>{const a=window.__a;' + k + '})()') }, [kod, a]) }
  async bekle(fn, ad, sure = 8000) { const t = Date.now(); let s; while (Date.now() - t < sure) { try { s = await fn(); if (s) return s } catch { } await new Promise(r => setTimeout(r, 120)) } throw new Error('olmadı: ' + ad) }
  /* bekleyen yazmaları dosyaya indir */
  yaz() { return this.e('await surSira;await KTP.flushAll()') }
}
const iste = (k, ad) => { if (!k) throw new Error(ad) };
module.exports = { sunucu, Ortam, ornek, dosyalar, bugun, iste, V, Y };
