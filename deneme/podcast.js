/* Video/Podcast: hazır podcast ve video dizileri dört klasörde, müzikle ilgili olanlar Müzik bölümünde; silinen dönmez, kullanıcının eklediği tekrar eklenmez */
const { dosyalar, iste } = require('./ortak');
const kur = async (o, F) => { await o.koy(F || dosyalar({ items: {}, cats: {} })); await o.ac(); await o.bekle(() => o.e("return meta('podek').ek?.length===PODL.length"), 'diziler eklenmedi', 30000) };
const HAZIR = "[...items('video'),...items('muzik')].filter(i=>i.id.startsWith('pod-'))";
const tasi = async (o, v) => {
  const u = 'https://ornek.test/', I = (id, cat, x) => [id, { s: 'video', t: id, cat, f: { kanal: 'Kanal ' + id }, note: 'Dil: X', links: [{ l: 'İzle', u: u + id }], done: false, c: 1, ...x }];
  const items = Object.fromEntries([I('pod-feldman', 'podk-muzik', { done: true, notes: [{ id: 'n1', t: 'notum' }] }), I('pod-neva', 'baska'), I('pod-cantemir', 'podk-muzik'), I('benim', 'alt', { ck: ['podk-muzik', 'baska'] }), I('film', 'baska', { ck: ['podk-muzik'] })]);
  const cats = { 'podk-muzik': { s: 'video', name: 'Saray musikisi', parent: null, o: 1, sv: 's-ms-tanbur' }, alt: { s: 'video', name: 'Alt', parent: 'podk-muzik', o: 2 }, baska: { s: 'video', name: 'Başka', parent: null, o: 3 } };
  const M = varolan => ({ ...dosyalar({ items, cats: varolan ? { ...cats, mv: { s: 'muzik', name: 'Osmanlı Müziği', parent: null, o: 1 } } : cats }), '_Kutuphane/veri/meta.json': JSON.stringify({ podek: { ek: ['feldman', 'erguner', 'neva', 'cantemir'] } }) });
  await o.koy(M(v)); await o.ac(); await o.bekle(() => o.e("return meta('podek').mz===1"), 'taşınmadı', 30000); await o.yaz(); await o.kapat(); await o.ac(); const h = v ? 'mv' : 'podk-muzik';
  const g = await o.e("const g=id=>{const i=S.items.get(id);return i&&[i.s,i.cat,(i.ck||[]).join()].join('|')},c=id=>{const c=S.cats.get(id);return c&&c.s+'|'+c.parent};return {f:g('pod-feldman'),n:g('pod-neva'),b:g('benim'),v:g('film'),k:c('podk-muzik'),a:c('alt'),e:S.items.has('pod-erguner'),x:S.items.get('pod-feldman'),nv:S.items.get('pod-neva').f.icraci}");
  iste(g.f === `muzik|${h}|` && g.n === `muzik|${h}|` && g.b === 'muzik|alt|' + h && g.v === 'video|baska|' && g.a === 'muzik|' + h && (v ? !g.k : g.k === 'muzik|null') && !g.e, 'yer: ' + JSON.stringify(g));
  iste(g.x.done && g.x.notes[0].t === 'notum' && g.x.note === 'Kanal: Kanal pod-feldman\nDil: X' && /Aydemir/.test(g.nv), 'içerik: ' + JSON.stringify(g.x));
  await o.e('go("muzik")'); await o.p.waitForSelector(`#main .kyt[data-akl="${h}"]`); await o.p.click(`#main .kyt[data-akl="${h}"] .kyb`); await o.p.waitForSelector('#main [data-rid="pod-feldman"]');
};
module.exports = {
  async 'podcast: liste eksiksiz, bölümün adı Video/Podcast, klasörler yerinde'(o) {
    await kur(o); const { p } = o;
    const k = await o.e("return PODL.filter(x=>x.length!==8||!PODK.some(c=>c[0]===x[0])||!x[2]||!x[3]||!x[6]||!x[7]||!safeUrl(x[4])||/[âîûÂÎÛ]/.test([x[6],x[7]].join())).map(x=>x[1])"); iste(!k.length, 'bozuk satır: ' + k);
    iste(await o.e('return new Set(PODL.map(x=>x[1])).size===PODL.length&&new Set(PODL.map(x=>x[4])).size===PODL.length'), 'aynı kayıt iki kez');
    await o.e('go("video")'); for (const a of ['Edebiyat', 'Osmanlı', 'Sanat ve yazma eserler']) await p.waitForSelector(`#main .kyuv .kyt:has-text("${a}")`); iste(await o.e('return SM.video.n') === 'Video/Podcast', 'bölüm adı');
    iste(await o.e("return cats('video').filter(c=>c.id.startsWith('podk-')&&logoVar(c)).length+'|'+cats('muzik').filter(c=>c.id==='podk-muzik'&&logoVar(c)).length") === '3|1', 'logolu klasörler');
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
  async 'podcast: Osmanlı müziği Müzik bölümüne içindekilerle taşınır, işaret, not ve alt klasör durur'(o) { await tasi(o, 0) },
  async 'podcast: Müzik bölümünde aynı adlı klasör varsa ona taşınır, boş klasör kalmaz'(o) { await tasi(o, 1) },
};
