/* Özgür Müfredat, kitap bazlı medya bağlama, tüm bölüm yuvarlak kategorileri, renk paleti ve Havuz dil etiketleri (ktp-251) */
const { dosyalar, iste } = require('./ortak');
const veri = () => {
  const cats = {}, items = {};
  cats.kb = { s: 'kutuphane', name: 'Bilim Tarihi', parent: null, o: 1, _u: 1 };
  cats.vf = { s: 'video', name: 'Optik Dersleri', parent: null, o: 1, _u: 1 };
  cats.fl = { s: 'film', name: 'Belgeseller', parent: null, o: 1, _u: 1 };
  cats.nt = { s: 'not', name: 'Okuma Notları', parent: null, o: 1, _u: 1 };
  items.b1 = { s: 'kutuphane', cat: 'kb', t: 'Kitabü\'l-Menazır: Optik Tarihi', f: { yazar: 'İbnü\'l-Heysem', yil: 1021 }, c: 1, u: 1, _u: 1 };
  items.b2 = { s: 'kutuphane', cat: 'kb', t: 'Opticks', f: { yazar: 'Isaac Newton', yil: 1704 }, c: 2, u: 2, _u: 1 };
  items.v1 = { s: 'video', cat: 'vf', t: 'Antik Çağda Optik ve Görme Kuramları', f: { kanal: 'Bilim Kanalı' }, links: [{ l: 'İzle', u: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' }], c: 3, u: 3, _u: 1 };
  items.f1 = { s: 'film', cat: 'fl', t: 'Işık ve Optik Belgeseli', f: { yonetmen: 'Örnek Yönetmen', yil: 2020 }, c: 4, u: 4, _u: 1 };
  items.s1 = { s: 'site', cat: null, t: 'Stanford Optik Maddesi', f: { adres: 'https://plato.stanford.edu/' }, c: 5, u: 5, _u: 1 };
  items.ik1 = { s: 'iktibas', tr: 'iktibas', cat: null, t: 'Işık doğrusal yayılır ve göze nesneden gelir.', dl: [], c: 6, u: 6, _u: 1 };
  items.ik2 = { s: 'iktibas', tr: 'iktibas', cat: null, t: 'The light rays travel in straight lines and form an image.', dl: [], c: 7, u: 7, _u: 1 };
  items.ik3 = { s: 'iktibas', tr: 'iktibas', cat: null, t: 'در این کتاب از نور و بینایی سخن رفته است', dl: ['Farsça'], c: 8, u: 8, _u: 1 };
  return dosyalar({ items, cats });
};
module.exports = {
  async 'müfredat: kısıtsız tek satır oluşturma, serbest madde, link, başlık, tüm bölümlerden kayıt ve klasör ekleme'(o) {
    await o.koy(veri()); await o.ac(); await o.otur(); const { p } = o;
    const n0 = await o.e('return S.items.size');
    await o.e("go('mufredat')"); await o.otur();
    // Müfredat kendi yuvarlak klasörüne sahip olabilir
    await o.e("await ensureCat('mufredat','Bilim Çalışmaları',null);render()"); await o.otur();
    iste(await p.locator('#main .kyuv .kyt').count() === 1, 'Müfredat klasörü yuvarlak görünmedi');
    // Tek satırda dayatmasız oluşturma
    await p.fill('#mufHizAd', 'Optik Çalışmalarım');
    await p.press('#mufHizAd', 'Enter');
    await p.waitForSelector('#mufSerI');
    // Öneriler zorla açık değil (varsayılan kapalı)
    iste(await p.locator('#main .mufon[open]').count() === 0, 'öneri kutusu zorla açık geldi');
    // Serbest başlık, serbest madde ve YouTube linki ekleme
    await p.fill('#mufSerI', '# Antik Dönem'); await p.press('#mufSerI', 'Enter'); await o.otur();
    await p.fill('#mufSerI', 'Öklid Optik notlarını gözden geçir'); await p.press('#mufSerI', 'Enter'); await o.otur();
    await p.fill('#mufSerI', 'Optik Dersi | https://www.youtube.com/watch?v=abcdefghijk'); await p.press('#mufSerI', 'Enter'); await o.otur();
    iste(await p.locator('#main .mufs.mufbas').count() === 1, 'serbest ara başlık eklenmedi');
    iste(await p.locator('#main .mufs [data-yt]').count() === 1, 'serbest YouTube linki izle düğmesi vermedi');
    // Arşivden tüm bölümlerden (Site dahil) arama yaparak kayıt ekleme
    await p.click('#main [data-mufmalz]'); await p.waitForSelector('#mufMP');
    await p.fill('#mmQ', 'Optik');
    await p.check('#mufMP [data-mmk="b1"]');
    await p.check('#mufMP [data-mmk="s1"]');
    await p.click('#mmEk'); await o.otur();
    iste(await o.e('return S.items.size') === n0 + 1, 'kayıt kopyalandı');
    // Arşivdeki klasörü doğrudan listeye ekleme
    await p.click('#main [data-mufkll]'); await p.waitForSelector('#mufKP');
    await p.check('#mufKP [data-mkk="vf"]');
    await p.click('#mkKay'); await o.otur();
    iste(await p.locator('#main .mufs [data-klbgit="vf"]').count() === 1, 'klasör listeye eklenmedi');
    // İsteğe bağlı öneriyi kullanıcı açarsa ekleyebilir
    await p.click('#main .mufon summary');
    await p.click('#main .mufon [data-mufonek="v1"]'); await o.otur();
    // Sıralama, tamamlandı işareti, çıkarma orijinal kaydı silmez
    const say0 = await p.locator('#main .mufs').count();
    iste(say0 === 7, 'öğe sayısı yanlış: ' + say0);
    await p.check('#main .mufs[data-mufix="1"] [data-mufok="1"]'); await o.otur();
    iste(await o.e("return mufIlerleme(S.items.get(V.muf)).ok===1"), 'tamamlandı sayılmadı');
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
    iste(await p.locator('.kbbx .kbl [data-yt]').count() === 1, 'İzle düğmesi yok');
    await p.click('.kbbx .kbl [data-open="v1"]');
    await p.waitForSelector('.kbbx[data-kbbx="v1"] [data-open="b1"]');
    await p.click('.kbbx [data-open="b1"]'); await p.waitForSelector('.kbbx[data-kbbx="b1"]');
    await p.click('.kbbx [data-kbyeni="b1"]'); await p.waitForSelector('#kbYeniP');
    await p.fill('#kbYu', 'https://www.youtube.com/watch?v=abcdefghijk');
    await p.fill('#kbYt', 'İbnü\'l-Heysem Dersi');
    await p.click('#kbYF button.p');
    await p.waitForSelector('.kbbx .kbl :text("İbnü\'l-Heysem Dersi")');
    await o.yaz(); await o.kapat(); await o.ac(); await o.otur();
    iste(await o.e("return kbBul('b1').length===2"), 'yeniden açılınca kitap bağları kalmadı');
  },
  async 'genel tema, tüm programda yuvarlak kategoriler ve Havuz dil etiketi sistemi'(o) {
    await o.koy(veri()); await o.ac(); await o.otur(); const { p } = o;
    // Film ve Not bölümlerinde de kategoriler varsayılan olarak yuvarlak
    for (const sec of ['film', 'not', 'kutuphane']) {
      await o.e("go(a[0]);V.cat=null;render()", sec); await o.otur();
      iste(await p.locator('#main .kyuv .kyt').count() >= 1, sec + ': kategoriler yuvarlak değil');
    }
    // Tema paleti seçimi (Gece Obsidyen ve Zümrüt Kütüphane)
    await o.e('temaPan()'); await p.waitForSelector('#tmPan');
    await p.click('#tmPan [data-tmh="1"]'); await o.otur();
    iste(await o.e('return document.documentElement.dataset.theme') === 'dark', 'Gece Obsidyen koyu moda geçmedi');
    await p.click('#tmPan [data-tmh="3"]'); await o.otur();
    iste(await o.e('return getComputedStyle(document.documentElement).getPropertyValue("--band").trim()') === '#18362c', 'Zümrüt Kütüphane üst şerit rengi uygulanmadı');
    await p.click('#tmPan [data-tmx]');
    // Havuz dil etiketi şeridi, renkli rozetler ve toplu otomatik tanıma
    await o.e("go('iktibas')"); await o.otur();
    iste(await p.locator('#main .sfdlbar .sfdlc').count() >= 1, 'dil çip şeridi yok');
    iste(await p.locator('#main .sfr .sfdl').count() >= 1, 'renkli dil rozeti görünmedi');
    await p.click('#main [data-sf="diltani"]'); await o.otur();
    iste(await o.e("return (S.items.get('ik1').dl||[]).includes('Türkçe') && (S.items.get('ik2').dl||[]).includes('İngilizce')"), 'toplu dil tanıma çalışmadı');
    // Dile göre tek tık süzme
    await p.click('#main .sfdlbar [data-sf="dilsz|Farsça"]'); await o.otur();
    iste(await p.locator('#main .sfr').count() === 1, 'Farsça dil süzgeci çalışmadı');
  },
};
