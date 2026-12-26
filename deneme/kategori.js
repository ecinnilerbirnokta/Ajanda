/* "Latince ve Yunanca" klasörünün Latin dünyası ve Yunan dünyası diye ayrılması */
const { dosyalar, iste, V } = require('./ortak');
const K = 'Latince ve Yunanca', veri = () => {
  const cats = {}, items = {}, kl = (id, name, parent, o) => { cats[id] = { s: 'kutuphane', name, parent, o, _u: 1 } }, ki = (id, cat, yol, ek) => { items[id] = { s: 'kutuphane', t: id, cat, f: { yer: yol + '/' + id + '.pdf' }, c: 1.7e12, u: 1.7e12, _u: 1.7e12, ...ek } };
  kl('r', K, null, 38); kl('l', 'Latince', 'r', 40); kl('y', 'Yunanca', 'r', 39); kl('f', 'Klasik Filoloji', 'r', 41); kl('b', 'Bilim', null, 50);
  ki('gramer', 'l', K + '/Latince', { note: 'notum', fav: true }); ki('ilyada', 'y', K + '/Yunanca'); ki('sandys', 'f', K + '/Klasik Filoloji'); ki('kokteki', 'r', K); ki('fizik', 'b', 'Bilim', { ck: ['l'] });
  return dosyalar({ items, cats }, { [V + 'meta.json']: JSON.stringify({ altkl: { 'kutuphane|': { ks: 1, tp: { r: { x: 40, y: 10, w: 13, h: 150 } } } } }) });
};
const hal = o => o.e(`const A=id=>S.cats.get(id)?.name,k={};for(const i of items('kutuphane'))k[i.t]=[i.cat,...(i.ck||[])].map(A).join('+');return {k,kok:kids('kutuphane',null).map(c=>c.name),not:S.items.get('gramer').note,yer:S.items.get('ilyada').f.yer,tp:meta('altkl')['kutuphane|'].tp}`);
module.exports = {
  async 'kategori: Latin dünyası ve Yunan dünyası'(o) {
    await o.koy(veri()); await o.ac(); await o.bekle(() => o.e("return meta('latyun').v===1"), 'ayrılmadı');
    const bak = h => {
      iste(h.kok.join() === 'Bilim,Latin dünyası,Yunan dünyası', 'kategoriler: ' + h.kok);
      iste(h.k.gramer === 'Latin dünyası' && h.k.ilyada === 'Yunan dünyası', 'kitaplar yanlış yerde'); iste(h.k.sandys === 'Latin dünyası+Yunan dünyası' && h.k.kokteki === h.k.sandys, 'ortak kitap ikisinde değil');
      iste(h.k.fizik === 'Bilim+Latin dünyası', 'öteki klasördeki kitap değişti'); iste(h.not === 'notum' && h.yer === K + '/Yunanca/ilyada.pdf', 'kayıt bozuldu'); iste(h.tp.l?.x === 40 && !h.tp.r, 'kutunun yeri kalmadı');
    };
    bak(await hal(o)); await o.yaz(); await o.kapat(); await o.ac(); bak(await hal(o));
    // eski disk klasörüne sonradan konan kitaplar
    await o.e(`const f=y=>({name:y.split('/').pop(),webkitRelativePath:'kok/'+y,size:9});await syncRecs(['gramer','ilyada','sandys','kokteki','fizik'].map(i=>f(S.items.get(i).f.yer)).concat(f(a[0]+'/Yunanca/Yeni Y.pdf'),f(a[0]+'/Latince/Yeni L.pdf'),f(a[0]+'/Yeni O.pdf')),new Set(),true)`, K);
    const h = await o.bekle(async () => { const h = await hal(o); return h.k['Yeni O'] && h.k['Yeni L'] && h.k['Yeni Y'] && h }, 'yeni kitaplar girmedi');
    iste(h.k['Yeni Y'] === 'Yunan dünyası' && h.k['Yeni L'] === 'Latin dünyası' && h.k['Yeni O'] === 'Latin dünyası+Yunan dünyası', 'yeni kitap yanlış yerde: ' + JSON.stringify(h.k)); bak(h);
    // çöpten geri getirilen eski klasör yeniden ayrılmaz
    await o.e("await copGeriGetir([...S.cop.values()].find(c=>c.n===a[0]));render();await new Promise(r=>setTimeout(r,500))", K); iste((await hal(o)).kok.includes(K), 'geri getirilen klasör yeniden silindi');
  },
};
