/* Kotasız PDF Stüdyosu Pro, Ses Kaydedici Pro, Düzenle içine gömülü Katmanlı Çizim ve Video/Spotify Oynatıcı yükseltmeleri (ktp-256) */
const { dosyalar, iste } = require('./ortak');
module.exports = {
  async 'pdf stüdyosu: yerel birleştirme, sayfa düzenle/böl/döndür, Türkçe filigran ve metin çıkarma'(o) {
    await o.koy(dosyalar()); await o.ac(); await o.otur(); const { p } = o;
    if (await p.locator('#tsorKapa').count()) await p.click('#tsorKapa');
    await p.click('.kapak .tile[data-tk="app:pdf"] button.g'); await p.waitForSelector('#pdfst');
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
    if (await p.locator('#tsorKapa').count()) await p.click('#tsorKapa');
    await p.click('.kapak .tile[data-tk="app:ses"] button.g'); await p.waitForSelector('#seskay');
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
    iste(await p.locator('#sagMenu [data-altg="c:b3"]').count() === 1, 'altın altı başlık (İstiare) kapalı geldi');
    await p.fill('#altQ', 'İstiare');
    await p.locator('#sagMenu [data-altg="c:b3"]').click();
    iste(await o.e('return V.cat') === 'b3', 'en derin alt başlığa gidilmedi');
  },
  async 'ktp-256: sağ panel kalktı, Düzenle paletine gömülü Katmanlı Çizim ve Tema, / slash TOPLA ve oynatıcı içi Spotify/Mini Oynatıcı'(o) {
    await o.koy(dosyalar()); await o.ac(); await o.otur(); const { p } = o;
    if (await p.locator('#tsorKapa').count()) await p.click('#tsorKapa');
    // 1) Sağ panel (#arcRay) yok; Kapak'ta yalnız PDF Stüdyosu ve Ses Kaydedici klasör görünümünde (bağımsız Paint/Medya yok)
    iste(await p.locator('#arcRay').count() === 0, 'sağ panel (#arcRay) hâlâ ekranda');
    iste(await p.locator('.kapak .tile[data-tk="app:pdf"]').count() === 1 && await p.locator('.kapak .tile[data-tk="app:ses"]').count() === 1, 'Kapak PDF/Ses klasörleri eksik');
    iste(await p.locator('.kapak .tile[data-tk="app:paint"], .kapak .tile[data-tk="app:medya"]').count() === 0, 'bağımsız Paint/Medya kutuları Kapak\'tan kalkmamış');
    // 2) Koyu temada PDF Stüdyosu kontrastı ve Acrobat imza pedi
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
    // 3) Düzenle paleti içinde Tema (genel yazı tipi/boyutu) ve Katmanlı Çizim (Logoya Uygula + Arka Plana Uygula)
    await o.e('bicimAc(["t:go:kutuphane"])');
    await p.waitForSelector('.bpan [data-ba="tema"]');
    await p.click('.bpan [data-ba="tema"]');
    await p.waitForSelector('#tmPan [data-tmyb="110"]');
    await p.$eval('#tmYf', e => { e.value = 'Georgia, serif'; e.dispatchEvent(new Event('change', { bubbles: true })) });
    await p.click('#tmPan [data-tmyb="110"]'); await o.otur();
    iste(await o.e('return getComputedStyle(document.documentElement).getPropertyValue("--yz-f").includes("Georgia") && getComputedStyle(document.documentElement).getPropertyValue("--yz-z").trim()==="1.1"'), 'genel yazı tipi/boyutu uygulanmadı');
    await p.click('#tmPan [data-tmx]');
    await p.click('.bpan [data-ba="ciz"]');
    await p.waitForSelector('#cizimSt [data-cz="logo"]');
    await p.click('#cizimSt [data-cz="katEkle"]');
    iste(await p.locator('#cizimSt #czKatL .czkr').count() === 2, 'Düzenle içinden açılan çizimde katman eklenmedi');
    await p.click('#cizimSt [data-tamk]');
    await o.e('bicimKapa()');
    // 4) Not editöründe araç çubuğunda Çizim düğmesi ve /hesap TOPLA formülü
    await o.e('await saveItem({id:"nSl1",s:"not",cat:null,t:"Slash Notu",note:"",f:{},c:1,u:1});go("not",{note:"nSl1"});V.nedit=1;render()');
    await o.otur();
    await p.waitForSelector('#main .zer [data-z7="cz"]');
    await p.waitForSelector('#main .zic');
    const ic = p.locator('#main .zic').first();
    await ic.click();
    await p.keyboard.type('/hesap');
    await p.waitForSelector('#slMenu');
    await p.keyboard.press('Enter');
    await o.bekle(() => o.e('return document.querySelector("#main .zic table [data-fx]")?.textContent?.trim() === "350"'), 'slash /hesap tablosu TOPLA formülü 350 hesaplamadı');
    // 5) Spotify & Video oynatıcı uygulama içinde açılır ve Mini Oynatıcıya küçültülebilir
    await o.e('izAc(null, "https://open.spotify.com/track/4cOdK2wGLETKBW3PvgPWqT")');
    await p.waitForSelector('#drd[data-k="sp"] iframe[src*="open.spotify.com/embed/track/4cOdK2wGLETKBW3PvgPWqT"]');
    await p.click('#drd [data-mmini]');
    await p.waitForSelector('#miniMedya iframe[src*="open.spotify.com/embed/track/4cOdK2wGLETKBW3PvgPWqT"]');
    // 6) Ctrl+X / Ctrl+V klasör taşıma ve Video/Podcast filtreleri
    await o.e(`
      await klYaz({id:'kA',s:'kutuphane',name:'Kaynak Klasör',parent:null});
      await klYaz({id:'kB',s:'kutuphane',name:'Hedef Klasör',parent:null});
      go('kutuphane');
    `);
    await o.otur();
    await p.locator('#main .kyt[data-akl="kA"]').hover();
    await p.keyboard.press('Control+x');
    await p.locator('#main .kyt[data-akl="kB"]').hover();
    await p.keyboard.press('Control+v');
    await o.bekle(() => o.e('return S.cats.get("kA")?.parent === "kB"'), 'Ctrl+X/V klasörü hedef klasöre taşımadı');
    await o.e("go('video')"); await o.otur();
    iste(await o.e("return SM.video.flt.join(',') === 'dil,konu,hoca,kanal'"), 'Video/Podcast filtreleri eksik');
    // 7) Video/Podcast bölümünde gömülü YouTube/Spotify hızlı oynatıcı ve Mini Oynatıcı çubuğu mevcut
    await p.waitForSelector('#vdProBar #vdpUrl');
    await p.fill('#vdpUrl', 'https://open.spotify.com/track/4cOdK2wGLETKBW3PvgPWqT');
    await p.click('#vdProBar [data-vdp="mini"]');
    await p.waitForSelector('#miniMedya iframe[src*="open.spotify.com/embed/track/4cOdK2wGLETKBW3PvgPWqT"]');
    // 8) Yeni eklenen klasörler ve Kapak araçları mevcut aktif klasör stilini (yuvarlak/daire vb.) kendiliğinden devralır
    await o.e(`
      const m = JSON.parse(JSON.stringify(gorM())); m.par = m.par || {};
      for (const s of SEC.filter(x => !x.hidden)) m.par['t:go:' + s.k] = { sk: 'daire', kk: '#263445' };
      S.meta.set('gorunum', m); await saveMeta('gorunum', m);
      await klYaz({ id: 'stilTest1', s: 'yazi', name: 'Yeni Klasör', parent: null, o: 99, kp: 1 });
      go('home');
    `);
    await o.otur();
    const stilOk = await o.e(`
      const pdfW = document.querySelector('.kapak .tile[data-tk="app:pdf"]')?.closest('.kpg,.kpt');
      const yeniW = document.querySelector('.kapak .tile[data-tk="kp:stilTest1"]')?.closest('.kpg,.kpt');
      return !!pdfW?.classList.contains('ps-sk-daire') && !!yeniW?.classList.contains('ps-sk-daire');
    `);
    iste(stilOk, 'yeni eklenen klasör veya PDF kutusu aktif yuvarlak (daire) klasör stilini devralmadı');
  },
  async 'ktp-257: 530+ dolgusuz çizgi logo galerisi hem Düzenle paletinde hem Yazı araçlarında çalışır ve kaydedilir'(o) {
    await o.koy(dosyalar()); await o.ac(); await o.otur(); const { p } = o;
    // 1) Düzenle / Logo galerisinde 500+ dolgusuz çizgi logo ve yeni kategoriler (Kara taşıtları, Uzay, Kırtasiye, Mutfak, Doğa)
    await o.e('kimSimge("go:kutuphane")');
    await p.waitForSelector('.lgpane2 .lggrid button[data-lgs]');
    const adet = await o.e('return window.KTP_LOGO.reduce((s,g)=>s+g.L.length,0)');
    iste(adet >= 500, 'logo koleksiyonu 500+ değil: ' + adet);
    await p.fill('#ksAra', 'otomobil');
    await p.waitForSelector('.lgpane2 .lggrid button[title*="Otomobil"]');
    await p.click('.lgpane2 .lggrid button[title*="Otomobil"]');
    await o.otur();
    iste(await o.e('return (kimBilgi("go:kutuphane")?.sv||"").includes("<svg")'), 'klasöre çizgi logo uygulanmadı');
    // 2) Yazı araç çubuğunda (.zer) Logo düğmesi ve metin içine çizgi logo ekleme + kaydetme
    await o.e('await saveItem({id:"nLg1",s:"not",cat:null,t:"Logo Notu",note:"",f:{},c:1,u:1});go("not",{note:"nLg1"});V.nedit=1;render()');
    await o.otur();
    await p.waitForSelector('#main .zer [data-z7="lg"]');
    await p.locator('#main .zic').first().click();
    await p.click('#main .zer [data-z7="lg"]');
    await p.waitForSelector('.lgpane2 #ksAra');
    await p.fill('#ksAra', 'roket');
    await p.waitForSelector('.lgpane2 .lggrid button[title*="Roket"]');
    await p.click('.lgpane2 .lggrid button[title*="Roket"]');
    await o.bekle(() => o.e("return !!document.querySelector('#main .zic .zlg[data-lg=s-uz-roket] svg')"), 'yazıya dolgusuz çizgi logo (Roket) eklenmedi');
    const ser = await o.e('return zSerial(document.querySelector("#main .zic"))');
    iste(ser.includes('{lg:s-uz-roket'), 'yazı içi logo metin olarak serileşmedi: ' + ser);
    const mdHtml = await o.e('return md("Test {lg:s-uz-roket|s:2} son")');
    iste(mdHtml.includes('data-lg="s-uz-roket"') && mdHtml.includes('<svg'), 'okuma görünümünde (md) çizgi logo çizilmedi');
  },
  async 'ktp-258: yuvarlak simgeler için renk/desen önerileri, 24 desen, 12 hazır stil ve tekli/toplu uygulama çalışır'(o) {
    await o.koy(dosyalar({
      items: {},
      cats: {
        c1: { s: 'kutuphane', name: 'Tarih', parent: null, o: 1, _u: 1 },
        c2: { s: 'kutuphane', name: 'Felsefe', parent: null, o: 2, _u: 1 },
        c3: { s: 'kutuphane', name: 'Edebiyat', parent: null, o: 3, _u: 1 }
      }
    }));
    await o.ac(); await o.otur(); const { p } = o;
    await o.e('go("kutuphane")'); await o.otur();
    await p.waitForSelector('#main .kyt[data-akl="c1"]');
    // 1) Tek tek yuvarlak simgeye hazır stil (Altın Tezhip) uygula -> yalnızca c1 değişir
    await o.e('bicimAc(["c:c1"])');
    await p.waitForSelector('.bpan .bpal-st [data-bstil="tezhip"]');
    iste(await o.e('return DESEN.length >= 24 && YUV_STIL.length >= 12'), '24+ desen ve 12+ hazır stil bulunamadı');
    await p.click('.bpan .bpal-st [data-bstil="tezhip"]');
    await o.otur();
    const tek = await o.e('const P=gorM().par||{};return {c1:P["c:c1"],c2:P["c:c2"],bg:document.querySelector("#main .kyt[data-akl=c1] .kyi")?.getAttribute("style")||""}');
    iste(tek.c1?.kd === 'tezhip' && tek.c1?.kk === '#f5e7c6' && !tek.c2, 'tekli hazır stil yalnızca c1e uygulanmadı: ' + JSON.stringify(tek));
    iste(tek.bg.includes('background-image') && tek.bg.includes('linear-gradient'), 'yuvarlak içine desen + gradyan çizilmedi: ' + tek.bg);
    // 2) Desen önerilerinden görsel tıklama (petek)
    await p.click('.bpan .bpal-ds [data-bdsn="petek"]');
    await o.otur();
    iste(await o.e('return gorM().par?.["c:c1"]?.kd === "petek"'), 'görsel desen önerisi seçilemedi');
    // 3) Toplu uygula -> c1, c2, c3 hepsi aynı dolgu + deseni alır
    await p.click('.bpan .bpal-top [data-btop="hep"]');
    await o.otur();
    const hep = await o.e('const P=gorM().par||{};return ["c:c1","c:c2","c:c3"].every(k=>P[k]?.kd==="petek"&&P[k]?.kk==="#f5e7c6")');
    iste(hep, 'toplu uygulama tüm yuvarlaklara yansımadı');
    // 4) Uyumlu renk dağıt -> her yuvarlak uyumlu ayrı renk alır, deseni korur
    await p.click('.bpan .bpal-top [data-btop="dagit"]');
    await o.otur();
    const dag = await o.e('const P=gorM().par||{};return {r1:P["c:c1"]?.kk,r2:P["c:c2"]?.kk,r3:P["c:c3"]?.kk,kd2:P["c:c2"]?.kd}');
    iste(dag.r1 && dag.r2 && dag.r3 && dag.r1 !== dag.r2 && dag.r2 !== dag.r3 && dag.kd2 === 'petek', 'uyumlu renk dağıtımı çalışmadı: ' + JSON.stringify(dag));
    // 5) Kapak yuvarlak kutusunda da desen (--skb) render edilir
    await o.e('bicimKapa();go("home");parYaz(["t:go:kutuphane"],{sk:"daire",kk:"#f5e7c6",kd:"tezhip",kdr:"#8c5e1a",kdo:35,kds:80})');
    await o.otur();
    const kst = await o.e('return parStil("t:go:kutuphane").st');
    iste(kst.includes('--skb:') && kst.includes('data:image/svg+xml') && kst.includes('repeat'), 'kapak yuvarlak kutusunda desen --skb içine işlenmedi');
  },
  async 'ktp-260: Fihrist 10 başvuru uygulaması (Ansiklopedi, Felsefe, Mitoloji + 7 sözlük), Milliyet/Akım/Dönem süzgeci ve iki yönlü köprü'(o) {
    await o.koy(dosyalar({
      cats: { kt1: { s: 'kutuphane', name: 'Astronomi', parent: null, o: 1, _u: 1 } },
      items: {
        kit1: { s: 'kutuphane', t: 'De rerum natura', cat: 'kt1', f: { yazar: 'Lucretius', yer: 'Astronomi/Lucretius.pdf' }, c: 1, u: 1, _u: 1 },
        hv1: { s: 'iktibas', tr: 'iktibas', t: 'Lucretius evrenin atomlardan oluştuğunu söyler.', ky: 'kit1', kn: ['Astronomi'], ks: ['Lucretius'], f: { kitap: 'kit1' }, c: 2, u: 2, _u: 2 },
        hv2: { s: 'iktibas', tr: 'not', t: 'De rerum natura üzerine not', kn: ['Latin'], ks: ['Lucretius'], f: {}, c: 3, u: 3, _u: 3 }
      }
    }));
    await o.ac(); await o.otur(); const { p } = o;
    if (await p.locator('#tsorKapa').count()) await p.click('#tsorKapa');
    // 1) Fihrist Kapak'ta görünür, ilk açılışta 10 başvuru uygulamasını + 11 kültür dünyasını + 489 eseri kurar
    await p.waitForSelector('.kapak .tile[data-tk="go:fihrist"]');
    await p.click('.kapak .tile[data-tk="go:fihrist"] button.g');
    await p.waitForSelector('#main .kyt[data-akl="fh-ans"]');
    await p.waitForSelector('#main .kyt[data-akl="fh-felsefe"]');
    await p.waitForSelector('#main .kyt[data-akl="fh-mit"]');
    await p.waitForSelector('#main .kyt[data-akl="fh-tasavvuf"]');
    await p.waitForSelector('#main .kyt[data-akl="fh-ast"]');
    await p.waitForSelector('#main .kyt[data-akl="fh-aruz"]');
    await p.waitForSelector('#main .kyt[data-akl="fh-giyim"]');
    const say = await o.e('return {kok:kids("fihrist",null).length,d:kids("fihrist","fh-ans").length,ist:!!S.cats.get("fk-tr-ist"),mit:kids("fihrist","fh-mit").length,fl:kids("fihrist","fh-felsefe").length,ek:kids("fihrist","fk-fl-ekol").length,dil:!!S.cats.get("fk-fl-dil"),ts:kids("fihrist","fh-tasavvuf").length,tar:kids("fihrist","fk-ts-tar").length,e:items("fihrist").length}');
    iste(say.kok === 11 && say.d === 11 && say.ist && say.mit === 9 && say.fl === 8 && say.ek === 10 && say.dil && say.ts === 5 && say.tar === 12 && say.e >= 450, '11 uygulama, 11 dünya, Felsefe, Mitoloji, Tasavvuf ve 450+ eser kurulmadı: ' + JSON.stringify(say));
    // 2) Felsefe: Varsayılan ana görünüm = Filozoflar; Milliyet / Akım / Dönem süzgeci canlı çalışır
    await p.click('#main .kyt[data-akl="fh-felsefe"] .kyb');
    await p.waitForSelector('#main [data-fhflt="muellif"].on');
    await p.waitForSelector('#main [data-fhdun="Alman Dünyası"]');
    await p.click('#main [data-fhdun="Alman Dünyası"]');
    await o.otur();
    const almTxt = await p.locator('#main .fhl').innerText();
    iste(almTxt.includes('Immanuel Kant') && almTxt.includes('Martin Heidegger') && !almTxt.includes('Platon'), 'Felsefe Milliyet (Alman) süzgeci çalışmadı');
    await p.selectOption('#main [data-fhfa]', 'Alman İdealizmi');
    await o.otur();
    const akmTxt = await p.locator('#main .fhl').innerText();
    iste(akmTxt.includes('Georg Wilhelm Friedrich Hegel') && !akmTxt.includes('Martin Heidegger'), 'Felsefe Akım süzgeci çalışmadı');
    await p.click('#main [data-fh="suzsif"]');
    await p.selectOption('#main [data-fhfdon]', 'Klasik Dönem (MÖ 5.–4. yy)');
    await o.otur();
    iste((await p.locator('#main .fhl').innerText()).includes('Platon'), 'Felsefe Dönem süzgeci çalışmadı');
    await p.click('#main [data-fh="suzsif"]');
    // 3) Mitoloji Sözlüğü: 9 havza ve Ansiklopedi'den çapraz bağlı eserler (Theogonia / Metamorphoses)
    await p.click('#main .crumb [data-fhcat=""]');
    await p.waitForSelector('#main .kyt[data-akl="fh-mit"]');
    await p.click('#main .kyt[data-akl="fh-mit"] .kyb');
    await p.waitForSelector('#main .kyt[data-akl="fk-mit-mez"]');
    await p.click('#main [data-fhflt="tumu"]');
    await o.otur();
    const mitTxt = await p.locator('#main .fhl').innerText();
    iste(mitTxt.includes('Theogonia') && mitTxt.includes('Metamorphoses'), 'Mitoloji Sözlüğü çapraz bağlı eserleri göstermedi');
    // 4) Ansiklopedi -> Latin Dünyası -> Otomatik Kütüphane PDF eşleştirme + Eser & Müellif + Havuz & Bağlantılar
    await p.click('#main .crumb [data-fhcat=""]');
    await p.waitForSelector('#main .kyt[data-akl="fh-ans"]');
    await p.click('#main .kyt[data-akl="fh-ans"] .kyb');
    await p.waitForSelector('#main .kyt[data-akl="fd-latin"]');
    await p.click('#main .kyt[data-akl="fd-latin"] .kyb');
    await p.waitForSelector('#main [data-fhfm]');
    await p.click('#main [data-fh="esle"]');
    await p.waitForSelector('#fhEsleOk');
    await p.click('#fhEsleOk');
    await o.otur();
    await p.selectOption('#main [data-fhfm]', 'Lucretius');
    await p.waitForSelector('#main .fhr .fhes');
    await p.click('#main .fhr .fhes >> nth=0');
    await p.waitForSelector('#main .fhmak h1');
    const esTxt = await p.locator('#main').innerText();
    iste(esTxt.includes('De rerum natura') && esTxt.includes('Lucretius') && esTxt.includes('atomlardan') && esTxt.includes('İlgili Bağlantılar'), 'Eser sayfasında Müellif, Havuz veya İlgili Bağlantılar eksik');
    await p.waitForSelector('#main button[data-read="kit1"]');
    iste(!esTxt.includes('PDF Bağla') && !esTxt.includes('Kütüphane PDF'), 'Eser sayfasında gereksiz PDF etiketi kaldı');
    // Havuz önerisini bağla + web/video bağlantısı ekle
    await p.waitForSelector('#main [data-fh="hvtek|hv2"]');
    await p.click('#main [data-fh="hvtek|hv2"]');
    await o.otur();
    iste(await o.e('return (S.items.get(V.fih)?.f?.havuz||[]).includes("hv2")'), 'Havuz kaydı maddeye bağlanmadı');
    await p.click('#main [data-fh="bagek"]');
    await p.waitForSelector('[data-fhbsek="web"]');
    await p.click('[data-fhbsek="web"]');
    await p.fill('#fhBwt', 'Stanford Lucretius');
    await p.fill('#fhBwu', 'https://plato.stanford.edu/entries/lucretius/');
    await p.click('#fhBgW button[type=submit]');
    await o.otur();
    iste((await p.locator('#main .fhbot').innerText()).includes('Stanford Lucretius'), 'İlgili Bağlantılar kaydı eklenmedi');
    // Müellif sayfası + bilgi kaydı (zengin metin editörü .ze .zic üzerinden)
    await p.click('#main .fhsub [data-fhmu="Lucretius"]');
    await p.waitForSelector('#main .fhmak h1');
    await p.click('#main [data-fh="duz"]');
    await p.waitForSelector('#main .ze .zic');
    await p.locator('#main .ze .zic').first().fill('Romali sair ve filozof.');
    await p.click('#main [data-fh="mkay"]');
    await o.otur();
    iste((await p.locator('#main .fhmak').innerText()).includes('Romali sair ve filozof'), 'Müellif bilgisi kaydedilmedi');
    // 5) Ters istikamet: Kütüphane kitabını açınca Fihrist bağı + Kütüphane Astronomi klasöründe Fihrist geçişi görünür
    await o.e('openItem("kit1")');
    await p.waitForSelector('#ovr [data-fhgit]');
    await o.e('closeOv();go("kutuphane",{cat:"kt1"})');
    await p.waitForSelector('#main [data-fhcatgit]');
    // 6) Astronomi Sözlüğü: A-Z harf çubuğu + 5 dil + örnek ekleme
    await p.click('#main [data-fhcatgit]');
    await p.waitForSelector('#main .fhabc');
    await p.click('#main [data-fh="yenim"]');
    await p.waitForSelector('#fhYt');
    await p.fill('#fhYt', 'Zühal');
    await p.click('#fhYF button[type=submit]');
    await p.waitForSelector('#main [data-fhdil="fa"]');
    await p.click('#main [data-fh="ornek"]');
    await p.waitForSelector('#fhOm');
    await p.fill('#fhOm', 'Zühal burcunda parlayan kadim yıldız');
    await p.click('#fhOF button[type=submit]');
    await o.otur();
    iste((await p.locator('#main').innerText()).includes('Zühal burcunda'), 'Sözlük örneği eklenmedi');
  },
  async 'ktp-261: tek Edebiyat klasörü, 7 dinamik Dizilim, çoklu Kültür/Bölge (Avrupa + Türk + Fars) ve üste genişleyen Alt Tür filtresi'(o) {
    await o.koy(dosyalar()); await o.ac(); await o.otur(); const { p } = o;
    if (await p.locator('#tsorKapa').count()) await p.click('#tsorKapa');
    await p.click('.kapak .tile[data-tk="go:fihrist"] button.g');
    await p.waitForSelector('#main .kyt[data-akl="fh-ans"]');
    // 1) Kültür içinde parçalanmış Epik/Lirik/Didaktik klasörleri yok, tek Edebiyat klasörü var
    await p.click('#main .kyt[data-akl="fh-ans"] .kyb');
    await p.waitForSelector('#main .kyt[data-akl="fd-yunan"]');
    await p.click('#main .kyt[data-akl="fd-yunan"] .kyb');
    await p.waitForSelector('#main .kyt[data-akl="fk-yu-edeb"]');
    iste(await o.e('return !S.cats.has("fk-yu-epik") && !S.cats.has("fk-la-didak") && !!S.cats.get("fk-tr-edeb") && !!S.cats.get("fk-fa-edeb")'), 'Eski alt-tür klasörleri sadeleştirilmedi');
    // 2) Antik Yunan > Edebiyat varsayılan olarak Kişiler görünümünde açılır; Dönemlere göre Arkaik -> Klasik -> Helenistik -> Roma sırasıyla dizilir
    await p.click('#main .kyt[data-akl="fk-yu-edeb"] .kyb');
    await p.waitForSelector('#main [data-fhflt="muellif"].on');
    await p.click('#main [data-fhflt="donem"]');
    await p.waitForSelector('#main .fhgrp summary');
    const donBas = await p.locator('#main .fhgrp > summary').allInnerTexts();
    iste(donBas[0].includes('Arkaik') && donBas[1].includes('Klasik') && donBas[2].includes('Helenistik'), 'Antik Yunan dönem sırası yanlış: ' + JSON.stringify(donBas));
    // 3) Hiyerarşik genişleyen Alt Tür filtresi: Antik Yunan'da Didaktik Şiir yalnız Hesiodos/Aratos; üste (Ansiklopedi) genişletince Latin Lucretius/Manilius da gelir!
    await p.selectOption('#main [data-fhalt]', 'Didaktik Şiir');
    await o.otur();
    const yuDid = await p.locator('#main').innerText();
    iste(yuDid.includes('Aratos') && !yuDid.includes('Lucretius'), 'Antik Yunan Didaktik Şiir filtresi sadece Yunanı göstermedi');
    await p.click('#main [data-fh="genislet|fh-ans"]');
    await o.otur();
    const hepDid = await p.locator('#main').innerText();
    iste(hepDid.includes('Aratos') && hepDid.includes('Lucretius') && hepDid.includes('Manilius'), 'Üst klasöre genişletince Latin Didaktik Şiir eserleri gelmedi');
    // 4) Çoklu Kültür / Bölge kısayolu: Avrupa + Türk + Fars birlikte seçilebilir
    await p.click('#main [data-fh="suzsif"]');
    await p.click('#main [data-fhbolge="avrupa"]');
    await p.click('#main [data-fhdun="Türk Dünyası"]');
    await p.click('#main [data-fhdun="Fars Dünyası"]');
    await o.otur();
    const secD = await o.e('return V.fihDuns');
    iste(secD.includes('Fransız Dünyası') && secD.includes('Alman Dünyası') && secD.includes('Türk Dünyası') && secD.includes('Fars Dünyası') && !secD.includes('Antik Yunan Dünyası'), 'Çoklu Avrupa + Türk + Fars seçimi çalışmadı: ' + JSON.stringify(secD));
  },
  async 'ktp-263: Düzenle paletinde Açılır Liste kutusu özelleştirme (hazır stil, desen, yazı boyutu, genişlik ve kalıcılık)'(o) {
    await o.koy(dosyalar({
      items: {},
      cats: { k1: { s: 'kutuphane', name: 'Felsefe', parent: null, o: 1, _u: 1 }, k2: { s: 'kutuphane', name: 'Antik Yunan', parent: 'k1', o: 1, _u: 1 } }
    }));
    await o.ac(); await o.otur(); const { p } = o;
    // 1) Düzenle paletinde Açılır Liste düğmesi görünür ve önizlemeli paneli açar
    await o.e('bicimAc(["t:go:kutuphane"])');
    await p.waitForSelector('.bpan [data-ba="altm"]');
    await p.click('.bpan [data-ba="altm"]');
    await p.waitForSelector('#altmPan #altmOniz .altm');
    // 2) Altın Tezhip hazır stilini uygula, ardından yazı boyutu ve kutu genişliğini değiştir
    await p.click('#altmPan [data-ampst="tezhip"]');
    await o.otur();
    await p.locator('#altmPan [data-ampk="yb"]').evaluate(el => { el.value = '17'; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); });
    await p.locator('#altmPan [data-ampk="w"]').evaluate(el => { el.value = '380'; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); });
    await o.bekle(() => o.e('return gorM().altm?.kd === "tezhip" && gorM().altm?.yb === 17 && gorM().altm?.w === 380'), 'Açılır liste biçimi gorunum.altm içine kaydedilmedi');
    await p.click('#altmPan [data-amp="kapa"]');
    // 3) Gerçek açılır liste kutusunu aç ve stillerin uygulandığını doğrula
    await o.e('bicimKapa();altMenu("go:kutuphane",40,80)');
    await p.waitForSelector('#sagMenu.altm');
    const st = await o.e('const e=document.querySelector("#sagMenu.altm");const cs=getComputedStyle(e);return {fs:parseFloat(cs.fontSize),bg:cs.backgroundImage,rd:parseFloat(cs.borderTopLeftRadius),duz:!!e.querySelector("[data-altmduz]")}');
    iste(st.fs === 17 && st.bg.includes('data:image/svg+xml') && st.rd === 14 && st.duz, 'Açılır liste kutusuna özel stil uygulanmadı: ' + JSON.stringify(st));
  },
};