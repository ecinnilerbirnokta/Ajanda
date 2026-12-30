/* Akıllı başlıklandırma, klasörler arası iki yönlü ilgi bağları ve görsel ilgi haritası */
const { dosyalar, iste, V } = require('./ortak');
const veri = () => {
  const cats = {}, items = {}, k = (id, name, parent = null) => { cats[id] = { s: 'kutuphane', name, parent, o: 1, _u: 1 } }, b = (id, cat, t, f = {}) => { items[id] = { s: 'kutuphane', cat, t, f, c: 1, u: 1, _u: 1 } };
  k('pl', 'Platon'); k('ar', 'Aristoteles'); k('fs', 'Fars Şiiri'); k('fr', 'Fars Öykü ve Romanı'); k('fa', 'Fars Aruzu'); k('tb', 'Türk Belagati'); k('os', 'Osmanlı Tarihi');
  b('k1', 'pl', 'Devlet', { yazar: 'Platon', yer: 'Platon/devlet.pdf' });
  b('k2', 'ar', 'Metafizik', { yazar: 'Aristoteles', yer: 'Aristoteles/meta.pdf' });
  b('k3', 'fs', 'Hafız Divanı', { yazar: 'Hafız-ı Şirazi', yer: 'Fars Şiiri/hafiz.pdf' });
  b('k4', 'fr', 'Kör Baykuş', { yazar: 'Sâdık Hidayet', yer: 'Fars Öykü ve Romanı/kor.pdf' });
  b('k5', 'fa', 'Farsça Aruz', { yazar: 'Hafız-ı Şirazi', yer: 'Fars Aruzu/aruz.pdf' });
  b('k6', 'tb', 'Belagat-ı Osmaniye', { yer: 'Türk Belagati/belagat.pdf' });
  b('k7', 'os', 'Osmanlı İmparatorluğu', { yer: 'Osmanlı Tarihi/osmanli.pdf' });
  return dosyalar({ items, cats }, { [V + 'meta.json']: JSON.stringify({ klyol: { v: 1, y: {}, e: {} } }), 'Platon/devlet.pdf': 'x' });
};
module.exports = {
  async 'ilgiagi: akıllı başlıklandırma klasörleri gruplar, disk dosyasına dokunmaz, Ctrl+Z geri alır'(o) {
    await o.koy(veri()); await o.ac(); await o.otur(); const { p } = o;
    await o.e("dskOK=true;go('kutuphane',{cat:null})"); await o.otur();
    await p.click('#main [data-klbas="1"]'); await p.waitForSelector('#klBasP');
    const gruplar = await p.locator('#klBasP .klbgh b').allTextContents();
    iste(gruplar.includes('Felsefe') && gruplar.includes('Fars Dili ve Edebiyatı') && gruplar.includes('Aruz ve Belagat'), 'başlık önerileri eksik: ' + gruplar.join(', '));
    await p.click('#klBasUyg'); await p.waitForSelector('#klBasP', { state: 'detached' });
    const durum = await o.e("const A=id=>S.cats.get(S.cats.get(id)?.parent)?.name||'';return {pl:A('pl'),ar:A('ar'),fs:A('fs'),fr:A('fr'),fa:A('fa'),tb:A('tb'),yer:S.items.get('k1').f.yer}");
    iste(durum.pl === 'Felsefe' && durum.ar === 'Felsefe', 'Felsefe başlığına girmedi: ' + JSON.stringify(durum));
    iste(durum.fs === 'Fars Dili ve Edebiyatı' && durum.fr === 'Fars Dili ve Edebiyatı', 'Fars başlığına girmedi: ' + JSON.stringify(durum));
    iste(durum.fa === 'Aruz ve Belagat' && durum.tb === 'Aruz ve Belagat', 'Aruz/Belagat başlığına girmedi: ' + JSON.stringify(durum));
    iste(durum.yer === 'Platon/devlet.pdf' && (await o.liste('Platon')).includes('devlet.pdf'), 'diskteki dosya bozuldu');
    // geri alma bütün taşınanları döndürür ve yeni açılan boş başlıkları kaldırır
    await o.e('await GERI.pop().fn()'); await o.otur();
    const geri = await o.e("return {pl:S.cats.get('pl').parent,fs:S.cats.get('fs').parent,fel:cats('kutuphane').some(c=>c.name==='Felsefe')}");
    iste(!geri.pl && !geri.fs && !geri.fel, 'geri alma eksik: ' + JSON.stringify(geri));
  },
  async 'ilgiagi: kategorileri düzenle arama ve toplu taşıma'(o) {
    await o.koy(veri()); await o.ac(); await o.otur(); const { p } = o;
    await o.e("go('kutuphane',{cat:null})"); await o.otur();
    await o.e("ktDuzDlg('kutuphane')"); await p.waitForSelector('#ktD');
    await p.fill('#ktAra', 'fars');
    const gor = await p.locator('#ktD .ktr').count();
    iste(gor === 3, 'arama süzmedi: ' + gor);
    await p.click('#ktD [data-ktsec="fs"]'); await p.click('#ktD [data-ktsec="fr"]');
    await p.selectOption('#ktTopHedef', 'fa'); await p.click('#ktTopTasi'); await o.otur();
    iste(await o.e("return S.cats.get('fs').parent==='fa'&&S.cats.get('fr').parent==='fa'"), 'toplu taşıma olmadı');
  },
  async 'ilgiagi: klasörler arası iki yönlü ilgi bağı, akıllı öneri ve görsel harita'(o) {
    await o.koy(veri()); await o.ac(); await o.otur(); const { p } = o;
    await o.e("go('kutuphane',{cat:'fs'})"); await o.otur();
    await p.click('#main [data-klbgd="fs"]'); await p.waitForSelector('#klIlgiP');
    // ortak yazar (Hafız-ı Şirazi) / ortak konu önerisi görünür
    iste(await p.locator('#klIlgiP [data-klie]').count() >= 1, 'akıllı öneri çıkmadı');
    await p.check('#klIlgiP [data-klik="fa"]'); await p.click('#klItm'); await p.waitForSelector('#main .klbg');
    iste(await p.locator('#main .klbg [data-klbgit="fa"]').count() === 1, 'şeritte bağlı klasör yok');
    // ters yönde de (fa içinde fs) görünür
    await p.click('#main .klbg [data-klbgit="fa"]'); await o.otur();
    iste(await o.e("return V.cat==='fa'") && await p.locator('#main .klbg [data-klbgit="fs"]').count() === 1, 'iki yönlü bağ görünmedi');
    // görsel harita açılır ve haritadan yeni bağ kurulabilir
    await p.click('#main [data-klhrt]'); await p.waitForSelector('#klhrt svg [data-d="fa"]');
    iste(await p.locator('#klhrt svg line.klhe-ilgi').count() === 1, 'haritada ilgi çizgisi yok');
    await p.click('#klhrt [data-klh="bag"]');
    await p.locator('#klhrt svg [data-d="pl"]').click();
    await o.bekle(() => o.e("return klIlgiBul('fa').some(c=>c.id==='pl')"), 'haritadan bağ kurulmadı');
    await o.yaz(); await o.kapat(); await o.ac(); await o.otur();
    iste(await o.e("return klIlgiBul('fa').map(c=>c.id).sort().join()==='fs,pl'"), 'yeniden açılınca bağlar kalmadı');
  },
  async 'ilgiagi: bölüm başlıklarındaki eski çerçeve bir kez temizlenir'(o) {
    await o.koy(dosyalar({ items: {}, cats: {} }, { [V + 'meta.json']: JSON.stringify({ gorunum: { par: { 'bs:dil': { kb: '#333333', kw: 2, yr: '#222222' }, 'bs:kutuphane': { kw: 1 } } } }) }));
    await o.ac(); await o.otur();
    await o.e("go('dil')"); await o.otur();
    const b = await o.e("const h=document.querySelector('#main h2[data-kimh=\"go:dil\"]');return {bw:getComputedStyle(h).borderTopWidth,par:gorM().par?.['bs:dil'],ok:gorM().bsCerTemiz}");
    iste(b.ok === 1 && b.bw === '0px' && b.par?.yr === '#222222' && !b.par?.kb && b.par?.kw == null, 'başlık çerçevesi kalkmadı: ' + JSON.stringify(b));
  },
};
