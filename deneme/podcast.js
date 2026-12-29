/* Video/Podcast: hazır podcast ve video dizileri dört klasörde, silinen dönmez, kullanıcının eklediği tekrar eklenmez */
const { dosyalar, iste } = require('./ortak');
const kur = async (o, F) => { await o.koy(F || dosyalar({ items: {}, cats: {} })); await o.ac(); await o.bekle(() => o.e("return meta('podek').ek?.length===PODL.length"), 'diziler eklenmedi', 30000) };
const HAZIR = "items('video').filter(i=>i.id.startsWith('pod-'))";
module.exports = {
  async 'podcast: liste eksiksiz, bölümün adı Video/Podcast, dört yuvarlak klasör'(o) {
    await kur(o); const { p } = o;
    const k = await o.e("return PODL.filter(x=>x.length!==8||!PODK.some(c=>c[0]===x[0])||!x[2]||!x[3]||!x[6]||!x[7]||!safeUrl(x[4])||/[âîûÂÎÛ]/.test([x[6],x[7]].join())).map(x=>x[1])"); iste(!k.length, 'bozuk satır: ' + k);
    iste(await o.e('return new Set(PODL.map(x=>x[1])).size===PODL.length&&new Set(PODL.map(x=>x[4])).size===PODL.length'), 'aynı kayıt iki kez');
    await o.e('go("video")'); for (const a of ['Edebiyat', 'Osmanlı müziği', 'Sanat ve yazma eserler']) await p.waitForSelector(`#main .kyuv .kyt:has-text("${a}")`); iste(await o.e('return SM.video.n') === 'Video/Podcast', 'bölüm adı');
    iste(await o.e("return cats('video').filter(c=>c.id.startsWith('podk-')&&logoVar(c)).length") === 4, 'logolu dört klasör');
    await p.click('#main .kyt[data-akl="podk-osmanli"] .kyb'); await p.waitForSelector('#main [data-rid="pod-eldem"]');
    const b = await o.e("return " + HAZIR + ".map(i=>[i.id,izlU(i),(i.links||[])[0].u]).filter(x=>x[1]!==x[2])"); iste(!b.length, 'açılmayan bağlantı: ' + b);
    iste(await o.e("return " + HAZIR + ".every(i=>!sfNotAl(i))&&sfNotAl({id:'x',s:'video'})"), 'hazır tanıtım yazısı Havuz\'a girer');
    iste(await p.locator('#main [data-rid="pod-eldem"] .izb').getAttribute('aria-label') === 'Dinle', 'Dinle düğmesi');
  },
  async 'podcast: silinen dönmez, kullanıcının kendi eklediği ve kendi klasörü korunur'(o) {
    const u = 'https://podcasts.apple.com/fr/podcast/histoire-turque-et-ottomane-edhem-eldem/id1644150155';
    await kur(o, dosyalar({ items: { benim: { s: 'video', t: 'Benim podcastim', cat: 'ed', links: [{ l: 'Dinle', u }], note: 'Kendi notum', _u: 1 } }, cats: { ed: { s: 'video', name: 'EDEBİYAT', parent: null, o: 1, _u: 1 } } }));
    iste(await o.e("return !S.items.has('pod-eldem')&&S.items.get('benim').note==='Kendi notum'&&!S.cats.has('podk-edebiyat')&&S.items.get('pod-birds').cat==='ed'"), 'kullanıcının kaydı yahut klasörü');
    const n = await o.e('return ' + HAZIR + '.length'); await o.e("await copItem(S.items.get('pod-rumi'))"); await o.yaz(); await o.kapat(); await o.ac(); await o.p.waitForTimeout(1500);
    iste(await o.e('return ' + HAZIR + '.length') === n - 1 && !await o.e("return S.items.has('pod-rumi')"), 'silinen döndü');
  },
};
