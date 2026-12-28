/* Resim galerisi: akım klasörleri, hazır eserler, görseller, silinenin dönmemesi, ortak görünümler */
const fs = require('fs'), path = require('path'), { dosyalar, iste } = require('./ortak');
const R = path.resolve(__dirname, '..', 'resim'), D = JSON.parse(fs.readFileSync(path.join(R, 'liste.json'), 'utf8'));
const kur = async o => { await o.koy(dosyalar({ items: {}, cats: {} })); await o.ac(); await o.bekle(() => o.e("return meta('resimler').ek?.length").then(n => n === D.L.length), 'eserler eklenmedi', 30000) };
module.exports = {
  async 'resim: liste eksiksiz, görseli ya programda ya kaynağında, şapka yok'() {
    const ad = new Set(D.k.map(k => k.ad)), id = new Set(D.L.map(x => x.id)); iste(id.size === D.L.length, 'aynı kimlik iki kez');
    for (const k of D.k) iste(id.has(k.kapak) && D.L.some(x => x.k[0] === k.ad), 'klasör: ' + k.ad);
    for (const x of D.L) {
      iste(x.t && x.r && x.n && x.hak && /^https:\/\/(en\.wikipedia|commons\.wikimedia)\.org\/wiki\/File:/.test(x.u) && x.k.every(k => ad.has(k)), 'eksik: ' + x.id); iste(!/[âîûÂÎÛ]/.test([x.t, x.yer, x.tk, x.n, x.hak].join()), 'şapka: ' + x.id);
      iste(x.w ? /^[0-9a-f]\/[0-9a-f]{2}\/\S+\.(jpe?g|png)$/i.test(x.w) && x.wg > 0 : ['', 'k'].every(b => fs.existsSync(path.join(R, b, x.id + '.jpg'))), 'görsel: ' + x.id);
      iste(x.b === undefined || x.b.length && x.b.every(([l, u]) => l && !/[âîûÂÎÛ]/.test(l) && new URL(u).protocol === 'https:' && !/khanacademy|\s/.test(u)) && new Set(x.b.map(b => b[1])).size === x.b.length, 'bağlantı: ' + x.id);
    }
  },
  async 'resim: akımlar yuvarlak klasör olur, silinen eser dönmez, Klasör ekle çalışır'(o) {
    await kur(o); const { p } = o; await o.e('go("resim")'); await p.waitForSelector('#main .kyuv .kyt'); iste(await p.locator('#main .kyuv .kyt').count() === D.k.length, 'klasör sayısı');
    iste(await o.e("return items('resim').length") === D.L.length, 'eser sayısı'); iste(!await o.e("return items('resim').some(i=>!rgYol(i)||!rgYol(i,1))"), 'görselsiz eser');
    await p.click('#main [data-klekle]'); await p.waitForSelector('.ov input'); await p.fill('.ov input', 'Benim Akımım'); await p.keyboard.press('Enter'); await p.waitForSelector('#main .kyt:has-text("Benim Akımım")');
    await o.e("await copItem(S.items.get('rs-mona-lisa'))"); await o.yaz(); await o.kapat(); await o.ac(); await p.waitForTimeout(1500); iste(!await o.e("return S.items.has('rs-mona-lisa')") && await o.e("return items('resim').length") === D.L.length - 1, 'silinen döndü');
  },
  async 'resim: bilgi bağlantıları eser sayfasında; eski kayda bir kez eklenir, yazılana dokunmaz'(o) {
    await kur(o); const { p } = o, b = D.L.find(x => x.id === 'mona-lisa').b, kendi = { l: 'Kendi bağlantım', u: 'https://example.org/a' };
    await o.e('openItem("rs-mona-lisa")'); for (const [l, u] of b) iste(await p.locator(`a[href="${u}"]`).filter({ hasText: l }).count() > 0, 'sayfada yok: ' + l);
    /* 1. sürümden gelen klasör: hazır bağlantı yok, birinde kullanıcınınki var, biri silinmiş */
    await o.e("const i=S.items.get('rs-mona-lisa');await saveItem({...i,note:'Benim notum',links:[a[0]]});const j={...S.items.get('rs-rembrandt-gece-devriyesi')};delete j.links;await saveItem(j);await copItem(S.items.get('rs-vermeer-delft'));const m={...meta('resimler'),v:1};delete m.id;m.ek=m.ek.filter(k=>k!=='nigari-barbaros');await saveCat({...S.cats.get('rsk-turk-resmi'),name:'Türk resmi'});const l={...S.items.get('rs-levni-surname')};delete l.ck;await saveItem(l);S.items.delete('rs-nigari-barbaros');await saveMeta('resimler',m);S.meta.set('resimler',{...m,id:'resimler'})", kendi);
    await o.yaz(); await o.kapat(); await o.ac(); await o.bekle(() => o.e("return meta('resimler').v").then(v => v === 2), 'sürüm 2 olmadı', 30000);
    const m = await o.e("return S.items.get('rs-mona-lisa')"), n = await o.e("return S.items.get('rs-rembrandt-gece-devriyesi').links"); iste(m.note === 'Benim notum' && m.links[0].u === kendi.u && m.links.length === b.length + 1, 'kullanıcının kaydı bozuldu'); iste(n.length === D.L.find(x => x.id === 'rembrandt-gece-devriyesi').b.length, 'eski kayda bağlantı gelmedi');
    iste(!await o.e("return S.items.has('rs-vermeer-delft')"), 'silinen döndü');
    iste(await o.e("return S.cats.get('rsk-turk-resmi').name==='Osmanlı resmi'&&cats('resim').filter(c=>!c.parent).length===a[0]&&kd(S.items.get('rs-levni-surname'),new Set(['rsk-turk-resmi']))&&S.items.get('rs-levni-surname').cat==='rsk-minyatur'", D.k.length) , 'Osmanlı resmi klasörü');
  },
  async 'resim: üç görünüm, eser sayfası ve tam ekran'(o) {
    await kur(o); const { p } = o; await o.e('go("resim")'); await p.click('#main .kyt:has-text("Barok") .kyb'); await p.waitForFunction(() => window.__e('V.cat') === 'rsk-barok');
    const n = D.L.filter(x => x.k.includes('Barok')).length;
    for (const v of ['izgara', 'liste', 'kliste']) { await o.e('lvSet("resim",{v:a[0]});render()', v).catch(() => { }); await p.waitForFunction(n => new Set([...document.querySelectorAll('#main .grid [data-rid],#main ul.l [data-rid]')].map(x => x.dataset.rid)).size === n, n) }
    await o.e('openItem("rs-vermeer-inci-kupe")'); await p.waitForSelector('[data-rgb] img'); iste(await p.evaluate(async () => { const g = document.querySelector('[data-rgb] img'); await g.decode(); return g.naturalWidth > 900 }), 'büyük resim'); await p.click('[data-rgb]'); await p.waitForSelector('#lb .lbc'); iste((await p.textContent('#lb .lbc')).includes('Johannes Vermeer'), 'tam ekran yazısı');
  },
};
