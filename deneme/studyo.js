/* Kotasız PDF Stüdyosu (birleştir, böl, döndür, filigran, metin) ve Yerel Ses Kaydedici (ktp-252) */
const { dosyalar, iste } = require('./ortak');
module.exports = {
  async 'pdf stüdyosu: yerel birleştirme, sayfa düzenle/böl/döndür, Türkçe filigran ve metin çıkarma'(o) {
    await o.koy(dosyalar()); await o.ac(); await o.otur(); const { p } = o;
    await p.click('#pdfStBtn'); await p.waitForSelector('#pdfst');
    // 1) İki gerçek PDF oluşturup Birleştir sekmesinde kütüphaneye ekle
    const okBirl = await o.e(`
      const PL = await pdfLibYukle();
      const mk = async (n, txt) => {
        const d = await PL.PDFDocument.create();
        for (let i = 0; i < n; i++) { const pg = d.addPage([400, 500]); if (txt) pg.drawText(txt + ' ' + (i + 1), { x: 40, y: 400, size: 16 }); }
        return await d.save();
      };
      const b1 = await mk(2, 'Optik Sayfa'), b2 = await mk(1, 'Ek Sayfa');
      PST.birl = [{ name: 'bir.pdf', bytes: b1, n: 2 }, { name: 'iki.pdf', bytes: b2, n: 1 }];
      document.querySelector('#pdfst [data-ps="sek|birlestir"]').click();
      return PST.birl.length;
    `);
    iste(okBirl === 2, 'birleştirme listesi kurulmadı');
    await p.click('#pdfst [data-ps="birlyap|kit"]');
    await o.bekle(() => o.e('return items("kutuphane").some(i=>/bir-birlesik/i.test(i.t))'), 'birleştirilen PDF kütüphaneye eklenmedi');
    // 2) Düzenle & Böl: 3 sayfalık PDF yükle, aralık seç, döndür, 1 sayfa sil, kaydet
    await p.click('#pdfst [data-ps="sek|duzenle"]');
    await o.e(`
      const PL = await pdfLibYukle();
      const d = await PL.PDFDocument.create();
      for (let i = 0; i < 3; i++) { const pg = d.addPage([400, 500]); pg.drawText('Analecta Test Page ' + (i + 1), { x: 40, y: 400, size: 18 }); }
      const bytes = await d.save();
      const f = new File([bytes], 'deneme3.pdf', { type: 'application/pdf' });
      const dt = new DataTransfer(); dt.items.add(f);
      const inp = document.querySelector('#pdfst [data-ps="docin"]');
      inp.files = dt.files; inp.dispatchEvent(new Event('change', { bubbles: true }));
    `);
    await p.waitForSelector('#pdfst .pspg[data-orig="3"]');
    await p.fill('#psAr', '1, 3'); await p.click('#pdfst [data-ps="ars"]');
    iste(await p.locator('#pdfst .pspg.sec').count() === 2, 'aralık seçimi 2 sayfa seçmedi');
    await p.click('#pdfst [data-ps="prot|0|90"]');
    iste(await o.e('return PST.sayfalar[0].rot === 90'), 'sayfa döndürülmedi');
    await p.click('#pdfst [data-ps="pdel|1"]');
    iste(await p.locator('#pdfst .pspg').count() === 2, 'sayfa çıkarılmadı');
    // 3) Filigran & Sayfa No (Türkçe harflerle WinAnsi hatası olmadan)
    await p.click('#pdfst [data-ps="sek|filigran"]');
    await p.fill('#psFilT', 'ÖZEL ARŞİV · ĞŞİÖÜÇ');
    await p.click('#pdfst [data-ps="filyap|kit"]');
    await o.bekle(() => o.e('return items("kutuphane").some(i=>/deneme3-isli/i.test(i.t))'), 'filigranlı PDF kaydedilmedi');
    // 4) Metin Çıkar -> Notlar'a kaydet
    await p.click('#pdfst [data-ps="sek|metin"]');
    await p.click('#pdfst [data-ps="metyap"]');
    await o.bekle(() => o.e('return PST.metin.includes("Analecta Test Page 1")'), 'PDF metni çıkarılamadı');
    await p.click('#pdfst [data-ps="metnot"]');
    await o.bekle(() => o.e('return items("not").some(i=>(i.note||"").includes("Analecta Test Page 1"))'), 'çıkarılan metin Notlara kaydedilmedi');
  },
  async 'ses kaydedici: ses yükleme, zaman damgalı not, arşive kaydetme ve yeniden açılışta oynatıcı'(o) {
    await o.koy(dosyalar()); await o.ac(); await o.otur(); const { p } = o;
    await p.click('#sesKyBtn'); await p.waitForSelector('#seskay');
    // Minimal geçerli 0.5 sn sessiz WAV dosyası yükle
    await o.e(`
      const sr = 8000, n = 4000, buf = new ArrayBuffer(44 + n), v = new DataView(buf);
      const w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
      w(0,'RIFF'); v.setUint32(4, 36 + n, true); w(8,'WAVEfmt '); v.setUint32(16, 16, true);
      v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, sr, true);
      v.setUint32(28, sr, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true);
      w(36,'data'); v.setUint32(40, n, true); new Uint8Array(buf, 44).fill(128);
      const f = new File([buf], 'ders.wav', { type: 'audio/wav' });
      const dt = new DataTransfer(); dt.items.add(f);
      const inp = document.querySelector('#skYukle');
      inp.files = dt.files; inp.dispatchEvent(new Event('change', { bubbles: true }));
    `);
    await p.waitForSelector('#skAd');
    await p.fill('#skDmgI', 'Giriş kavramları'); await p.press('#skDmgI', 'Enter');
    await p.fill('#skAd', 'Optik Ders Kaydı');
    await p.click('#seskay [data-sk="kaydet"]');
    await p.waitForSelector('#seskay .skk');
    iste(await p.locator('#seskay .skk [data-skatla]').count() === 1, 'zaman damgası kaydedilmedi');
    // Yeniden açılışta ses kaydı ve not içi oynatıcı korunur
    await o.yaz(); await o.kapat(); await o.ac(); await o.otur();
    const sid = await o.e('return items("not").find(i=>i.t==="Optik Ders Kaydı")?.id');
    iste(!!sid, 'yeniden açılışta ses kaydı kalmadı');
    await o.e('go("not",{note:a[0]});V.nedit=0;render()', sid); await o.otur();
    iste(await p.locator('#main .sknotb audio').count() === 1, 'not sayfasında ses oynatıcı görünmedi');
    iste(await p.locator('#main .sknotb [data-skatla]').count() === 1, 'not sayfasında zaman damgası görünmedi');
  },
  async 'alt klasör oku: 35+ alt klasörde bile altın altı başlıklar açık gelir ve süzülür'(o) {
    await o.koy(dosyalar()); await o.ac(); await o.otur(); const { p } = o;
    await o.e(`
      await klYaz({id:'b0',s:'kutuphane',name:'Belagat',parent:null});
      await klYaz({id:'b1',s:'kutuphane',name:'Beyan',parent:'b0'});
      await klYaz({id:'b2',s:'kutuphane',name:'Mecaz',parent:'b1'});
      await klYaz({id:'b3',s:'kutuphane',name:'İstiare',parent:'b2'});
      for(let i=0;i<35;i++)await klYaz({id:'ek'+i,s:'kutuphane',name:'Alt Başlık '+i,parent:'b0'});
      go('kutuphane');
    `);
    await o.otur();
    await p.locator('#main .kyt[data-akl="b0"] .altok').click();
    await p.waitForSelector('#sagMenu.altm');
    // 35+ alt başlık varken bile en derin seviye (İstiare) doğrudan açık ve tıklanabilir
    iste(await p.locator('#sagMenu [data-altg="c:b3"]').count() === 1, 'altın altı başlık (İstiare) kapalı geldi');
    await p.fill('#altQ', 'İstiare');
    await p.locator('#sagMenu [data-altg="c:b3"]').click();
    iste(await o.e('return V.cat') === 'b3', 'en derin alt başlığa gidilmedi');
  },
  async 'ktp-253: sağ ince araç şeridi, Ctrl+X/V taşıma, tema yazı tipi, kesilmemiş kapak ve video filtreleri'(o) {
    await o.koy(dosyalar()); await o.ac(); await o.otur(); const { p } = o;
    // Sağ ince araç şeridi görünür ve üst şeritte sıkışıklık yok
    iste(await p.locator('#arcRay #pdfStBtn').count() === 1 && await p.locator('#arcRay #sesKyBtn').count() === 1 && await p.locator('#arcRay #tmHizBtn').count() === 1, 'sağ araç şeridi eksik');
    // Tema panelinden genel yazı tipi ve boyutu değişir
    await p.click('#tmHizBtn'); await p.waitForSelector('#tmPan [data-tmyb="110"]');
    await p.$eval('#tmYf', e => { e.value = 'Georgia, serif'; e.dispatchEvent(new Event('change', { bubbles: true })) });
    await p.click('#tmPan [data-tmyb="110"]'); await o.otur();
    iste(await o.e('return getComputedStyle(document.documentElement).getPropertyValue("--yz-f").includes("Georgia") && getComputedStyle(document.documentElement).getPropertyValue("--yz-z").trim()==="1.1"'), 'genel yazı tipi/boyutu uygulanmadı');
    await p.click('#tmPan [data-tmx]');
    // Ctrl+X ve Ctrl+V ile klasörü başka klasörün içine doğrudan taşıma
    await o.e(`
      await klYaz({id:'kA',s:'kutuphane',name:'Kaynak Klasör',parent:null});
      await klYaz({id:'kB',s:'kutuphane',name:'Hedef Klasör',parent:null});
      await saveItem({id:'vDil1',s:'video',cat:null,t:'Optik Dersi',f:{hoca:"İbnü'l-Heysem",dil:'Farsça',konu:'Bilim',kanal:'Akademi'},c:1,u:1});
      go('kutuphane');
    `);
    await o.otur();
    await p.locator('#main .kyt[data-akl="kA"]').hover();
    await p.keyboard.press('Control+x');
    await p.locator('#main .kyt[data-akl="kB"]').hover();
    await p.keyboard.press('Control+v');
    await o.bekle(() => o.e('return S.cats.get("kA")?.parent === "kB"'), 'Ctrl+X/V klasörü hedef klasöre taşımadı');
    // Video/Podcast bölümünde Dil, Konu, Kişi/Hoca ve Kanal filtreleri mevcut
    await o.e("go('video')"); await o.otur();
    iste(await o.e("return SM.video.flt.join(',') === 'dil,konu,hoca,kanal'"), 'Video/Podcast filtreleri eksik');
  },
  async 'ktp-254: Paint çizim stüdyosu, / slash komut menüsü ve Spotify/YouTube medya merkezi'(o) {
    await o.koy(dosyalar()); await o.ac(); await o.otur(); const { p } = o;
    // 1) Sağ araç şeridinde Çizim ve Medya düğmeleri mevcut ve Çizim Stüdyosu çalışır
    iste(await p.locator('#arcRay #cizimStBtn').count() === 1 && await p.locator('#arcRay #medyaStBtn').count() === 1, 'sağ araç şeridinde Çizim/Medya düğmeleri eksik');
    await p.click('#cizimStBtn'); await p.waitForSelector('#cizimSt #czAna');
    await p.fill('#czAd', 'Optik Şema');
    await p.click('#cizimSt [data-cz="not"]');
    await o.bekle(() => o.e('return items("not").some(i=>i.t==="Optik Şema")'), 'çizim Notlara kaydedilmedi');
    await p.click('#cizimSt [data-tamk]');
    // 2) Not editöründe "/" yazınca slash komut menüsü açılır ve Hesap tablosu TOPLA formülüyle eklenir
    await o.e('await saveItem({id:"nSl1",s:"not",cat:null,t:"Slash Notu",note:"",f:{},c:1,u:1});go("not",{note:"nSl1"});V.nedit=1;render()');
    await o.otur();
    await p.waitForSelector('#main .zic');
    const ic = p.locator('#main .zic').first();
    await ic.click();
    await p.keyboard.type('/hesap');
    await p.waitForSelector('#slMenu');
    await p.keyboard.press('Enter');
    await o.bekle(() => o.e('return document.querySelector("#main .zic table [data-fx]")?.textContent?.trim() === "350"'), 'slash /hesap tablosu TOPLA formülü 350 hesaplamadı');
    // 3) Medya Merkezi açılır ve Spotify bağlantısı uygulama içi oynatıcıyı yükler
    await p.click('#medyaStBtn'); await p.waitForSelector('#medHub');
    await p.fill('#mhUrl', 'https://open.spotify.com/track/4cOdK2wGLETKBW3PvgPWqT');
    await p.click('#mhForm button[type="submit"]');
    await p.waitForSelector('#medHub .mhframe iframe[src*="open.spotify.com/embed/track/4cOdK2wGLETKBW3PvgPWqT"]');
    await p.click('#medHub [data-tamk]');
    // Doğrudan izAc ile Spotify bağlantısı uygulama içi oynatıcıda açılır
    await o.e('izAc(null, "https://open.spotify.com/track/4cOdK2wGLETKBW3PvgPWqT")');
    await p.waitForSelector('#drd[data-k="sp"] iframe[src*="open.spotify.com/embed/track/4cOdK2wGLETKBW3PvgPWqT"]');
  },
  async 'ktp-255: ana sayfada klasör görünümlü programlar, koyu temada tam kontrast, iLovePDF/Acrobat imza ve katmanlı Paint'(o) {
    await o.koy(dosyalar()); await o.ac(); await o.otur(); const { p } = o;
    if (await p.locator('#tsorKapa').count()) await p.click('#tsorKapa');
    // 1) Ana sayfada (Kapak) 4 program klasör görünümünde yer alır
    for (const k of ['app:pdf', 'app:paint', 'app:ses', 'app:medya']) {
      iste(await p.locator(`.kapak .tile[data-tk="${k}"]`).count() === 1, 'Kapak klasör program kutusu eksik: ' + k);
    }
    // 2) Koyu temaya geçip Kapak'tan PDF Stüdyosunu aç -> siyah üstünde siyah hatası yok, iLovePDF kartları & Acrobat İmza çalışır
    await o.e('document.documentElement.dataset.theme="dark"');
    await p.click('.kapak .tile[data-tk="app:pdf"] button.g');
    await p.waitForSelector('#pdfst .pst-hub .pst-card');
    const kontrast = await o.e(`
      const el = document.querySelector('#pdfst .pst-card');
      const cs = getComputedStyle(el);
      const lum = s => { const m = s.match(/\\d+/g).map(Number); return (0.299*m[0]+0.587*m[1]+0.114*m[2]); };
      return Math.abs(lum(cs.color) - lum(cs.backgroundColor));
    `);
    iste(kontrast > 120, 'koyu temada PDF Stüdyosu kontrastı yetersiz: ' + kontrast);
    await p.click('#pdfst [data-ps="sek|imza"]');
    await p.waitForSelector('#pdfst #psImzaCv');
    await p.click('#pdfst [data-tamk]');
    // 3) Kapak'tan katmanlı Çizim Stüdyosu açılır, yeni katman eklenir
    await p.click('.kapak .tile[data-tk="app:paint"] button.g');
    await p.waitForSelector('#cizimSt #czKatL .czkr');
    await p.click('#cizimSt [data-cz="katEkle"]');
    iste(await p.locator('#cizimSt #czKatL .czkr').count() === 2, 'Paint katman eklenmedi');
    await p.click('#cizimSt [data-tamk]');
    // 4) Kapak'tan Medya Merkezi açılır ve Mini Oynatıcıya küçültülebilir
    await p.click('.kapak .tile[data-tk="app:medya"] button.g');
    await p.waitForSelector('#medHub');
    await p.fill('#mhUrl', 'https://open.spotify.com/track/4cOdK2wGLETKBW3PvgPWqT');
    await p.click('#mhForm button[type="submit"]');
    await p.waitForSelector('#medHub [data-mh="mini"]');
    await p.click('#medHub [data-mh="mini"]');
    await p.waitForSelector('#miniMedya iframe');
  },
};
