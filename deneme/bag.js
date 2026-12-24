const { dosyalar, ornek, iste } = require('./ortak');
const kur = async (o, ek) => { const d = ornek(10); Object.assign(d.items, ek); for (const i of Object.values(ek)) { i.f = i.f || {}; i._u = i._u || 1.7e12; i.c = i.c || 1.7e12 } await o.koy(dosyalar(d)); await o.ac(); await o.p.waitForTimeout(400) };
module.exports = {
  'ad değişince bağlar da değişir, geri alınınca döner': async o => {
    await kur(o, { hedef: { s: 'kisi', t: 'Hafız' }, n1: { s: 'not', t: 'Birinci', note: 'Bak: [[hafız]] ve [[Başka]]' }, k1: { s: 'kutuphane', t: 'Kitap', notes: [{ id: 'q', d: '2026-01-01', t: '[[Hafız]] üzerine' }] }, y1: { s: 'yazi', t: 'Yazı', body: '**[[Hafız]]** için', cat: 'c-not0' } });
    iste(await o.e(`return backlinks(S.items.get('hedef')).length`) >= 3, 'geri bağlantı');
    await o.e(`await kayitli('Ad',async()=>saveItem({...S.items.get('hedef'),t:'Hafız-ı Şirazi'}))`);
    iste(await o.e(`const g=k=>S.items.get(k);return g('n1').note==='Bak: [[Hafız-ı Şirazi]] ve [[Başka]]'&&g('k1').notes[0].t.startsWith('[[Hafız-ı Şirazi]]')&&g('y1').body==='**[[Hafız-ı Şirazi]]** için'`), 'yazılar yenilenmedi');
    iste(await o.e(`return bagCoz('Hafız')[0]?.id==='hedef'&&/class="wl"/.test(md('[[HAFIZ]]'))`), 'eski ad bulunmuyor');
    await o.e('await geriAl()'); iste(await o.e(`return S.items.get('hedef').t==='Hafız'&&S.items.get('n1').note.includes('[[hafız]]')&&bagCoz('hafız')[0].id==='hedef'`), 'geri alınmadı');
  },
  'yazarken ara adlar birikmez': async o => {
    await kur(o, { hedef: { s: 'not', t: 'Deneme adı' } }); await o.e(`for(const t of ['Deneme adı y','Deneme adı ye','Deneme adı yeni'])await saveItem({...S.items.get('hedef'),t})`);
    iste(JSON.stringify(await o.e(`return S.items.get('hedef').ea`)) === '["Deneme adı"]', 'ara adlar saklandı');
  },
  'aynı adda iki kayıt: sorulur ve sabitlenir': async o => {
    await kur(o, { a: { s: 'film', t: 'Gülün Adı' }, b: { s: 'kutuphane', t: 'Gülün Adı' }, n1: { s: 'not', t: 'Not', note: 'Bkz. [[Gülün Adı]]' } });
    await o.e(`await openWiki('Gülün Adı','n1')`); iste(await o.p.locator('#bagP [data-bags]').count() === 2, 'sorulmadı'); await o.p.click('#bagP [data-bags=b]');
    await o.bekle(() => o.e(`return S.items.get('n1').note==='Bkz. [[Gülün Adı ^b]]'`), 'sabitlenmedi'); iste(await o.e(`return md('[[Gülün Adı ^b]]').includes('>Gülün Adı</button>')&&backlinks(S.items.get('b')).length===1&&!backlinks(S.items.get('a')).length`), 'yanlış kayda bağlı');
    await o.e(`await saveItem({...S.items.get('b'),t:'Gülün Adı (roman)'})`); iste(await o.e(`return S.items.get('n1').note==='Bkz. [[Gülün Adı (roman) ^b]]'`), 'kimlikli bağ yenilenmedi');
    await o.e(`await saveItem({...S.items.get('a'),t:'Filmi'})`); iste(await o.e(`return bagCoz('Gülün Adı (roman) ^b')[0].id==='b'`), 'kimlik bozuldu');
  },
  'birbirine bağlı başlıksız notlar döngüye girmez': async o => {
    await kur(o, { a: { s: 'not', t: 'A', bo: 1, note: '[[B]] notu' }, b: { s: 'not', t: 'B', bo: 1, note: '[[A]] notu' } });
    await Promise.race([o.e(`await saveItem({...S.items.get('a'),note:'[[B]] değişti'})`), new Promise((_, r) => setTimeout(() => r(new Error('bitmedi')), 6000))]);
  },
  'bilgi haritası bağları görür': async o => { await kur(o, { a: { s: 'film', t: 'Ayna' }, n1: { s: 'not', t: 'Not', note: '[[Ayna]]' } }); await o.e(`go('iktibas')`); iste(await o.e(`return hrAg().K.some(k=>JSON.stringify(k).includes('bağlantı'))`), 'harita') },
};
