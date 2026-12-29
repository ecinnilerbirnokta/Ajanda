/* Bağlantıdan ekle: siteler taklit cevap verir, gerçek siteye gidilmez */
const { dosyalar, iste } = require('./ortak');
const J = (r, o) => r.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(o) });
const kap = n => 'https://kapak.test/' + n + '.jpg';
const elma = (n, ek = []) => ({ results: [{ wrapperType: 'track', kind: 'podcast', collectionId: 77, collectionName: 'Mantıku\'t-Tayr Dersleri', artistName: 'Attar Radyosu', artworkUrl600: kap('elma'), feedUrl: 'https://besle.test/attar', trackCount: n }, ...ek, ...Array.from({ length: n }, (_, i) => ({ kind: 'podcast-episode', trackId: 900 + i, episodeGuid: 'g' + i, trackName: 'Vadi ' + (n - i), releaseDate: '2026-0' + (n - i) + '-01T00:00:00Z', trackTimeMillis: 600000, episodeUrl: 'https://ses.test/' + i + '.mp3', trackViewUrl: 'https://podcasts.apple.com/us/podcast/x/id77?i=' + (900 + i) }))] });
const rss = n => `<?xml version="1.0"?><rss xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd"><channel><title>Kurum &amp; Dersler</title><itunes:author>Kurum</itunes:author><itunes:image href="${kap('rss')}"/><description>&lt;p&gt;Tanıtım&lt;/p&gt;&lt;script&gt;window.__K=1&lt;/script&gt;</description>${Array.from({ length: n }, (_, i) => `<item><title>Ders ${n - i} &lt;img src=x onerror=window.__K=1&gt;</title><guid>r${n - i}</guid><pubDate>Mon, 0${n - i} Jun 2026 10:00:00 GMT</pubDate><itunes:duration>1:02:03</itunes:duration><enclosure url="http://ses.test/r${n - i}.mp3" type="audio/mpeg"/></item>`).join('')}</channel></rss>`;
const kur = async (o, D = {}) => {
  await o.koy(dosyalar({ items: {}, cats: {} })); D.n = 0; D.rss = 2; o.istek = [];
  await o.p.route(u => u.hostname !== 'localhost', r => {
    const u = r.request().url(), x = new URL(u), q = x.searchParams; o.istek.push(u);
    if (x.hostname === 'itunes.apple.com') { const j = /podcastEpisode&limit=10/.test(u) ? { results: q.get('term') === 'Vadi 3' ? [{ trackName: 'Vadi 3', collectionId: 77 }] : [] } : /search/.test(u) ? { results: /tayr/i.test(q.get('term')) ? [elma(3).results[0]] : [] } : q.get('id') === '77' ? elma(3) : { results: [] }; if (D.betik) return q.get('callback') ? r.fulfill({ contentType: 'text/javascript', body: q.get('callback') + '(' + JSON.stringify(j) + ')' }) : r.abort(); return J(r, j) }
    if (x.hostname === 'open.spotify.com') return J(r, { title: 'Vadi 3', thumbnail_url: kap('spotify') });
    if (x.hostname === 'vimeo.com') return J(r, { title: 'Bir konferans', author_name: 'Müze', thumbnail_url: kap('vimeo'), duration: 3600 });
    if (x.hostname === 'archive.org') return J(r, { metadata: { title: 'Eski kayıtlar', creator: 'Radyo', mediatype: 'audio' }, files: [{ name: 'a.flac', source: 'original' }, { name: 'a.mp3', title: 'Birinci', length: '61.5', source: 'derivative', original: 'a.flac' }, { name: 'a.ogg', source: 'derivative', original: 'a.flac' }, { name: 'b.mp3', title: 'İkinci', length: '02:00', source: 'original' }] });
    if (x.hostname === 'besle.test' && !D.kapali) return r.fulfill({ contentType: 'text/xml', headers: { 'access-control-allow-origin': '*' }, body: rss(D.rss) });
    if (x.hostname === 'api.rss2json.com') return J(r, { status: 'ok', feed: { title: 'Kapalı besleme', image: kap('k') }, items: [{ title: 'Tek', guid: 't', pubDate: '2026-06-01 10:00:00', link: 'https://besle.test/t', enclosure: { link: 'https://ses.test/t.mp3', type: 'audio/mpeg', duration: 60 } }] });
    if (/r\.jina\.ai\/https:\/\/music\.amazon/.test(u)) return J(r, { data: { title: "Mantıku't-Tayr Dersleri Podcast | Listen on Amazon Music" } });
    if (/hatali/.test(u)) return J(r, { data: { title: 'Internet Archive: Error' } });
    if (x.hostname === 'r.jina.ai') return /bilinmez/.test(u) ? r.abort() : J(r, { data: { title: 'France Culture | Doğu dersleri', metadata: { 'og:title': 'Doğu dersleri', 'og:image': kap('jina') } } });
    return r.abort();
  });
  await o.ac(); await o.e('go("video")'); await o.otur(); return D;
};
const ekle = async (o, metin) => { await o.e('return bgHepsi("video",bgSatir(a[0]))', metin); return o.e("return items('video').filter(i=>!PODL.some(x=>'pod-'+x[1]===i.id)&&!i.dz).sort((a,b)=>b.c-a.c)[0]") };
module.exports = {
  async 'bağlantı: düğmeden Apple Podcasts eklenir, bölümler gelir, ikinci kez eklenmez'(o) {
    await kur(o); const { p } = o; await p.click('#bulk'); await p.fill('#ytE [data-t]', 'https://podcasts.apple.com/us/podcast/x/id77'); await p.click('#ytE button.p'); await p.waitForSelector('#ytE', { state: 'detached' });
    const i = await o.e("return items('video').find(i=>i.pb?.ap==='77')"); iste(i && i.t === "Mantıku't-Tayr Dersleri" && i.f.kanal === 'Attar Radyosu' && i.kap === kap('elma') && i.links[0].l === 'Dinle', 'kayıt: ' + JSON.stringify(i));
    await o.e('openItem(a[0])', i.id); await p.waitForSelector('.pbr >> nth=2'); iste(/Vadi 3/.test(await p.locator('.pbr').first().textContent()) && /10 dk/.test(await p.locator('.pbr').first().textContent()), 'bölüm satırı');
    await p.fill('[data-pbq]', 'vadi 2'); await o.bekle(async () => await p.locator('.pbr').count() === 1, 'bölümlerde arama'); await o.e('closeOv()');
    const n = await o.e("return items('video').length"); await o.e('return bgHepsi("video",bgSatir("https://podcasts.apple.com/tr/podcast/baska/id77"))'); iste(await o.e("return items('video').length") === n, 'aynı podcast iki kez');
    await o.e('return geriAl()'); iste(!await o.e("return S.items.has(a[0])", i.id), 'geri al');
  },
  async 'bağlantı: tarayıcıya kapalı Apple cevabı kapalı çerçeveden okunur, tek bölüm bağlantısı tek kayıt olur'(o) {
    // arka plandaki podcast tazelemesi de kendi çerçevesini açabilir: yalnız bu kaydın çerçevesine bakılır
    await kur(o, { betik: 1 }); const i = await ekle(o, 'https://podcasts.apple.com/us/podcast/x/id77?i=901'); iste(i.t === 'Vadi 2' && i.f.kanal === "Mantıku't-Tayr Dersleri" && i.f.sure === 10 && i.pb.tek && !await o.e('return !!document.querySelector("iframe[srcdoc*=\\"id=77&\\"]")'), JSON.stringify(i));
  },
  async 'bağlantı: Spotify, Vimeo, archive.org ve tanınmayan site'(o) {
    await kur(o); let i = await ekle(o, 'https://open.spotify.com/show/abc'); iste(i.t === "Mantıku't-Tayr Dersleri" && i.kap === kap('spotify') && i.pb?.ap === '77' && await o.e('return (await podAl(a[0])).length', i.id) === 3, 'Spotify: ' + JSON.stringify(i));
    i = await ekle(o, 'https://vimeo.com/123'); iste(i.t === 'Bir konferans' && i.f.sure === 60 && i.links[0].l === 'İzle' && !i.pb, 'Vimeo: ' + JSON.stringify(i));
    i = await ekle(o, 'https://archive.org/details/eski'); const B = await o.e('return podAl(a[0])', i.id); iste(i.f.kanal === 'Radyo' && B.length === 2 && B[0].a === 'https://archive.org/download/eski/a.mp3' && B[0].t === 'Birinci' && B[1].s === 120, 'archive: ' + JSON.stringify(B));
    i = await ekle(o, 'www.radiofrance.fr/franceculture/dogu'); iste(i.t === 'Doğu dersleri' && i.kap === kap('jina') && i.links[0].l === 'Dinle', 'öteki: ' + JSON.stringify(i));
    i = await o.e("return bgOku('https://music.amazon.com/podcasts/1/x')"); iste(i.t === "Mantıku't-Tayr Dersleri" && i.B?.length === 3, 'Amazon: ' + JSON.stringify(i));
    i = await ekle(o, 'https://hatali.test/kayip-kitap'); iste(i.t === 'Kayip kitap', 'hata sayfasının başlığı ad oldu: ' + i.t);
    i = await ekle(o, 'https://bilinmez.test/yazma-eserler'); iste(i.t === 'Yazma eserler', 'okunamayan sitenin adı adresten: ' + i.t);
    iste(!await o.e("return [...items('video'),...items('muzik')].some(i=>i.id.startsWith('pod-')&&sfNotAl(i))"), "tanıtım yazısı Havuz'a girer");
  },
  async 'bağlantı: RSS bölümleri, yeni bölüm kendiliğinden gelir, dinlenen işareti durur'(o) {
    const D = await kur(o); const { p } = o, i = await ekle(o, 'https://besle.test/feed.xml'); iste(i.t === 'Kurum & Dersler' && i.note === 'Tanıtım' && i.pb.rss, JSON.stringify(i)); let B = await o.e('return podAl(a[0])', i.id); iste(B.length === 2 && B[0].a === 'https://ses.test/r2.mp3' && B[0].s === 3723 && B[0].d === '2026-06-02', JSON.stringify(B));
    await o.e('openItem(a[0])', i.id); await p.check('[data-pbd="r1"]'); await o.e('closeOv()'); D.rss = 4; await o.e("await o_();async function o_(){podBk=0;await sessizMeta('podsor',{t:{}});await podTaze()}"); iste(await o.e('return S.items.get(a[0]).pbY', i.id) === 2, 'yeni bölüm sayısı'); await p.waitForSelector('#main :text("2 yeni bölüm")');
    await o.yaz(); await o.kapat(); await o.ac(); B = await o.e('return podAl(a[0])', i.id); iste(B.map(b => b.i).join() === 'r4,r3,r2,r1', 'saklanan bölümler: ' + B.map(b => b.i)); await o.e('openItem(a[0])', i.id); await p.waitForSelector('.pbr.dn [data-pbd="r1"]:checked'); await o.bekle(() => o.e('return !S.items.get(a[0]).pbY', i.id), 'yeni işareti kalkmadı'); iste(!await p.evaluate(() => window.__K), 'besleme yazısı çalıştı');
    D.kapali = 1; const k = await ekle(o, 'https://besle.test/baska/rss'); iste(k.t === 'Kapalı besleme' && await o.e('return (await podAl(a[0]))[0].s', k.id) === 60, 'kapalı besleme');
  },
  async 'bağlantı: bölüm altta çalar, kalınan yer hatırlanır'(o) {
    await kur(o); const { p } = o; await p.evaluate(() => { HTMLMediaElement.prototype.play = async function () { } }); const i = await ekle(o, 'https://besle.test/feed.xml'); await o.e('openItem(a[0])', i.id); await p.click('.pbr .lnk >> nth=0'); await p.waitForSelector('#pcal audio'); await o.e('closeOv();go("home")'); iste(await p.locator('#pcal').isVisible(), 'sayfa değişince çalar kapandı');
    await o.e("Object.defineProperty(PC.a,'currentTime',{value:754,configurable:true});await pcKapa()"); iste(await o.e('return podM(a[0]).y.r2', i.id) === 754, 'kalınan yer'); await o.e('go("video")'); await o.otur(); await o.e('openItem(a[0])', i.id); await p.waitForSelector('.pbr:has-text("12. dakikada kaldı")');
  },
};
