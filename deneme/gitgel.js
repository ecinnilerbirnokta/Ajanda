/* Gitgel tek şerit: türler, boş türler, yer ve durum süzgeci, Araçlar, ilçe kapama */
const { ornek, dosyalar, iste, V } = require('./ortak');
module.exports = {
  'gitgel: tek şerit, boş türler, yer ve durum, Araçlar, ilçe kapama': async o => {
    const O = ornek(10); ['Cami', 'Türbe', 'Müze'].forEach((name, k) => O.cats['t' + k] = { s: 'gitgel', name, parent: null, o: k, _u: 1 }); O.cats.t1a = { s: 'gitgel', name: 'Paşa', parent: 't1', o: 0, _u: 1 };
    for (let i = 0; i < 6; i++) O.items['g' + i] = { s: 'gitgel', t: 'Mekan ' + i, cat: i < 4 ? 't0' : 't1a', done: i === 0, f: { il: 'İstanbul', ilce: i % 2 ? 'Fatih' : 'Üsküdar' }, c: 1, u: 1, _u: 1 };
    await o.koy(dosyalar(O, { [V + 'meta.json']: JSON.stringify({ gitgel: { kh: 1, stl: 1 }, gorunum: { par: { 'kr:gitgel': { is: 114 } } } }) })); await o.ac(); const { p } = o; await o.e(`go('gitgel')`);
    const say = n => o.bekle(async () => await p.locator('#main .card[data-rid]').count() === n, n + ' mekan'), tur = n => o.bekle(async () => await p.locator('#main .kyt[data-akl]').count() === n, n + ' tür');
    await say(6); await tur(2); await o.bekle(() => o.e(`return krBic('kr:gitgel').is===66&&meta('gitgel').ts===1`), "yuvarlak boyu bir kez küçülmedi"); await p.waitForTimeout(400);
    iste(await p.locator('#main .okk').count() === 0, 'kapak şeridi kapalı başlamadı');
    await p.click('[data-gsbos]'); await tur(3); await p.click('[data-gsbos]'); await tur(2);
    await p.click('.kyb[data-cat="t0"]'); await say(4); await tur(2); iste(await p.locator('.kyt[aria-current][data-akl="t0"]').count() === 1, 'açık tür işaretli değil');
    await p.click('.gsy [data-cat=""]'); await say(6); await p.click('.kyb[data-cat="t1"]'); await say(2); await p.click('.kyb[data-cat="t1a"]'); await say(2); await tur(1); await p.click('h2 [data-cat=""]'); await say(6);
    await p.click('[data-gsa=yer]'); await p.selectOption('[data-gsp=yer] [data-fv=ilce]', 'Fatih'); await say(3); iste(await p.isVisible('[data-gsp=yer]'), 'yer kutusu seçince kapandı'); await p.click('[data-gsyer]'); await say(6);
    await p.click('[data-stc=done]'); await say(1); await p.click('[data-stc=all]'); await say(6);
    await p.click('[data-gskat] >> nth=0'); await say(3); await p.click('[data-gskat] >> nth=0'); await say(6);
    await p.click('[data-gsa=ar]'); await p.keyboard.press('Escape'); iste(!await p.isVisible('[data-gsp=ar]'), 'Araçlar Esc ile kapanmadı');
    await p.click('[data-gsa=ar]'); await p.click('[data-gzac]'); iste(!await p.isVisible('[data-gsp=ar]'), 'Araçlar seçince kapanmadı');
  },
};
