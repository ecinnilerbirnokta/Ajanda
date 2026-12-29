/* Klasik Düşünce Okulu: ders dizilerinin tasnifi, silinenin dönmemesi, dizide ders ders ilerleme (taklit oynatıcıyla) */
const fs = require('fs'), path = require('path'), { dosyalar, iste } = require('./ortak');
const D = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', 'kdo.json'), 'utf8'));
const kur = async o => { await o.koy(dosyalar({ items: {}, cats: {} })); await o.ac(); await o.bekle(() => o.e("return meta('kdo').ek?.length").then(n => n === D.L.length), 'diziler eklenmedi', 30000) };
const taklit = o => o.p.evaluate(() => {
  window.YT = { Player: class {
    constructor(d, a) { this.v = a.videoId || ''; this.t = 0; this.d = 1; this.E = {}; for (const [k, f] of Object.entries(a.events || {})) this.addEventListener(k, f); if (a.videoId) window.__P = this; setTimeout(() => this.ver('onReady'), 5) }
    addEventListener(k, f) { (this.E[k] = this.E[k] || []).push(f) } ver(k, data) { for (const f of this.E[k] || []) f({ data }) }
    cuePlaylist(q) { this.l = window.__L[q.list] || [] } getPlaylist() { return this.l } getVideoData() { return { video_id: this.v, title: 'Başlık ' + this.v } } getDuration() { return 3600 } getCurrentTime() { return this.t } getPlayerState() { return this.d }
    loadVideoById(q) { this.v = q.videoId; this.t = q.startSeconds || 0; this.d = 1; setTimeout(() => this.ver('onStateChange', 1), 5) } seekTo(t) { this.t = t } playVideo() { } pauseVideo() { this.d = 2 } setPlaybackRate() { } destroy() { }
  } }
});
const bul = f => D.L.find(f), durum = o => o.e("return {v:DR.vid,n:DR.dz?.n,k:DR.dz?.L.length,o:__P.v,ad:DR.el.querySelector('.rt').textContent,y:DR.el.querySelector('.ytx').href}");
const ac = async (o, x, L) => { await o.p.evaluate(L => { window.__L = L }, { [x.l]: L }); await o.e("await ytOpen(izlU(S.items.get(a[0])),a[0])", 'kdo-' + x.l) };
module.exports = {
  async 'kdo: liste eksiksiz, her dizi bir kez, şapka yok'() {
    const k = new Set(D.k.map(x => x.id)); iste(new Set(D.L.map(x => x.l)).size === D.L.length, 'aynı liste iki kez'); iste(new Set(D.L.map(x => x.k + x.t + x.h)).size === D.L.length, 'aynı ad iki kez');
    for (const x of D.L) iste(k.has(x.k) && x.t && /^PL[\w-]+$/.test(x.l) && /^[\w-]{11}$/.test(x.v) && x.n > 0 && !/[âîûÂÎÛ]/.test(x.t + x.h), 'bozuk: ' + x.t);
    for (const c of D.k) iste(D.L.some(x => x.k === c.id) || D.k.some(y => y.ust === c.id), 'boş klasör: ' + c.ad);
  },
  async 'kdo: klasörler Video bölümünde açılır, silinen dizi dönmez'(o) {
    await kur(o); const { p } = o; await o.e('go("video")'); await p.click('#main .kyt:has-text("Klasik Düşünce Okulu") .kyb'); await p.waitForSelector('#main .kyt:has-text("Tasavvuf")');
    iste(await p.locator('#main .kyuv .kyt').count() === D.k.filter(k => !k.ust).length, 'klasör sayısı'); iste(!await o.e("return cats('video').some(c=>!logoVar(c))"), 'logosuz klasör'); await p.click('#main .kyt:has-text("Felsefe") .kyb'); await p.waitForSelector('#main .kyt:has-text("Antik Yunan")');
    const x = bul(x => x.h); await o.e("await copItem(S.items.get(a[0]))", 'kdo-' + x.l); await o.yaz(); await o.kapat(); await o.ac(); await p.waitForTimeout(1500); iste(await o.e("return items('video').filter(i=>i.id.startsWith('kdo-')).length") === D.L.length - 1 && !await o.e("return S.items.has(a[0])", 'kdo-' + x.l), 'silinen döndü');
  },
  async 'kdo: dersler sırayla sürer, ders seçilir, kalınan ders hatırlanır, not kendi dersine yazılır'(o) {
    await kur(o); await taklit(o); const { p } = o, x = bul(x => !x.ters && !x.par), L = [x.v, 'ikinciders1', 'ucuncuders1']; await ac(o, x, L); let d = await durum(o); iste(d.v === x.v && d.n === 0 && d.k === 3, 'açılış: ' + JSON.stringify(d));
    await o.e("__P.d=0;__P.ver('onStateChange',0)"); await p.waitForTimeout(80); d = await durum(o); iste(d.o === L[1] && d.v === L[1] && d.ad === 'Başlık ' + L[1] && d.y.includes(L[1]), 'ders bitince: ' + JSON.stringify(d));
    await o.e("__P.t=754;DR.el.querySelector('.ytN').value='İkinci dersin notu';await ytNote()"); await o.bekle(() => o.e("return S.items.get(a[0]).notes?.[0]", 'kdo-' + x.l).then(n => n?.yt === L[1] && n.s === 754), 'not dersine yazılmadı');
    await p.selectOption('.dzs', '2'); d = await durum(o); iste(d.o === L[2] && d.n === 2, 'seçilen ders: ' + JSON.stringify(d)); iste(await p.locator('#drd [data-cln="1"]').isDisabled(), 'son derste Sonraki açık'); await p.click('#drd [data-cln="-1"]'); d = await durum(o); iste(d.n === 1 && await o.e('return __P.t') === 754, 'önceki ders kaldığı yerden: ' + JSON.stringify(d));
    await o.e('ilrYaz(DR);drClose()'); iste(await o.e("return ilrO(S.items.get(a[0]),ilrAl())", 'kdo-' + x.l) > .39, 'ilerleme'); await ac(o, x, L); d = await durum(o); iste(d.v === L[1] && d.n === 1, 'kalınan ders: ' + JSON.stringify(d));
    await o.e('drClose();await ytOpen("https://youtu.be/ucuncuders1?t=30",a[0])', 'kdo-' + x.l); d = await durum(o); iste(d.v === L[2] && d.n === 2, 'nottan açılan ders: ' + JSON.stringify(d));
  },
  async 'kdo: ters dizilmiş liste ilk dersten başlar, parça liste yalnız kendi derslerini sayar, okunmayan listede ders yine açılır'(o) {
    await kur(o); await taklit(o); const t = bul(x => x.ters), q = bul(x => x.par); await ac(o, t, ['sonders0001', 'ortaders001', t.v]); let d = await durum(o); iste(d.v === t.v && d.n === 0, 'ters: ' + JSON.stringify(d)); await o.e('clGec(1)'); d = await durum(o); iste(d.o === 'ortaders001', 'tersin ikincisi: ' + d.o); await o.e('drClose()');
    await ac(o, q, ['oncekiders1', q.v, ...Array.from({ length: 60 }, (_, i) => 'digerders' + String(i).padStart(2, '0'))]); d = await durum(o); iste(d.v === q.v && d.n === 0 && d.k === q.n, 'parça: ' + JSON.stringify(d)); await o.e('drClose()');
    const b = bul(x => !x.ters && !x.par); const s = o.e("await ytOpen(izlU(S.items.get(a[0])),a[0]);return !DR.dz", 'kdo-' + b.l); iste(await s, 'boş liste'); iste((await durum(o)).v === b.v, 'boş listede ders');
  },
};
