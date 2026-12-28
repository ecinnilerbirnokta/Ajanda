/* Okurken alınan iktibas, not, yorum ve soru: Havuz'da, kitabı ve yeriyle, konu etiketiyle toplanır */
const { dosyalar, iste, V } = require('./ortak');
const F = { yazar: 'Ahmet Deneme', yil: 1950, yer: 'Tarih/deneme.pdf' };
const veri = (ek = {}, meta = { sefine: { v: 1 } }) => dosyalar({
  cats: { tar: { s: 'kutuphane', name: 'Tarih', parent: null, o: 1, _u: 1 } },
  items: { kit: { s: 'kutuphane', t: 'Deneme Kitabı', cat: 'tar', f: F, c: 1.7e12, u: 1.7e12, _u: 1.7e12 }, ...(ek.items || {}) },
}, { [V + 'meta.json']: JSON.stringify(meta), ...(ek.dosya || {}) });
const havuz = o => o.e(`return items('iktibas').map(x=>({id:x.id,tr:sfTr(x),t:x.t,sayfa:x.f?.sayfa||'',loc:x.loc||'',kn:x.kn||[],ust:S.items.get(x.ust)?.t||'',yz:x.yz?.m||'',ky:x.ky,kunye:sfKunye(x)}))`);
const konu = (x, k) => x.kn.some(t => t.toLocaleLowerCase('tr') === k);
const bul = (o, t) => o.bekle(async () => (await havuz(o)).find(x => x.t === t), "Havuz'a düşmedi: " + t);
/* okuyucudaki yazıyı fareyle seçilmiş gibi yapar */
const sec = (o, kap, metin, olay) => o.p.evaluate(([kap, metin, olay]) => {
  const w = document.createTreeWalker(document.querySelector(kap), NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const k = n.data.indexOf(metin); if (k < 0) continue; const r = document.createRange(); r.setStart(n, k); r.setEnd(n, k + metin.length); const s = getSelection(); s.removeAllRanges(); s.addRange(r); n.parentElement.dispatchEvent(new MouseEvent(olay, { bubbles: true })); return } throw new Error('metin yok: ' + metin);
}, [kap, metin, olay]);
const yaz = async (o, kap, t, konu) => { const e = o.p.locator(kap + ' .ze [contenteditable=true], ' + kap + ' textarea:visible').first(); await e.click(); await o.p.keyboard.type(t); if (konu) await o.p.fill(kap + ' .sfkn input', konu); await o.p.click(kap + ' [data-pp=ok]') };
const pdf = async o => { const s = await o.ctx.newPage(); await s.setContent('<p style="font:20px serif">Lonca sistemi eskidir.</p><p style="font:20px serif">Bu ikinci satirdir.</p><p style="page-break-before:always;font:20px serif">Sayfa iki burada.</p>'); const b = await s.pdf(); await s.close(); return b.toString('base64') };
module.exports = {
  async 'okuma: eski alıntılar kendiliğinden Havuz\'a gelir'(o) {
    const an = (id, L) => ({ [V + 'ann/' + id + '.json']: JSON.stringify({ p: L, u: 1 }) });
    await o.koy(veri({
      items: { 'film-q155018': { s: 'film', t: 'Gülün Adı', note: 'Hazır tanıtım yazısı', f: {}, c: 1, u: 1, _u: 1 }, 'mz-omar': { s: 'muzik', t: 'OMAR', note: 'Hazır not', f: {}, c: 1, u: 1, _u: 1 }, filmim: { s: 'film', t: 'Benim filmim', note: 'Kendi notum', f: {}, c: 1, u: 1, _u: 1 }, def: { s: 'iktibas', t: 'Defterdeki iktibas', f: { kitap: 'kit', sayfa: '7' }, c: 1, u: 1, _u: 1 } },
      dosya: { ...an('kit', { 3: [{ id: 'a1', k: 'q', t: 'Eski alıntı', d: 5 }, { id: 'a2', k: 'hl', t: 'Eski yorum', q: 'Altındaki metin', d: 6 }, { id: 'a3', k: 'hl', r: [0, 0, 1, .1], d: 7 }] }), ...an('silinmis', { 1: [{ id: 'b1', k: 'nt', t: 'Silinmiş kitabın notu', d: 5 }] }) },
    }, { kapak: { gz: ['yazi', 'iktibas'] } }));
    await o.ac(); await o.bekle(() => o.e('return sfHazir()'), 'taşıma kendiliğinden yapılmadı', 25000); const H = await havuz(o), T = H.map(x => x.t).sort();
    iste(T.join('|') === ['Altındaki metin', 'Defterdeki iktibas', 'Eski alıntı', 'Eski yorum', 'Kendi notum'].sort().join('|'), 'Havuz: ' + T);
    const y = H.find(x => x.t === 'Eski yorum'); iste(y.tr === 'yorum' && y.ust === 'Altındaki metin' && y.sayfa === '3' && konu(y,'tarih') && y.kunye.includes('Ahmet Deneme'), 'yorum: ' + JSON.stringify(y));
    iste((await o.e('return kpGz()')).join() === 'yazi', "Havuz Kapak'a dönmedi"); iste((await o.liste('_Kutuphane/yedek')).some(x => x.startsWith('sefine-oncesi-')), 'yedek yok');
    await o.yaz(); iste((await o.json(V + 'ann/kit.json')).p[3].length === 3 && (await o.json(V + 'ann/silinmis.json')).p[1].length === 1, 'kitabın işaretleri değişti'); await o.kapat(); await o.ac(); iste((await havuz(o)).length === 5, 'yeniden açınca sayı değişti');
  },
  async 'okuma: PDF\'te dört düğme, konu, yan panel, silme'(o) {
    await o.koy(veri()); await o.ac(); const b = await pdf(o), s = o.p, ac = () => o.e(`const u=Uint8Array.from(atob(a[0]),c=>c.charCodeAt(0));openReader(S.items.get('kit'),{pdf:new File([u],'d.pdf',{type:'application/pdf'})})`, b);
    await ac(); await s.waitForSelector('.pg[data-p="1"] .textLayer span'); const S = t => sec(o, '.pg[data-p="1"] .textLayer', t, 'mouseup');
    await S('Lonca sistemi'); await s.waitForSelector('.rqb'); const D = await s.locator('.rqb button').allTextContents(); iste(D.slice(0, 4).join() === 'İktibas,Not,Yorum,Soru', 'düğmeler: ' + D); if (process.env.EKRAN) await s.screenshot({ path: process.env.EKRAN + '/menu.png' });
    await s.click('[data-q=q]'); await s.waitForSelector('.rocr .sfkn'); await s.fill('.rocr .sfkn input', 'iktisat tarihi'); await s.press('.rocr .sfkn input', 'Enter'); if (process.env.EKRAN) await s.screenshot({ path: process.env.EKRAN + '/iktibas.png' });
    const i = await o.bekle(async () => (await havuz(o)).find(x => x.t === 'Lonca sistemi' && x.kn.includes('iktisat tarihi')), 'iktibas yahut konusu düşmedi'); iste(i.tr === 'iktibas' && i.sayfa === '1' && konu(i,'tarih') && i.kunye.includes('Ahmet Deneme') && i.kunye.includes('s. 1'), JSON.stringify(i));
    await s.click('[data-rd=qpx]'); await S('Lonca sistemi'); await s.click('[data-q=q]'); await s.waitForTimeout(900); iste((await havuz(o)).length === 1, 'aynı iktibas iki kez girdi'); await s.click('[data-rd=qpx]');
    for (const [k, tr, t] of [['nt', 'not', 'Bir bilgi'], ['yr', 'yorum', 'Kendi görüşüm'], ['so', 'soru', 'Bu ne zaman?']]) { await S('Lonca sistemi'); await s.click(`[data-q=${k}]`); await s.waitForSelector('.rpop.sfkl'); if (k === 'yr' && process.env.EKRAN) await s.screenshot({ path: process.env.EKRAN + '/yorum.png' }); await yaz(o, '.rpop', t, k === 'so' ? 'lonca' : ''); const x = await bul(o, t); iste(x.tr === tr && x.ust === 'Lonca sistemi' && x.sayfa === '1' && (k !== 'so' || x.kn.includes('lonca')), JSON.stringify(x)) }
    await s.click('[data-rd=list]'); await s.click('.rside [data-kt=soru]'); await yaz(o, '.rside', 'Panelden soru', 'usul'); const p = await bul(o, 'Panelden soru'); iste(p.tr === 'soru' && p.sayfa === '1' && p.kn.includes('usul'), JSON.stringify(p));
    await s.fill('.rside .sdN', ''); await yaz(o, '.rside', 'Bütün kitaba dair'); const g = await bul(o, 'Bütün kitaba dair'); iste(g.tr === 'soru' && !g.sayfa && g.ky === 'kit', JSON.stringify(g)); const L = await s.locator('.rside .rli').allTextContents(); iste(L.length === 6 && L.some(x => x.includes('Kendi görüşüm') && x.includes('Yorum')), 'yan liste: ' + L); if (process.env.EKRAN) await s.screenshot({ path: process.env.EKRAN + '/panel.png' });
    // yapay zeka cevabı not olur
    await o.e(`qpOpen({n:1,t:'Bu ikinci',aid:null,r:null});RD.qp.res.push({k:'tr',ad:'Deneme YZ',t:'Çeviri metni'});qpShow()`); await s.click('[data-rd=qprh]'); const z = await bul(o, 'Çeviri metni'); iste(z.tr === 'not' && z.yz === 'Deneme YZ' && z.ust === 'Bu ikinci', JSON.stringify(z));
    // Havuz'da tür ve metin değişince kitapta da değişir, silinince kalkar
    await o.e('closeReader();closeOv();go("iktibas")'); await s.waitForSelector('#main .sfr'); iste((await s.locator('[data-fv=ky] option').allTextContents()).some(x => x.startsWith('Deneme Kitabı')), 'kaynak süzgeci yok'); if (process.env.EKRAN) await s.screenshot({ path: process.env.EKRAN + '/havuz.png' });
    await o.e(`sfForm(S.items.get(a[0]))`, (await bul(o, 'Bir bilgi')).id); await s.locator('#sfF input[value=yorum]').check({ force: true }); await s.click('#sfF [type=submit]'); await o.bekle(() => o.e(`const p=(await db.collection('ann').doc('kit').get()).data().p;return p[1].find(a=>a.t==='Bir bilgi').tr==='yorum'`), 'tür kitapta değişmedi');
    await o.e(`await sfSil(S.items.get(a[0]))`, (await bul(o, 'Panelden soru')).id); const n = (await havuz(o)).length; await o.yaz(); await o.kapat(); await o.ac(); iste((await havuz(o)).length === n, 'yeniden açınca sayı değişti'); await ac(); await s.waitForSelector('.pg[data-p="1"] .textLayer span'); await s.click('[data-rd=list]'); const M = await s.locator('.rside .rli').allTextContents(); iste(!M.some(x => x.includes('Panelden soru')) && M.some(x => x.includes('Bu ne zaman?')), 'kitaptaki liste: ' + M);
  },
  async 'okuma: metin dosyasında dört düğme'(o) {
    await o.koy(veri()); await o.ac(); const s = o.p; await o.e(`docOpen(S.items.get('kit'),new File(['Birinci paragraf burada.\\n\\nİkinci paragraf da burada.'],'d.txt'))`); await s.waitForSelector('.drx p:nth-child(2)'); const S = t => sec(o, '.drx', t, 'mouseup');
    await S('İkinci paragraf'); await s.click('[data-dq=q]'); await s.fill('#drd .rpop .sfkn input', 'usul'); await s.click('#drd .rpop [data-pp=no]'); const i = await o.bekle(async () => (await havuz(o)).find(x => x.t === 'İkinci paragraf' && x.kn.includes('usul')), 'iktibas yahut konu düşmedi'); iste(i.loc === 'Paragraf 2' && !i.sayfa, JSON.stringify(i));
    await S('Birinci paragraf'); await s.click('[data-dq=so]'); await yaz(o, '#drd .rpop', 'Neden birinci?'); const q = await bul(o, 'Neden birinci?'); iste(q.tr === 'soru' && q.ust === 'Birinci paragraf', JSON.stringify(q));
    await s.click('[data-dr=list]'); await yaz(o, '.drs', 'Serbest not'); const n = await bul(o, 'Serbest not'); iste(n.tr === 'not' && n.loc.startsWith('Paragraf'), JSON.stringify(n));
  },
  async 'okuma: EPUB\'da dört düğme'(o) {
    await o.koy(veri()); await o.ac(); const s = o.p;
    await o.e(`await drLib('epub');const z=new JSZip();z.file('mimetype','application/epub+zip');z.file('META-INF/container.xml','<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="o.opf" media-type="application/oebps-package+xml"/></rootfiles></container>');z.file('o.opf','<?xml version="1.0"?><package xmlns="http://www.idpf.org/2007/opf" version="2.0" unique-identifier="i"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>D</dc:title><dc:identifier id="i">d1</dc:identifier><dc:language>tr</dc:language></metadata><manifest><item id="b" href="b.xhtml" media-type="application/xhtml+xml"/><item id="n" href="t.ncx" media-type="application/x-dtbncx+xml"/></manifest><spine toc="n"><itemref idref="b"/></spine></package>');z.file('t.ncx','<?xml version="1.0"?><ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1"><navMap><navPoint id="a" playOrder="1"><navLabel><text>Birinci bölüm</text></navLabel><content src="b.xhtml"/></navPoint></navMap></ncx>');z.file('b.xhtml','<?xml version="1.0"?><html xmlns="http://www.w3.org/1999/xhtml"><head><title>B</title></head><body><p>Mevlevi ayini burada anlatılır.</p></body></html>');docOpen(S.items.get('kit'),new File([await z.generateAsync({type:'blob'})],'d.epub'))`);
    const c = await o.bekle(async () => { for (const f of s.frames()) if (f !== s.mainFrame() && await f.locator('p').count().catch(() => 0)) return f }, 'EPUB açılmadı');
    const S = () => c.evaluate(() => { const n = document.querySelector('p').firstChild, r = document.createRange(); r.setStart(n, 0); r.setEnd(n, 13); const g = getSelection(); g.removeAllRanges(); g.addRange(r); n.parentElement.dispatchEvent(new MouseEvent('mouseup', { bubbles: true })) });
    await S(); await s.waitForSelector('[data-dq=q]'); const D = await s.locator('.rqb button').allTextContents(); iste(D.slice(0, 4).join() === 'İktibas,Not,Yorum,Soru', 'düğmeler: ' + D);
    await s.click('[data-dq=q]'); const i = await bul(o, 'Mevlevi ayini'); iste(i.tr === 'iktibas' && i.kunye.includes('Ahmet Deneme') && konu(i, 'tarih'), JSON.stringify(i)); await s.click('#drd .rpop [data-pp=no]');
    await S(); await s.click('[data-dq=yr]'); await yaz(o, '#drd .rpop', 'EPUB yorumu'); const y = await bul(o, 'EPUB yorumu'); iste(y.tr === 'yorum' && y.ust === 'Mevlevi ayini', JSON.stringify(y));
  },
};
