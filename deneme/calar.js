/* Çalar yardımcıları: dakikalı satırlar, benzer kayıtlar, kendiliğinden dolan listeler */
const { dosyalar, iste } = require('./ortak');
const YT = n => [{ l: 'İzle', u: 'https://www.youtube.com/watch?v=aaaaaaaaaa' + n }];
const veri = () => {
  const items = {}, ek = (id, o) => { items[id] = { id, f: {}, c: 1.7e12, u: 1.7e12, _u: 1.7e12, ...o } };
  ek('a', { s: 'muzik', t: 'Bir', f: { besteci: 'Örnek Bestekar' }, links: YT(1), fav: true }); ek('b', { s: 'muzik', t: 'İki', f: { besteci: 'Örnek Bestekar' }, links: YT(2) }); ek('c', { s: 'muzik', t: 'Üç', f: { besteci: 'Dede' } });
  ek('v', { s: 'video', t: 'Ders', links: YT(3), note: 'Açıklama\n0:00 Giriş\n12:30 - Konu', tags: ['nadirkelam'] }); ek('k', { s: 'kutuphane', t: 'Kitap', tags: ['nadirkelam'] });
  return dosyalar({ items, cats: {} });
};
module.exports = {
  async 'çalar: bölüm ve söz satırları'(o) {
    await o.koy(veri()); await o.ac();
    iste(await o.e("return zSat('1:02:03 Ad')[0].s===3723&&zSat('[00:12.34]söz')[0].t==='söz'&&zSat('0:05\\nmerhaba')[0].s===5&&zSat('düz 12:30')[0].s===null"), 'satır okunmadı');
    iste(await o.e("return bolL(S.items.get('v'),'aaaaaaaaaa3').map(x=>x.s+x.t).join()") === '0Giriş,750Konu', 'açıklamadaki bölümler okunmadı');
    await o.e("await ypKaydet('a','soz','','[00:01.00]ilk')"); await o.yaz(); await o.ac(); iste(await o.e("return S.items.get('a').soz['']") === '[00:01.00]ilk', 'söz kaydolmadı');
  },
  async 'çalar: benzerleri ve listeler'(o) {
    await o.koy(veri()); await o.ac();
    iste(await o.e("return benzer('a').map(x=>x.i.id).join()") === 'b', 'aynı bestecinin eseri bulunmadı'); iste(await o.e("return benzer('k').map(x=>x.i.id).join()") === 'v', 'başka bölümdeki benzer bulunmadı');
    await o.e("go('muzik')"); iste(await o.e("return otL().find(x=>x.id==='fav').L.map(i=>i.id).join()") === 'a', 'Sevdiklerim dolmadı'); iste(!(await o.e("return otL().some(x=>x.L.some(i=>i.id==='c'))")), 'çalınamayan kayıt listeye girdi');
  },
};
