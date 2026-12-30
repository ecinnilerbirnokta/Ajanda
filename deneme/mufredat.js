/* Müfredat (karma tematik çalışma planları) ve kitap bazlı özel medya bağlama */
const { dosyalar, iste } = require('./ortak');
const veri = () => {
  const cats = {}, items = {};
  cats.kb = { s: 'kutuphane', name: 'Bilim Tarihi', parent: null, o: 1, _u: 1 };
  cats.vf = { s: 'video', name: 'Optik Dersleri', parent: null, o: 1, _u: 1 };
  items.b1 = { s: 'kutuphane', cat: 'kb', t: 'Kitabü\'l-Menazır: Optik Tarihi', f: { yazar: 'İbnü\'l-Heysem', yil: 1021 }, c: 1, u: 1, _u: 1 };
  items.b2 = { s: 'kutuphane', cat: 'kb', t: 'Opticks', f: { yazar: 'Isaac Newton', yil: 1704 }, c: 2, u: 2, _u: 1 };
  items.v1 = { s: 'video', cat: 'vf', t: 'Antik Çağda Optik ve Görme Kuramları', f: { kanal: 'Bilim Kanalı' }, links: [{ l: 'İzle', u: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' }], c: 3, u: 3, _u: 1 };
  items.f1 = { s: 'film', cat: null, t: 'Işık ve Optik Belgeseli', f: { yonetmen: 'Örnek Yönetmen', yil: 2020 }, c: 4, u: 4, _u: 1 };
  items.n1 = { s: 'not', cat: null, t: 'Optik Okuma Notlarım', note: 'İbnü\'l-Heysem ve ışık kırılması', c: 5, u: 5, _u: 1 };
  return dosyalar({ items, cats });
};
module.exports = {
  async 'müfredat: karma konu planı oluşturma, otomatik öneri, aşama, sıralama, ilerleme ve kopyasız koruma'(o) {
    await o.koy(veri()); await o.ac(); await o.otur(); const { p } = o;
    const n0 = await o.e('return S.items.size');
    await o.e("go('mufredat')"); await o.otur();
    await p.click('#main [data-mufyeni="1"]'); await p.waitForSelector('#mufFP');
    await p.fill('#mfT', 'Antik\'ten Günümüze Optik');
    await p.fill('#mfK', 'optik, ışık, görme');
    await p.fill('#mfA', '1. Antik Çağ, 2. İslam Bilimi, 3. Modern');
    await p.click('#mufF button.p');
    await p.waitForSelector('#main .mufon');
    // arşivden mevcut kitap, video, film ve not otomatik önerilir
    const onrSay = await p.locator('#main .mufon [data-mufonek]').count();
    iste(onrSay >= 4, 'otomatik öneri eksik: ' + onrSay);
    await p.click('#main .mufon [data-mufonek="b1"]'); await o.otur();
    await p.click('#main .mufon [data-mufonek="v1"]'); await o.otur();
    await p.click('#main .mufon [data-mufonek="f1"]'); await o.otur();
    // hiçbir kitap/video/film kopyalanmaz (yalnız 1 müfredat kaydı eklendi)
    iste(await o.e('return S.items.size') === n0 + 1, 'kayıt kopyalandı');
    iste(await p.locator('#main .mufs').count() === 3, '3 malzeme eklenmedi');
    // sıralama ve tamamlandı işareti
    await p.click('#main .mufs[data-mufix="1"] [data-mufup="1"]'); await o.otur();
    iste(await o.e("return S.items.get(V.muf).ogeler[0].id==='v1'"), 'yukarı taşıma çalışmadı');
    await p.check('#main .mufs[data-mufix="0"] [data-mufok="0"]'); await o.otur();
    iste(await o.e("return mufIlerleme(S.items.get(V.muf)).ok===1"), 'tamamlandı sayılmadı');
    // plandan çıkarma orijinal kaydı silmez
    await p.click('#main .mufs[data-mufix="2"] [data-mufcik="2"]'); await o.otur();
    iste(await o.e("return S.items.has('f1')&&S.items.get(V.muf).ogeler.length===2"), 'orijinal film silindi');
    await o.yaz(); await o.kapat(); await o.ac(); await o.otur();
    await o.e("go('mufredat')"); await o.otur();
    iste(await p.locator('#main .mufk').count() === 1, 'yeniden açılınca müfredat kalmadı');
  },
  async 'müfredat: kitap bazlı özel video/film bağlama iki yönlü çalışır, yeni video eklenir'(o) {
    await o.koy(veri()); await o.ac(); await o.otur(); const { p } = o;
    await o.e("openItem('b1')"); await p.waitForSelector('.kbbx[data-kbbx="b1"]');
    await p.click('.kbbx [data-kbsec="b1"]'); await p.waitForSelector('#kbSecP');
    await p.check('#kbSecP [data-kbk="v1"]'); await p.click('#kbKay');
    await p.waitForSelector('.kbbx .kbl [data-open="v1"]');
    // YouTube videosu doğrudan ▶ İzle düğmesiyle görünür
    iste(await p.locator('.kbbx .kbl [data-yt]').count() === 1, 'İzle düğmesi yok');
    // ters yönde: video açılınca bağlı kitap görünür
    await p.click('.kbbx .kbl [data-open="v1"]');
    await p.waitForSelector('.kbbx[data-kbbx="v1"] [data-open="b1"]');
    // kitap sayfasından yeni video ekleyip bağlama
    await p.click('.kbbx [data-open="b1"]'); await p.waitForSelector('.kbbx[data-kbbx="b1"]');
    await p.click('.kbbx [data-kbyeni="b1"]'); await p.waitForSelector('#kbYeniP');
    await p.fill('#kbYu', 'https://www.youtube.com/watch?v=abcdefghijk');
    await p.fill('#kbYt', 'İbnü\'l-Heysem Dersi');
    await p.click('#kbYF button.p');
    await p.waitForSelector('.kbbx .kbl :text("İbnü\'l-Heysem Dersi")');
    await o.yaz(); await o.kapat(); await o.ac(); await o.otur();
    iste(await o.e("return kbBul('b1').length===2"), 'yeniden açılınca kitap bağları kalmadı');
  },
};
