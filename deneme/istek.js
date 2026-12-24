const { dosyalar, iste, V } = require('./ortak');
module.exports = {
  'istenen kitap ve site: bir kez eklenir, silinen geri gelmez': async o => {
    await o.koy(dosyalar()); await o.ac();
    const oku = () => o.e(`const i=S.items.get('istk-futurespast');return i&&{t:i.t,kat:catPath(i.cat).map(c=>c.name).join('/'),img:(i.img||[]).length,u:i.links[0].u}`);
    const k = await o.bekle(oku, 'kitap eklenmedi', 20000);
    iste(k.kat === 'Felsefe' && k.img === 1 && /archive\.org\/details\/futurespast/.test(k.u), 'kitap eksik: ' + JSON.stringify(k));
    const site = () => o.e(`return items('site').filter(i=>/eliteraturebook/.test(i.f?.adres)).map(i=>catPath(i.cat).map(c=>c.name).join('/'))`);
    await o.bekle(async () => (await site()).length === 1, 'site eklenmedi', 20000); iste((await site())[0] === 'Farsça akademik kaynaklar', 'site yanlış yerde');
    await o.bekle(() => o.e(`return (meta('istkitap').ek||[]).length===1`), 'meta yazılmadı');
    await o.e(`openItem('istk-futurespast')`); await o.e(`await db.collection('items').doc('istk-futurespast').delete();S.items.delete('istk-futurespast')`);
    await o.yaz(); await o.kapat(); await o.ac(); await new Promise(r => setTimeout(r, 5000));
    iste(!(await oku()), 'silinen kitap geri geldi'); iste((await site()).length === 1, 'site iki kez eklendi');
  },
};
