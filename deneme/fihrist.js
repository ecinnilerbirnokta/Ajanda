/* Fihrist: okla açılan liste (ktp-263) */
const { dosyalar, iste } = require('./ortak');
const veri = () => {
  const cats = {}, items = {}, kat = (id, name, parent, o) => cats[id] = { s: 'fihrist', name, parent, o, ktp: '', _u: 1 };
  kat('fh-aruz', 'Aruz', null, 1); cats['fh-aruz'].tip = 'aruz'; kat('ka', 'Zeyl', 'fh-aruz', 1); kat('kb', 'Başlangıç', 'fh-aruz', 2); kat('ka1', 'Birinci dil', 'ka', 1);
  cats.kk = { s: 'kutuphane', name: 'Raf', parent: null, o: 1, _u: 1 };
  items.kit = { s: 'kutuphane', cat: 'kk', t: 'Uydurma Kitap', f: {}, c: 1, u: 1, _u: 1 };
  const m = (id, t, sira, ek = {}, note = '') => items[id] = { s: 'fihrist', t, cat: 'ka1', ck: [], note, f: { tur: 'eser', muellif: 'Yazar ' + id, kitaplar: [], havuz: [], baglar: [], diller: {}, sira, ...ek }, c: 1, u: 1, _u: 1 };
  m('e1', 'Zambak Risalesi', 1, { eldeyok: 1 }, '**Konusu:** uydurma\n\n> متن قصير\n\nSon söz.¹\n\n**Dipnotlar**\n\n¹ Bir yazar, [[Uydurma Kitap ^kit]], s. 5');
  m('e2', 'Ada Kitabı', 2, { kitaplar: ['kit'], eldeyok: 1, diller: { ar: 'كتاب' } });
  return dosyalar({ items, cats }, { '_Kutuphane/veri/meta.json': JSON.stringify({ fihrist: { kurulu: 1, surum: 262 } }) });
};
module.exports = {
  async 'fihrist: Aruz okla açılan liste, sıra, elimizde yok, arama ve açık kalma'(o) {
    await o.koy(veri()); await o.ac(); await o.otur(); const { p } = o;
    await o.e("go('fihrist',{cat:'fh-aruz'})"); await o.otur();
    const ust = await p.locator('#main .fhoklar>details>summary b').allTextContents();
    iste(ust.join() === 'Zeyl,Başlangıç', 'başlıklar kendi sırasında değil: ' + ust);
    await p.click('[data-fhok="ka"]>summary'); await p.click('[data-fhok="ka1"]>summary');
    const ad = await p.locator('[data-fhok="ka1"] .fhok>summary b').allTextContents();
    iste(ad.join() === 'Zambak Risalesi,Ada Kitabı', 'maddeler sırasında değil: ' + ad);
    iste(await p.locator('[data-fhok="e1"]>summary .badge').textContent() === 'Elimizde yok', 'elimizde yok yazmadı');
    iste(await p.locator('[data-fhok="e2"]>summary .badge').count() === 0, 'kitabı olan maddede elimizde yok yazdı');
    iste(await p.locator('[data-fhok="e1"] .mdq').count() === 0, 'madde açılmadan içi çizildi');
    await p.click('[data-fhok="e1"]>summary'); await p.waitForSelector('[data-fhok="e1"] .mdq');
    iste(await p.locator('[data-fhok="e1"] .mdq').evaluate(x => getComputedStyle(x).direction) === 'rtl', 'Arapça alıntı sağdan başlamadı');
    await p.click('[data-fhok="e1"] [data-fhdp="1"]');
    iste(await p.locator('[data-fhok="e1"] .fhdip.fhdsec').count() === 1, 'dipnot numarası kaynağına gitmedi');
    iste((await p.locator('[data-fhok="e1"] [data-fhdp="1"]').getAttribute('title')) === 'Bir yazar, Uydurma Kitap, s. 5', 'numarada kaynak okunmadı');
    iste(await p.locator('[data-fhok="e1"] .fhdip .wl:not(.new)').count() === 1, 'dipnottaki kitap bağlanmadı');
    await o.e('render()'); await o.otur();
    iste(await p.locator('[data-fhok="e1"] .mdq').isVisible(), 'yeniden çizilince açık madde kapandı');
    await p.click('[data-fhok="e2"]>summary'); await p.waitForSelector('[data-fhok="e2"] [data-read="kit"]');
    await p.click('[data-fhok="e2"]>summary .fhokb'); await o.bekle(() => o.e("return !!OV.innerHTML&&OV.textContent.includes('Uydurma Kitap')"), 'Kütüphanede düğmesi kitabı açmadı'); await o.e('closeOv()');
    await p.fill('#fhAra', 'zambak'); await o.bekle(async () => await p.locator('#main .fhok[data-fhok^="e"]').count() === 1 && await p.locator('[data-fhok="e1"]>summary').isVisible(), 'arama süzmedi');
    await p.click('[data-fhok="e1"] [data-fhac]'); await o.otur();
    iste(await p.locator('#main .fhoz').count() === 0, 'eser maddesinde boş bahir kutusu çıktı');
    await o.e("const {id,...r}=S.items.get('e1');await saveItem({...r,id,f:{...r.f,tur:'kavram'}});render()"); await o.otur();
    iste(await p.locator('#main .fhoz').count() === 0, 'konu maddesinde boş bahir kutusu çıktı');
    await o.e("const e=S.items.get('e1');await saveItem({...e,f:{...e.f,bahir:'Uydurma bahir'}});render()"); await o.otur();
    iste(await p.locator('#main .fhoz').count() === 1, 'bahri yazılan maddede bahir kutusu görünmedi');
    await o.e("const e=S.items.get('e1');await saveItem({...e,f:{...e.f,takti:'. – – / . –'}});render()"); await o.otur();
    iste((await p.locator('#main .fhoz .fhtk').textContent()) === '. – – / . –', 'vezin sayfasında açık ve kapalı heceler görünmedi');
    await o.e("go('fihrist',{cat:S.items.get('e1').cat})"); await o.otur();
    iste(await p.locator('#main [data-fhok="e1"] > summary .fhtk').count() === 1, 'listede vezin satırında heceler görünmedi');
    iste(!o.hata.length, 'sayfa hatası: ' + o.hata);
  },
};
