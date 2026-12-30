/* Alt klasörler: kutuda yalnız küçük ok, ▾ ile ağaç listesi, sağ tıkta İçindekiler; bütün bölümlerde aynı */
const { dosyalar, iste } = require('./ortak');
module.exports = {
  'alt klasör: kutudaki ok ağaç listesini açar, klasöre girmeden alt klasöre gidilir': async o => {
    await o.koy(dosyalar()); await o.ac(); await o.otur(); const s = o.p;
    await o.e('for(const [i,a,u] of [["f1","Felsefe",null],["f2","Platon","f1"],["f3","Aristoteles","f1"],["f5","Diyaloglar","f2"]])await klYaz({id:i,s:"kutuphane",name:a,parent:u});go("home")'); await o.otur(); await s.addStyleTag({ content: '.tsor{display:none!important}' });
    const kap = s.locator('#main .tile[data-tk="go:dil"]'); await kap.locator('.altok').waitFor(); const say = await kap.locator('.g').innerText();
    // adlar kutuda sürekli durmaz (kullanıcı: "devamlı görünmücek"), ok kutunun içinde kalır
    iste(!/İngilizce|Farsça/.test(say), 'adlar kutuda: ' + say); iste(await s.evaluate(() => [...document.querySelectorAll('#main .altok')].every(x => { const r = x.getBoundingClientRect(), G = x.closest('.g').getBoundingClientRect(); return r.width && r.bottom <= G.bottom + 1 && r.right <= G.right + 1 })), 'ok kutudan taştı');
    // ağaç: Kapak'tan üç basamak aşağı
    await kap.locator('.altok').click(); await s.waitForSelector('#sagMenu.altm'); await s.locator('#sagMenu [data-altg="dl:enyds"]').click(); iste(await o.e('return V.sec+V.dk') === 'dilenyds' && !await s.locator('#sagMenu').count(), 'listeden gidilmedi');
    // yuvarlak kategori
    await o.e('go("kutuphane")'); await o.otur(); const f = s.locator('#main .kyt[data-akl="f1"]'); await f.locator('.altok').click(); await s.locator('#sagMenu [data-altg="c:f3"]').click(); iste(await o.e('return V.cat') === 'f3', 'kategoriye gidilmedi');
    await o.e('go("kutuphane")'); await o.otur(); await f.locator('.kyr').click({ button: 'right' }); await s.locator('#sagMenu button', { hasText: /^İçindekiler$/ }).click(); await s.waitForSelector('#sagMenu.altm'); iste((await s.locator('#sagMenu [data-altg]').allTextContents()).join() === 'Aristoteles,Platon,Diyaloglar', 'ağaç: ' + await s.locator('#sagMenu [data-altg]').allTextContents());
    await s.keyboard.press('ArrowDown'); await s.keyboard.press('ArrowLeft'); iste(await s.locator('#sagMenu [data-altg]').count() === 2, 'dal kapanmadı'); await s.keyboard.press('Escape'); iste(!await s.locator('#sagMenu').count(), 'Esc kapatmadı');
    iste(!await s.locator('#main .kyt[data-akl="c-kutuphane0"] .altk').count(), 'alt klasörü olmayanda ok var');
  },
};
