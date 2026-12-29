/* İlgili kitaplar ve videolar: konu bağları kendiliğinden kurulur, elle değişir, kayıt kopyalanmaz */
const { dosyalar, iste } = require('./ortak');
const veri = () => {
  const cats = {}, items = {}, k = (id, s, name, parent = null) => { cats[id] = { s, name, parent, o: 1, _u: 1 } }, i = (id, s, cat, t, f = {}) => { items[id] = { s, cat, t, f, c: 1, u: 1, _u: 1 } };
  k('kf', 'kutuphane', 'Felsefe'); k('ky', 'kutuphane', 'Antik Yunan ve Latin', 'kf'); k('ke', 'kutuphane', 'Epistemoloji', 'kf'); k('kt', 'kutuphane', 'Tasavvuf'); k('km', 'kutuphane', 'Müzik'); k('kmt', 'kutuphane', 'Klasik Türk Musikisi', 'km'); k('kmb', 'kutuphane', 'Batı Müziği', 'km'); k('kg', 'kutuphane', 'Görsel Arşiv');
  k('vf', 'video', 'Felsefe'); k('vp', 'video', 'Platon', 'vf'); k('vh', 'video', 'Hegel', 'vf'); k('vt', 'video', 'Tasavvuf'); k('va', 'video', "İbnü'l-Arabi", 'vt'); k('vk', 'video', 'Kelam'); k('ve', 'video', 'Eşari', 'vk'); k('mo', 'muzik', 'Klasik Osmanlı Musikisi'); k('mb', 'muzik', 'Klasik Batı Musikisi');
  i('b1', 'kutuphane', 'ky', 'Platon Düşüncesinde Tekhne', { yazar: 'Bir Yazar' }); i('b2', 'kutuphane', 'kf', 'Felsefeye Giriş'); i('b3', 'kutuphane', 'kt', "Fusûsü'l-Hikem", { yazar: "İbnü'l-Arabî" }); i('b4', 'kutuphane', 'kt', 'Tasavvuf Tarihi'); i('b5', 'kutuphane', 'kmt', 'Hoş Sada'); i('b6', 'kutuphane', 'kmb', 'Senfoniler'); i('b7', 'kutuphane', 'kg', 'Kuşlar'); i('b8', 'kutuphane', 'kg', "Dîvân-ı Eş'âr"); i('b9', 'kutuphane', 'ke', 'Bilgi Nedir');
  i('v1', 'video', 'vp', 'Devlet, Platon'); i('v2', 'video', 'vh', 'Tinin Görüngübilimi'); i('v3', 'video', 'va', 'Fütuhat Dersleri'); i('v4', 'video', 've', 'el-Lüma Dersleri'); i('m1', 'muzik', 'mo', 'Beste'); i('m2', 'muzik', 'mb', 'Sonat');
  return dosyalar({ items, cats });
};
/* hazır video ve podcastler ölçüme karışmasın */
const sade = async o => { await o.otur(); await o.e("for(const k of [...S.items.keys()])if(/^(kdo|pod)-/.test(k))S.items.delete(k)") };
const git = async (o, s, c) => { await o.e('go(a[0],{cat:a[1]})', s, c); await o.p.waitForTimeout(150); return o.e("return [...document.querySelectorAll('#main .ilg .okkray>.okkk')].map(x=>x.dataset.open)") };
const kur = async o => { await o.koy(veri()); await o.ac(); await sade(o) }, es = (a, b, ad) => iste(a.join() === b, ad + ': ' + a.join());
module.exports = {
  async 'ilgili: konular iki yönde bağlanır, müzik kitapları Müzik\'te, ilgisiz klasörde şerit yok'(o) {
    await kur(o); const n = await o.e('return S.items.size');
    let L = await git(o, 'kutuphane', 'kf'); iste(L.includes('v1') && L.includes('v2') && !L.includes('v3'), 'Felsefe: ' + L); iste(await o.p.textContent('#main .ilg .okkh b') === 'İlgili videolar', 'başlık');
    L = await git(o, 'kutuphane', 'ky'); iste(L.includes('v1') && !L.includes('v2'), 'Antik Yunan: ' + L); L = await git(o, 'kutuphane', 'ke'); iste(L.includes('v2') && /Felsefe konusundan/.test(await o.p.textContent('#main .ilg small')), 'üst klasörden: ' + L);
    L = await git(o, 'video', 'vp'); iste(L[0] === 'b1' && !L.includes('b4'), 'Platon: ' + L); es(await git(o, 'video', 'va'), 'b3', 'İbnü\'l-Arabi'); es(await git(o, 'video', 've'), '', 'Eşari şiir kitabını aldı');
    L = await git(o, 'muzik', null); es([...L].sort(), 'b5,b6', 'Müzik kökü'); iste((await git(o, 'muzik', 'mo'))[0] === 'b5' && (await git(o, 'muzik', 'mb'))[0] === 'b6', 'Müzik klasöründe sıra');
    es(await git(o, 'kutuphane', 'kg'), '', 'ilgisiz'); iste(!await o.p.locator('#main .ilg,#main .ilgin').count(), 'boş şerit'); es(await git(o, 'video', null), '', 'Video kökü'); iste(await o.e('return S.items.size') === n, 'kayıt kopyalandı');
    await git(o, 'video', 'vp'); await o.p.click('#main .ilg [data-ilggit="kf-platon"]'); iste(await o.e('return V.sec+V.cat') === 'kutuphanekf-platon', 'klasöre git');
  },
  async 'ilgili: bağ elle eklenir, kaldırılır, geri alınır, yeniden açılınca durur'(o) {
    await kur(o); const { p } = o; await git(o, 'kutuphane', 'kg');
    await p.click('#main h2[data-kimh]', { button: 'right' }); await p.locator('#sagMenu>button', { hasText: 'Diğer işler' }).click(); await p.locator('#sagMenu>button', { hasText: 'bağları düzenle' }).click(); await p.check('#ilgP [data-ilgk="vh"]'); await p.fill('#ilgP .ilgq', 'fütuhat'); await p.check('#ilgP [data-ilgi="v3"]'); await p.click('#ilgP .ilgtm'); await p.waitForSelector('#main .ilg');
    es((await git(o, 'kutuphane', 'kg')).sort(), 'v2,v3', 'elle eklenen'); iste((await git(o, 'video', 'vh')).join().includes('b7'), 'öteki yönde bağ');
    let L = await git(o, 'video', 'vp'); await o.e("document.querySelector('#main .ilg .okkk[data-open=b1]').dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:300,clientY:300}))"); await p.locator('#sagMenu>button', { hasText: 'Bu şeritten kaldır' }).click(); await p.waitForTimeout(200);
    iste(L.includes('b1') && !(await git(o, 'video', 'vp')).includes('b1') && await o.e("return S.items.has('b1')"), 'şeritten kaldırma'); await o.yaz(); await o.kapat(); await o.ac(); await sade(o);
    iste(!(await git(o, 'video', 'vp')).includes('b1') && (await git(o, 'kutuphane', 'kg')).length === 2, 'yeniden açılınca');
    await git(o, 'kutuphane', 'kg'); await p.click('#main [data-ilgduz]'); await p.uncheck('#ilgP [data-ilgk="vh"]'); await p.click('#ilgP .ilgtm'); await p.waitForTimeout(200); es(await git(o, 'kutuphane', 'kg'), 'v3', 'klasör bağı kalktı'); await o.e('await GERI.pop().fn()'); iste((await git(o, 'kutuphane', 'kg')).length === 2, 'geri al');
    await p.click('#main [data-ilgduz]'); await p.click('#ilgP .ilgsf'); await p.waitForTimeout(200); es(await git(o, 'kutuphane', 'kg'), '', 'kendiliğinden bağlara dönüş');
  },
  async 'ilgili: şerit boyu, daraltma ve kapatma; Kapak şeridine karışmaz'(o) {
    await kur(o); const { p } = o; await git(o, 'kutuphane', 'kf'); await p.click('#main .ilgin'); await p.waitForTimeout(600); const b = await p.locator('#main .ilg').boundingBox(); const y = b.y + b.height - 2; await p.mouse.move(b.x + 200, y); await p.mouse.down(); await p.mouse.move(b.x + 200, y + 40, { steps: 4 }); await p.mouse.up(); await p.waitForTimeout(150);
    const h = await o.e("return [kkLs('ktp.okkh.ilg.kutuphane',0),kkLs('ktp.okkh.kutuphane',0)]"); iste(h[0] > b.height + 20 && !h[1], 'boy: ' + h); await o.e('render()'); iste(Math.abs((await p.locator('#main .ilg').boundingBox()).height - h[0]) < 3, 'boy çizimde');
    await o.e("await parYaz(['ok:ilg-kutuphane'],{kk:'#224466'},'','Renk')"); await p.waitForTimeout(150); iste(await o.e("return getComputedStyle(document.querySelector('#main .ilg')).backgroundColor") === 'rgb(34, 68, 102)', 'biçim panelinin rengi');
    await p.click('#main [data-ilgkat]'); iste(await p.locator('#main .ilg.katli').count() === 1 && !await p.locator('#main .ilg .okkk').count(), 'daraltma'); await p.click('#main [data-ilgkat]');
    await o.e("ilgKapa('kf',1)"); await p.waitForSelector('#main .ilg', { state: 'detached' }); await p.click('#main h2[data-kimh]', { button: 'right' }); await p.locator('#sagMenu>button', { hasText: 'Diğer işler' }).click(); await p.locator('#sagMenu>button', { hasText: 'şeridini göster' }).click(); await p.waitForSelector('#main .ilg');
  },
};
