/* Kullanıcı gibi: tıkla, yaz, yenile. Her biri bir kere yaşanmış bir tıkanmayı korur. */
const { dosyalar, ornek, iste, V } = require('./ortak');
const kur = async o => {
  const O = ornek(); O.items['kd-not'] = { id: 'kd-not', s: 'not', t: 'Deneme notu', note: 'ilk hali', f: {}, c: 1 };
  O.items['kd-film'] = { id: 'kd-film', s: 'film', t: 'Deneme filmi', f: {}, c: 1 };
  await o.koy(dosyalar(O)); await o.ac(); await o.p.waitForTimeout(800);
};
const parlak = "(c=>{const m=c.match(/[\\d.]+/g).map(Number);return (m[0]*3+m[1]*6+m[2])/10})";
module.exports = {
  'kullanıcı: yazarken sayfa yenilenince not kaybolmaz': async o => {
    await kur(o); const p = o.p;
    await o.e('go("not");V.note="kd-not";V.nedit=1;render()'); await p.waitForTimeout(500);
    await p.locator('#main [contenteditable=true]').first().click(); await p.keyboard.press('Control+End'); await p.keyboard.type(' SONRADAN');
    await o.ac(); await o.bekle(() => o.e('return S.items.get("kd-not").note.includes("SONRADAN")'), 'yazı yenilemede kayboldu');
    // yeni yazılmış kaydın üstüne eski taslak binmez
    await o.yaz();
    await p.evaluate(() => localStorage.setItem('kutuphane.taslak', JSON.stringify([{ id: 'kd-not', al: 'note', v: 'ESKİ', ad: 'x', z: 1 }])));
    await o.ac(); await p.waitForTimeout(800); iste(await o.e('return S.items.get("kd-not").note.includes("SONRADAN")'), 'eski taslak yeninin üstüne bindi');
  },
  'kullanıcı: üst şeritte sekme yok, bölüme her giriş kökten başlar, yenileyince yerinde kalır': async o => {
    await kur(o); const p = o.p; await p.evaluate(() => localStorage.setItem('ktp.sekme', '[{"k":"film","v":{"cat":"c-film0"}}]')); await o.ac();
    await o.e('go("film",{cat:"c-film0"})'); await p.waitForTimeout(300); await o.e('go("not")'); await p.waitForTimeout(300); await o.e('go("film")'); await p.waitForTimeout(300);
    iste(await o.e('return V.cat===null'), 'bölüm kökten başlamadı'); iste(!await p.locator('#sek,.sekb').count(), 'sekme duruyor'); iste(await p.evaluate(() => localStorage.getItem('ktp.sekme') === null), 'eski sekme kaydı duruyor');
    await o.e('go("film",{cat:"c-film0"})'); await p.waitForTimeout(300); await p.reload(); await o.bekle(() => o.e('return V.sec==="film"&&V.cat==="c-film0"'), 'yenileyince alt klasör kayboldu');
    await p.click('#hGeri'); await p.waitForTimeout(300); iste(await o.e('return !V.cat||V.sec!=="film"'), 'Geri çalışmadı');
  },
  'kullanıcı: ada kutu boyu verilse de üst şeritte görünür': async o => {
    await kur(o); await o.e('S.meta.set("gorunum",{...gorM(),par:{"us:ad":{boy:80,ya:"start",yd:"ust"},"us:ara":{boy:90}}});render();ustBk()'); await o.p.waitForTimeout(400);
    iste(await o.p.evaluate(() => { const s = document.querySelector('header.top').getBoundingClientRect(); return ['a.home', '#gq'].every(x => { const r = document.querySelector('header.top ' + x).getBoundingClientRect(); return r.height > 10 && r.top >= s.top - 1 && r.bottom <= s.bottom + 1 }) }), 'ad yahut arama şeridin dışında');
  },
  'kullanıcı: Devam edenler sıfırlanınca bildirim çıkmaz, Ctrl+Z geri getirir': async o => {
    await kur(o); const p = o.p, say = () => o.e('return dvListe().length'); await o.e('for(const id of ["x1","kd-film"])await saveItem({...S.items.get(id),wip:true});go("home")'); await p.waitForTimeout(300); const n = await say(); iste(n > 1, 'liste kurulamadı');
    await p.locator('[data-dvsif]').click(); await p.locator('#ovr button', { hasText: /^(Boşalt|Sıfırla|Evet|Tamam)$/ }).first().click(); await o.bekle(async () => await say() === 0, 'liste boşalmadı');
    await p.waitForTimeout(300); iste(!/Liste boşaltıldı|Geri al/.test(await p.innerText('body')), 'bildirim çıktı');
    await p.keyboard.press('Control+z'); await o.bekle(async () => await say() === n, 'Ctrl+Z geri getirmedi');
  },
  'kullanıcı: Okunacak elle dolar, kitap sayfası ve sağ tık listelere ekler, Listeyi temizle kaydı silmeden boşaltır': async o => {
    await kur(o); const p = o.p, say = (k, s = 'kutuphane') => o.e('return items(a[1]).filter(i=>durUy(a[0],i)).length', k, s);
    await o.e('for(let n=0;n<5;n++)await saveItem({id:"lt"+n,s:"kutuphane",t:"Liste kitabı "+n,f:{},c:Date.now()});go("kutuphane")'); await p.waitForTimeout(400);
    iste(await say('open') === 0 && await say('open', 'film') === 0, 'Okunacak kendiliğinden dolu');
    const hep = await o.e('return items("kutuphane").length');
    await o.e('openItem("lt0")'); await p.click('.ov [data-durk="open|lt0"]'); await p.waitForSelector('.ov [data-durk="open|lt0"][aria-pressed=true]'); await p.click('.ov [data-durk="pri|lt0"]'); await p.waitForSelector('.ov [data-durk="pri|lt0"][aria-pressed=true]');
    iste(await say('open') === 1 && await say('pri') === 1, 'kitap sayfasından eklenmedi'); await o.e('closeOv()');
    await o.e('V.st="hepsi";render()'); await p.waitForTimeout(300); await p.locator('#main [data-rid="lt1"]').first().click({ button: 'right' }); await p.locator('#sagMenu button', { hasText: 'Listelerim' }).click(); await p.locator('#sagMenu button', { hasText: 'Okunacak' }).click(); await o.bekle(async () => await say('open') === 2, 'sağ tıktan eklenmedi');
    await o.e('durMenu(["lt1"],300,300)'); iste(await p.locator('#sagMenu .smsec').count() === 1 && /Okunacak/.test(await p.innerText('#sagMenu .smsec')), 'seçili liste belli değil'); await p.keyboard.press('Escape');
    await p.click('[data-stc=open]'); await p.waitForTimeout(300); iste(await p.locator('#main .kcard').count() === 2, 'Okunacak listesi yanlış');
    await p.click('[data-durtem=open]'); await p.locator('#ovr button[type=submit]').click(); await o.bekle(async () => await say('open') === 0, 'liste boşalmadı');
    await p.waitForTimeout(300); iste(await o.e('return items("kutuphane").length') === hep && await say('pri') === 1, 'kayıt silindi yahut öteki liste bozuldu'); iste(!await p.locator('.toast').count(), 'bildirim çıktı');
    await p.keyboard.press('Control+z'); await o.bekle(async () => await say('open') === 2, 'Ctrl+Z geri getirmedi');
    await o.e('const i=S.items.get("lt0");await saveItem({...i,wip:true})'); iste(await say('open') === 1, 'okunmaya başlanan kitap Okunacak\'ta kaldı');
    await o.e('localStorage.setItem("kutuphane.sayfa.lt2","12");localStorage.setItem("kutuphane.sayfa.lt0","9");V.st="all";render()'); iste(await say('wip') >= 2, 'başlanmış kitap Okunuyor\'da yok'); await p.waitForTimeout(300);
    await p.click('[data-okksec]'); await p.locator('#sagMenu button', { hasText: 'Listeyi temizle: Okunuyor' }).click(); await p.locator('#ovr button[type=submit]').click(); await o.bekle(async () => await say('wip') === 0, 'Okuma köşesi boşalmadı'); iste(await o.e('return okKayitlar().length') === 0, 'şerit dolu kaldı');
    await p.click('[data-stc=pri]', { button: 'right' }); await p.locator('#sagMenu button', { hasText: 'Listeyi temizle' }).click(); await p.locator('#ovr button[type=submit]').click(); await o.bekle(async () => await say('pri') === 0, 'Öncelikli boşalmadı');
  },
  'kullanıcı: kitap şeritten ve listeden tek tek kalkar, kendi listesi açılır, adı değişir, silinir': async o => {
    await kur(o); const p = o.p, say = k => o.e('return items("kutuphane").filter(i=>durUy(a[0],i)).length', k), menu = async ad => p.locator('#sagMenu button', { hasText: ad }).first().click();
    await o.e('for(let n=0;n<5;n++)await saveItem({id:"lk"+n,s:"kutuphane",t:"Liste kitabı "+n,f:{},fav:true,c:Date.now()});await saveMeta("serit",{kut:"fav"});go("kutuphane")'); await p.waitForTimeout(500);
    const hep = await o.e('return items("kutuphane").length'), n = await say('fav');
    await p.locator('.okk [data-open="lk0"].okkk').first().hover(); await p.locator('.okk [data-lkx="fav|lk0"]').first().click(); await o.bekle(async () => await say('fav') === n - 1, 'şeritteki × kaldırmadı'); iste(!await p.locator('.ov').count(), 'kitap açıldı');
    await p.locator('.okk [data-open="lk1"].okkk').first().click({ button: 'right' }); await menu('Listeden kaldır: Sevdiklerim'); await o.bekle(async () => await say('fav') === n - 2, 'şeritte sağ tık kaldırmadı'); iste(!await p.locator('.toast').count(), 'bildirim çıktı');
    await p.keyboard.press('Control+z'); await o.bekle(async () => await say('fav') === n - 1, 'Ctrl+Z geri getirmedi');
    await p.click('[data-stc=fav]'); await p.waitForTimeout(300); await p.locator('#main .card[data-rid="lk2"]').hover(); await p.locator('#main .card [data-lkx="fav|lk2"]').click(); await o.bekle(async () => await say('fav') === n - 2, 'listedeki × kaldırmadı');
    for (const id of ['lk3', 'lk4']) await p.locator(`#main .card[data-rid="${id}"]`).click({ modifiers: ['Control'], position: { x: 8, y: 60 } });
    await p.click('#selbar [data-sb=liste]'); await menu('Yeni liste'); await p.fill('#askV', 'Tez okumaları'); await p.keyboard.press('Enter');
    const k = await o.bekle(() => o.e('const l=lstL("kutuphane")[0];return l&&"l:"+l.id'), 'liste açılmadı'); await o.bekle(async () => await say(k) === 2, 'seçilenler listeye girmedi');
    await p.click('#selbar [data-sb=lkal]'); await o.bekle(async () => await say('fav') === n - 4, 'toplu kaldırma olmadı');
    await p.click(`[data-stc="${k}"]`); await p.waitForTimeout(300); iste(await p.locator('#main .kcard').count() === 2, 'kendi listesi yanlış');
    await p.click(`[data-stc="${k}"]`, { button: 'right' }); await menu('Adını değiştir'); await p.fill('#askV', 'Tez'); await p.keyboard.press('Enter'); await o.bekle(async () => /Tez 2/.test((await p.innerText(`[data-stc="${k}"]`)).replace(/\s+/g, ' ')), 'ad değişmedi');
    await p.click(`[data-stc="${k}"]`, { button: 'right' }); await menu('Listeyi sil'); await p.locator('#ovr button[type=submit]').click(); await o.bekle(() => o.e('return !lstL("kutuphane").length'), 'liste silinmedi');
    iste(await o.e('return items("kutuphane").length') === hep, 'kitap silindi'); await p.keyboard.press('Control+z'); await o.bekle(async () => await o.e('return lstL("kutuphane").length') === 1 && await say(k) === 2, 'silinen liste geri gelmedi');
    await o.yaz(); iste((await o.json(V + 'meta.json')).listeler?.L?.length === 1, 'liste dosyaya yazılmadı');
    for (const s of ['film', 'gitgel', 'muzik', 'ashane']) { await o.e('go(a[0])', s); await p.waitForTimeout(250); iste(await p.locator('[data-klyeni]').count() === 1, s + ' bölümünde Yeni liste yok') }
  },
  'kullanıcı: Devam edenler ad gösterir, sayfadaki kapağı sürüklemek yeni kayıt açmaz': async o => {
    await kur(o); const p = o.p;
    await o.e('await saveItem({id:"ka1",s:"kutuphane",t:"Kapaklı kitap",f:{},img:["my0lzh57ef3cjq2d.jpg"],c:Date.now()});await saveItem({id:"ka2",s:"kutuphane",t:"my0lzh57ef3cjq2d",f:{},img:["my3fb9noefzqkqb3.jpg"],wip:true,c:Date.now()});await saveItem({id:"ka3",s:"kutuphane",t:"kitab1mukaddime",f:{},c:Date.now()});await adOnar();go("kapak")'); await p.waitForTimeout(400);
    iste(await o.e('return S.items.get("ka2").t') === 'Kapaklı kitap', 'kod adı kaldı'); iste(!/my0lzh57/.test(await p.innerText('#main')), 'Kapak\'ta kod görünüyor'); iste(await o.e('return S.items.get("ka3").t') === 'kitab1mukaddime', 'resimsiz kaydın adı değişti');
    iste(/^Resim /.test(await o.e('return daAd("my0lzh57ef3cjq2d.jpg")')) && await o.e('return daAd("Hos_Sada.jpg")') === 'Hos Sada', 'dosya adı yanlış okundu');
    await o.e('go("kutuphane")'); await p.waitForTimeout(400); const n = await o.e('return items("kutuphane").length');
    const birak = ic => p.evaluate(ic => { const m = document.querySelector('#main'), d = new DataTransfer(), c = document.createElement('canvas'); c.width = c.height = 4; const b = atob(c.toDataURL('image/png').split(',')[1]); d.items.add(new File([Uint8Array.from(b, x => x.charCodeAt(0))], 'kapak.png', { type: 'image/png' })); const y = t => m.dispatchEvent(new DragEvent(t, { bubbles: true, cancelable: true, dataTransfer: d })); if (ic) y('dragstart'); y('dragover'); y('drop') }, ic);
    await birak(true); await p.waitForTimeout(700); iste(await o.e('return items("kutuphane").length') === n, 'içeriden sürüklenen kapak kayıt açtı');
    await birak(false); await o.bekle(async () => await o.e('return items("kutuphane").length') === n + 1, 'dışarıdan bırakılan resim eklenmedi');
  },
  'kullanıcı: dolu form Esc ile kapanmaz, boş form kapanır': async o => {
    await kur(o); const p = o.p; await o.e('go("film")'); await p.waitForTimeout(300);
    await o.e('editItem(null,"film")'); await p.waitForSelector('#frm'); await p.keyboard.press('Escape'); await p.waitForSelector('#frm', { state: 'detached' });
    await o.e('editItem(null,"film")'); await p.click('#f_t'); await p.keyboard.type('Yarım film'); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    iste(await p.locator('#frm').count() && await p.inputValue('#f_t') === 'Yarım film', 'yarım form Esc ile kayboldu');
  },
  'kullanıcı: satırın boş yerine tıklamak kaydı açar': async o => {
    await kur(o); const p = o.p; await o.e('go("belge",{cat:null});await saveItem({id:"kd-b",s:"belge",t:"Belgem",f:{},c:Date.now()});render()'); await p.waitForTimeout(400);
    const r = await p.locator('#main ul.l>li[data-rid="kd-b"]').boundingBox(); await p.mouse.click(r.x + r.width * .6, r.y + r.height / 2); await p.waitForSelector('#wd');
  },
  'kullanıcı: bilgisayar koyu görünümdeyken yazılar okunur, menü ekrandan taşmaz': async o => {
    await o.sayfa(); await o.p.emulateMedia({ colorScheme: 'dark' }); await kur(o); const p = o.p;
    for (const s of ['film', 'eylem', 'not', 'kutuphane']) {
      await o.e('go(a[0])', s); await p.waitForTimeout(300);
      const k = await p.evaluate(P => { const L = eval(P); return [...document.querySelectorAll('#main input:not([type=checkbox]),#main button,#main select')].filter(e => e.offsetWidth && !e.disabled).map(e => { const c = getComputedStyle(e); return [c.backgroundColor, c.color, (e.textContent || e.placeholder || '').trim().slice(0, 30)] }).filter(([b, , t]) => t && b.startsWith('rgb(')).filter(([b, c]) => Math.abs(L(b) - L(c)) < 60) }, parlak);
      iste(!k.length, s + ' okunmuyor: ' + JSON.stringify(k.slice(0, 3)));
    }
    await o.e('go("eylem")'); await p.waitForTimeout(400); await p.mouse.click(1330, 820, { button: 'right' }); await p.waitForSelector('#sagMenu'); await p.waitForTimeout(300);
    const m = await p.locator('#sagMenu').boundingBox(); iste(m.x >= 0 && m.y >= 0 && m.x + m.width <= 1360 && m.y + m.height <= 850, 'menü ekrandan taştı: ' + JSON.stringify(m));
  },
};
