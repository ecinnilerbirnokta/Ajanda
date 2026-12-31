/* Devam edenler: bütün bölümlerde yarım kalanlar tek listede, kaldığı yerle; tıklayınca oradan sürer */
const { dosyalar, iste } = require('./ortak');
const YT = v => [{ l: 'İzle', u: 'https://www.youtube.com/watch?v=' + v }];
const veri = () => {
  const items = {}, e = (id, x) => { items[id] = { f: {}, c: 1.7e12, u: 1.7e12, _u: 1.7e12, ...x } };
  e('k1', { s: 'kutuphane', t: 'Hoş Sada', wip: true, f: { yer: 'a/hos.pdf' } }); e('k2', { s: 'kutuphane', t: 'Tekhne', f: { yer: 'a/t.pdf' } }); e('k3', { s: 'kutuphane', t: 'Açılmamış', f: { yer: 'a/x.pdf' } });
  e('v1', { s: 'video', t: 'Devlet Dersleri', links: YT('aaaaaaaaaa1') }); e('v2', { s: 'video', t: 'Biten Ders', done: true, links: YT('aaaaaaaaaa2') }); e('f1', { s: 'film', t: 'Gülün Adı', wip: true }); e('m1', { s: 'muzik', t: 'Kısa Şarkı', links: YT('aaaaaaaaaa3') });
  e('p1', { s: 'video', t: 'Uzman Podcast', pb: { rss: 'https://ornek.org/rss' }, links: [{ l: 'Dinle', u: 'https://ornek.org/p' }] }); e('y1', { s: 'yazi', t: 'Makale', cat: 'cy', f: { durum: 'devam ediyor' } });
  return dosyalar({ items, cats: { cy: { s: 'yazi', name: 'Makaleler', parent: null, o: 1, _u: 1 } } });
};
const kur = async o => {
  await o.koy(veri()); await o.ac(); await o.otur();
  await o.e(`localStorage.setItem('kutuphane.sayfa.k1','45');localStorage.setItem('kutuphane.npg.k1','320');localStorage.setItem('kutuphane.sayfa.k2','12');ilrKoy('v2',500,3600);ilrKoy('m1',100,240);ilrKoy('v1',754,3600,'aaaaaaaaaa1');
    PODB.set('p1',[{i:'e1',t:'Birinci Bölüm',s:2400,a:'https://ornek.org/1.mp3'}]);await new Promise(r=>setTimeout(r,20));await podMy('p1',v=>{v.y.e1=1300;v.z=Date.now();v.son={i:'e1',t:'Birinci Bölüm',n:2400}});
    await dlMY(m=>{m.D={...m.D,fr:{3:{ad:'',w:10,o:0}}}});await dlPY('fr',m=>{m.son={no:3,g:1,z:Date.now()-9e9}});go('home')`); await o.p.waitForSelector('.kapak .dvr');
};
const L = (o, y = '.kapak') => o.e("return [...document.querySelectorAll(a[0]+' .dvr')].map(x=>x.dataset.dv)", y), yer = (o, k) => o.p.locator(`.kapak .dvr[data-dv="${k}"] small`).textContent();
module.exports = {
  async 'devam: her bölümden yarım kalanlar kaldığı yerle görünür, biten ve kısa olan görünmez'(o) {
    await kur(o); const l = await L(o); iste([...l].sort().join() === 'd:fr,i:f1,i:k1,i:k2,i:p1,i:v1,i:y1', 'liste: ' + l); iste(l[0] === 'i:p1' && l[1] === 'i:v1', 'son açılan üstte: ' + l);
    for (const [k, s] of [['i:k1', 's. 45 / 320'], ['i:v1', '12:34 / 1:00:00'], ['i:p1', 'Birinci Bölüm · 21:40 / 40:00'], ['d:fr', '3. defter, 2. grup']]) iste((await yer(o, k)).includes(s), k + ': ' + await yer(o, k));
  },
  async 'devam: tıklayınca kaldığı yerden sürer'(o) {
    await kur(o); await o.e("window.__c=[];ytOpen=async(u,id)=>{__c.push(['yt',u,id])};pcAc=async(id,b)=>{__c.push(['pod',id,b.i])};readItem=id=>{__c.push(['kitap',id])}");
    for (const k of ['i:v1', 'i:p1', 'i:k1']) await o.p.click(`.kapak .dvr[data-dv="${k}"] .dvb`); await o.bekle(() => o.e('return __c.length===3'), 'üçü açılmadı');
    iste(await o.e("return JSON.stringify(__c.map(x=>x.at(-1)))") === '["v1","e1","k1"]', await o.e('return JSON.stringify(__c)'));
    await o.p.click('.kapak .dvr[data-dv="d:fr"] .dvb'); await o.bekle(() => o.e("return V.sec==='dil'&&V.dk==='fr'&&V.dn===3&&V.dg===1"), 'defter açılmadı');
  },
  async 'devam: kaldırma, geri alma, yeniden açınca dönme, sıfırlama'(o) {
    await kur(o); const { p } = o; await p.click('.kapak [data-dvx="i:v1"]'); await o.bekle(async () => !(await L(o)).includes('i:v1'), 'video kalkmadı'); await p.click('.kapak [data-dvx="d:fr"]'); await o.bekle(async () => !(await L(o)).includes('d:fr'), 'defter kalkmadı');
    await o.yaz(); await o.ac(); await o.otur(); await p.waitForSelector('.kapak .dvr'); let l = await L(o); iste(!l.includes('i:v1') && !l.includes('d:fr'), 'yenileyince döndü: ' + l);
    await p.click('.kapak [data-dvx="i:f1"]'); await o.bekle(async () => !(await L(o)).includes('i:f1'), 'film kalkmadı'); await o.e('await geriAl()'); await o.bekle(async () => (await L(o)).includes('i:f1'), 'geri gelmedi');
    await o.e("await new Promise(r=>setTimeout(r,20));ilrKoy('v1',900,3600);render()"); iste((await L(o)).includes('i:v1'), 'yeniden izlenince dönmedi');
    await p.click('.kapak [data-dvsif]'); await p.click('#askOk,.ov button.p'); await o.bekle(async () => !(await L(o)).length, 'boşalmadı'); iste(await o.e("return S.items.has('k1')&&kalP(S.items.get('k1'))===45"), 'kayıt yahut yeri silindi');
  },
  async 'devam: üst şerit düğmesi her bölümde, sağ tık, tür gizleme, kapak şeridi'(o) {
    await kur(o); const { p } = o; await o.e("dvUstYaz(1);go('film')"); await o.otur(); await p.click('#dvUst'); iste((await L(o, '#dvMenu')).length === 7, 'açılan liste'); await p.keyboard.press('Escape'); iste(!await p.locator('#dvMenu').count(), 'Esc'); await p.keyboard.press('Alt+s'); await p.waitForSelector('#dvMenu');
    await p.click('#dvMenu [data-dvne]'); await p.locator('#sagMenu button', { hasText: 'Yazılarım' }).click(); await o.bekle(async () => !(await L(o, '#dvMenu')).includes('i:y1'), 'tür gizlenmedi');
    await p.click('#dvMenu .dvr[data-dv="i:v1"]', { button: 'right' }); await p.locator('#sagMenu button', { hasText: 'İzlendi' }).click(); await o.bekle(() => o.e("return S.items.get('v1').done"), 'bitti işareti'); iste(!(await L(o, '#dvMenu')).includes('i:v1'), 'biten listede'); await p.keyboard.press('Escape');
    await o.e("go('kutuphane');await okSecYaz('kut','dev')"); await p.waitForSelector('#main .okk [data-dvac="i:f1"]'); iste(/21:40/.test(await p.locator('#main .okk [data-dvac="i:p1"] small').first().textContent()), 'şeritte yer');
    await o.e("window.__c=[];readItem=id=>{__c.push(id)}"); await p.locator('#main .okk [data-dvac="i:k1"]').first().click(); iste(await o.e('return __c.join()') === 'k1', 'şeritten sürmedi');
  },
};
