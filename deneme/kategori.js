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
  async 'kategori: alt klasörler ana klasör, filozoflar ayrı'(o) {
    const cats = {}, items = {}, kl = (id, name, parent) => { cats[id] = { s: 'kutuphane', name, parent, o: 1, _u: 1 } }, ki = (id, cat, yer, ek) => { items[id] = { s: 'kutuphane', t: id, cat, f: { yer, ...(ek?.f || {}) }, note: 'not ' + id, fav: true, c: 1, u: 1, _u: 1, ...(ek?.o || {}) } };
    kl('fe', 'Felsefe', null); kl('an', 'Antik Yunan ve Latin', 'fe'); kl('di', 'Dil Felsefesi', 'fe'); kl('fa', 'Fars Dili ve Edebiyatı', null); kl('fs', 'Şiir', 'fa'); kl('ro', 'Öykü-Roman', 'fa'); kl('sh', 'Sâdık Hidayet', 'ro'); kl('ar', 'Arap Dili ve Edebiyatı', null); kl('as', 'Şiir', 'ar'); kl('x', 'Genel', 'ar'); kl('y', 'Genel', 'fe');
    ki('Kratylos', 'an', 'Felsefe/Antik Yunan ve Latin/Kratylos.pdf', { f: { yazar: 'Platon' } }); ki('Tractatus', 'di', 'Felsefe/Dil Felsefesi/Tractatus.pdf', { f: { yazar: 'Ludwig Wittgenstein' }, o: { ck: ['an'] } }); ki('Dilin Kökeni', 'di', 'Felsefe/Dil Felsefesi/Dilin Kökeni.pdf'); ki('divan', 'fs', 'Fars Dili ve Edebiyatı/Şiir/divan.pdf'); ki('kör', 'sh', 'Fars Dili ve Edebiyatı/Öykü-Roman/Sâdık Hidayet/kör.pdf');
    await o.koy(dosyalar({ items, cats })); await o.ac(); await o.bekle(() => o.e("return meta('klyol').v===1"), 'düzleşmedi');
    const hal = () => o.e("const A=id=>S.cats.get(id)?.name,k={};for(const i of items('kutuphane'))k[i.t]=[i.cat,...(i.ck||[])].map(A).join('+');return {k,n:items('kutuphane').length,kok:kids('kutuphane',null).map(c=>c.name),alt:cats('kutuphane').filter(c=>c.parent).length,ek:items('kutuphane').every(i=>i.fav&&i.note==='not '+i.t)}");
    const bak = h => { iste(h.n === 5 && h.ek && !h.alt, 'kayıt yahut klasör bozuldu: ' + JSON.stringify(h)); for (const n of ['Platon', 'Aristoteles', 'Hegel', 'Wittgenstein', 'Fars Şiiri', 'Arap Şiiri', 'Fars Öykü ve Romanı', 'Sâdık Hidayet', 'Genel', 'Genel (Felsefe)']) iste(h.kok.includes(n) || /^Genel/.test(n) && h.kok.some(k => k === 'Genel (Arap Dili ve Edebiyatı)'), 'klasör yok: ' + n + ' ' + h.kok); iste(new Set(h.kok).size === h.kok.length, 'aynı adlı iki klasör'); iste(h.k.Kratylos === 'Platon' && h.k.Tractatus === 'Wittgenstein+Antik Yunan ve Latin Düşüncesi' && h.k['Dilin Kökeni'] === 'Dil Felsefesi', 'filozoflar: ' + JSON.stringify(h.k)) };
    bak(await hal()); await o.yaz(); await o.kapat(); await o.ac(); bak(await hal());
    // eski disk klasörüne konan yeni kitap yeni klasörüne girer; klasör iç içe konduktan sonra da
    const es = ek => o.e(`const f=y=>({name:y.split('/').pop(),webkitRelativePath:'kok/'+y,size:9});await syncRecs(items('kutuphane').map(i=>f(i.f.yer)).concat(a[0].map(f)),new Set(),true)`, ek), n0 = (await hal()).kok.length;
    await es(['Fars Dili ve Edebiyatı/Şiir/yeni1.pdf', 'Fars Dili ve Edebiyatı/Şiir/Rubai/yeni2.pdf']);
    let h = await o.bekle(async () => { const h = await hal(); return h.k.yeni1 && h.k.yeni2 && h }, 'yeni kitap girmedi'); iste(h.k.yeni1 === 'Fars Şiiri' && h.k.yeni2 === 'Rubai' && h.kok.length === n0, 'eski klasör yeniden açıldı: ' + JSON.stringify(h));
    await o.e("await klTasi('fs','fa');await klTasi('sh','ro')"); await es(['Fars Dili ve Edebiyatı/Şiir/yeni3.pdf', 'Fars Dili ve Edebiyatı/Öykü-Roman/Sâdık Hidayet/yeni4.pdf']);
    h = await o.bekle(async () => { const h = await hal(); return h.k.yeni3 && h.k.yeni4 && h }, 'yeni kitap girmedi'); iste(h.k.yeni3 === 'Fars Şiiri' && h.k.yeni4 === 'Sâdık Hidayet', 'iç içe konduktan sonra yanlış yerde');
    await o.yaz(); await o.kapat(); await o.ac(); iste((await hal()).alt === 3, 'kullanıcının iç içe koyduğu yeniden düzleşti');
  },
  async 'kategori: klasörü sürükleyip başka klasörün içine koyma'(o) {
    const cats = {}, items = {}; for (const [i, n] of ['Aruz', 'Belagat', 'Çeviri', 'Dergi', 'Edebiyat'].entries()) { cats['k' + i] = { s: 'kutuphane', name: n, parent: null, o: i, _u: 1 }; items['b' + i] = { s: 'kutuphane', t: 'Kitap ' + i, cat: 'k' + i, f: {}, c: 1, u: 1, _u: 1 } }
    await o.koy(dosyalar({ items, cats })); await o.ac(); const { p } = o; await o.e("V.sec='kutuphane';V.cat=null;render()"); await o.otur();
    const kutu = id => p.locator(`#main .kyt[data-akl="${id}"] .kyr`).boundingBox(), ust = id => o.e("return S.cats.get(a[0]).parent||null", id);
    const sur = async (id, h, oran = .5) => { const a = await kutu(id), b = typeof h === 'string' ? await kutu(h) : h; await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await p.mouse.down(); await p.mouse.move(b.x + b.width * oran, b.y + b.height / 2, { steps: 12 }); return b };
    await sur('k0', 'k3'); iste(await p.locator('.kyt.klic[data-akl="k3"]').count() === 1, 'bırakılacak klasör belli olmadı'); await p.mouse.up(); await o.bekle(async () => await ust('k0') === 'k3', 'klasör içine girmedi');
    iste(await o.e("return items('kutuphane').length===5&&S.items.get('b0').cat==='k0'"), 'kitap bozuldu');
    await p.waitForSelector('.toast:has-text("taşındı")'); await o.otur(); await p.keyboard.press('Control+z'); await o.bekle(async () => await ust('k0') === null, 'geri alınmadı');
    // kenarına bırakınca yanına dizilir, içine girmez
    await o.otur(); await sur('k0', 'k3', 1.05); await p.waitForTimeout(400); await p.mouse.up(); await p.waitForTimeout(400); iste(await ust('k0') === null, 'kenara bırakılan içine girdi');
    iste(await o.e("return aklKeys().indexOf('k0')>aklKeys().indexOf('k2')"), 'sıra değişmedi: ' + await o.e("return JSON.stringify([aklKeys(),aklD(),[...document.querySelectorAll('#main .kyt')].map(x=>[x.offsetLeft,x.offsetWidth])])"));
    // birkaçı birden
    await o.e("V.asec=new Set(['k1','k2']);aklBoya()"); await sur('k1', 'k4'); await p.mouse.up(); await o.bekle(async () => await ust('k1') === 'k4' && await ust('k2') === 'k4', 'seçililer birlikte girmedi');
    // içeriden başlığa bırakınca yeniden ana klasör
    await o.e("V.cat='k4';render()"); await o.otur(); const b = await p.locator('#main h2 [data-drop=""]').boundingBox(); await sur('k1', b); await p.mouse.up(); await o.bekle(async () => await ust('k1') === null && await ust('k2') === 'k4', 'üste çıkmadı');
  },
  async 'kategori: iç içe koyma diskteki klasöre dokunmaz, uzaktaki klasöre sayfa kayar'(o) {
    const cats = {}, items = {}; for (let i = 0; i < 90; i++) cats['k' + i] = { s: 'kutuphane', name: 'Konu ' + String(i).padStart(2, '0'), parent: null, o: i, _u: 1 }; items.b0 = { s: 'kutuphane', t: 'Kitap', cat: 'k0', f: { yer: 'Konu 00/a.pdf' }, c: 1, u: 1, _u: 1 };
    await o.koy(dosyalar({ items, cats }, { 'Konu 00/a.pdf': 'x' })); await o.ac(); const { p } = o; await o.e("dskOK=true;V.sec='kutuphane';V.cat=null;render()"); await o.otur();
    const kutu = id => p.locator(`#main .kyt[data-akl="${id}"] .kyr`).boundingBox(), a = await kutu('k0'); await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await p.mouse.down(); await p.mouse.move(a.x + a.width / 2, 835, { steps: 8 });
    // fare ekranın altında durur, sayfa kayar
    let h; await o.bekle(async () => { h = await kutu('k85'); return h.y > 100 && h.y + h.height < 800 }, 'sayfa kaymadı', 15000); await p.mouse.move(h.x + h.width / 2, h.y + h.height / 2, { steps: 3 }); h = await kutu('k85'); await p.mouse.move(h.x + h.width / 2, h.y + h.height / 2, { steps: 3 }); await p.mouse.up();
    await o.bekle(() => o.e("return S.cats.get('k0').parent==='k85'"), 'içine girmedi'); await p.waitForTimeout(300);
    iste((await o.liste('Konu 00')).join() === 'a.pdf' && !(await o.liste('Konu 85')).length, 'diskteki klasör taşındı'); iste(await o.e("return S.items.get('b0').f.yer==='Konu 00/a.pdf'&&meta('klyol').y['Konu 00']==='k0'"), 'dosya yolu bozuldu');
  },
  async 'kategori: ad değişince diskteki klasöre dokunulmaz, eski klasöre konan kitap yerini bulur'(o) {
    const cats = { a: { s: 'kutuphane', name: 'Aruz', parent: null, o: 1, _u: 1 }, b: { s: 'kutuphane', name: 'Belagat', parent: null, o: 2, _u: 1 } }, items = { k1: { s: 'kutuphane', t: 'Kitap', cat: 'a', f: { yer: 'Aruz/k1.pdf' }, c: 1, u: 1, _u: 1 } };
    await o.koy(dosyalar({ items, cats }, { 'Aruz/k1.pdf': 'x', 'Aruz/Fars/k2.pdf': 'x' })); await o.ac(); await o.otur(); const { p } = o, es = ek => o.e("const f=y=>({name:y.split('/').pop(),webkitRelativePath:'kok/'+y,size:9});await syncRecs(items('kutuphane').map(i=>f(i.f.yer)).concat(a[0].map(f)),new Set(),true)", ek), nere = t => o.e("return items('kutuphane').find(i=>i.t===a[0])?.cat", t);
    await o.e("dskOK=true;await klYaz({id:'c',s:'kutuphane',name:'Fars',parent:'a',o:3});go('kutuphane',{cat:null})"); await o.otur();
    // önce üstün, sonra içindekinin adı pencereden değişir
    for (const [id, eski, yeni] of [['a', 'Aruz', 'Vezin'], ['c', 'Fars', 'Fars Vezni']]) { await o.e("ktDuzDlg('kutuphane')"); const g = p.locator(`.ktr[data-kth="${id}"] input`).first(); await g.fill(yeni); await g.press('Enter'); await o.bekle(() => o.e('return S.cats.get(a[0]).name===a[1]', id, yeni), eski + ' adı değişmedi'); await p.waitForTimeout(400); await o.e('closeOv()') }
    iste((await o.liste('Aruz')).join() === 'Fars,k1.pdf' && !(await o.liste('Vezin')).length, 'diskteki klasör taşındı'); iste(await o.e("return S.items.get('k1').f.yer==='Aruz/k1.pdf'"), 'dosya yolu bozuldu');
    await o.e("await klTasi('c','b')"); const n = await o.e("return cats('kutuphane').length"); await es(['Aruz/y1.pdf', 'Aruz/Fars/y2.pdf']); await o.bekle(async () => await nere('y1') && await nere('y2'), 'yeni kitap girmedi');
    iste(await nere('y1') === 'a' && await nere('y2') === 'c' && await o.e("return cats('kutuphane').length") === n, 'yeni kitap yanlış yerde yahut eski klasör yeniden açıldı');
  },
  async 'kategori: iç içe koyma her bölümde'(o) {
    await o.koy(dosyalar({ items: {}, cats: {} })); await o.ac(); await o.otur(); const { p } = o, B = await o.e("return Object.keys(SM).filter(s=>ktDuzVar(s)&&!SM[s].hidden)"), kotu = [];
    for (const s of B) {
      await o.e("for(const [i,n] of [['1','Aaa'],['2','Aab'],['3','Aac']])await klYaz({id:a[0]+i,s:a[0],name:n,parent:null,o:-9+ +i});go(a[0],{cat:null})", s); await p.waitForTimeout(500); await o.otur();
      const q = i => p.locator(`#main :is([data-akl="${s + i}"],.chip[data-cat="${s + i}"],.sbsatir>.sbh[data-cat="${s + i}"])`).first(); if (!await q(1).count()) { kotu.push(s + ' (kutu yok)'); continue }
      await q(1).scrollIntoViewIfNeeded(); const a = await q(1).boundingBox(), b = await q(2).boundingBox(); await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await p.mouse.down(); await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 10 }); const c = await q(2).boundingBox(); await p.mouse.move(c.x + c.width / 2, c.y + c.height / 2, { steps: 2 }); await p.mouse.up();
      if (!await o.bekle(() => o.e("return S.cats.get(a[0]+1).parent===a[0]+2", s), '', 2500).catch(() => 0)) kotu.push(s);
    }
    iste(!kotu.length, 'girmedi: ' + kotu + ' / ' + B);
  },
  async 'kategori: video klasörleri Kütüphane ile aynı adda, konan video o kitapların altında akar'(o) {
    const cats = { ob: { s: 'kutuphane', name: 'Osmanlı', parent: 'ta', o: 1 }, ta: { s: 'kutuphane', name: 'Tarih', parent: null, o: 1 }, zz: { s: 'kutuphane', name: 'Tezyinat', parent: null, o: 1 }, vz: { s: 'video', name: 'Tezyinat', parent: null, o: 1 } }, items = { k1: { s: 'kutuphane', cat: 'ob', t: 'Kitap', f: {}, c: 1 }, v1: { s: 'video', cat: 'vz', t: 'Bambaşka bir ad', f: {}, c: 1 } };
    await o.koy(dosyalar({ items, cats })); await o.ac(); await o.otur(); const ad = id => o.e('return S.cats.get(a[0])?.name', id), serit = async c => { await o.e("go('kutuphane',{cat:a[0]})", c); await o.p.waitForTimeout(200); return o.e("return [...document.querySelectorAll('#main .ilg .okkray>.okkk')].map(x=>x.dataset.open)") };
    iste(await ad('ob') === 'Osmanlı Tarihi' && await ad('podk-osmanli') === 'Osmanlı Tarihi', 'adlar paralel değil: ' + await ad('podk-osmanli')); iste(await ad('podk-edebiyat') === 'Edebiyat', 'karşılığı olmayanın adı değişti');
    iste((await serit('zz'))[0] === 'v1', 'video aynı adlı klasörde akmadı'); await o.e("await saveItem({...S.items.get('v1'),cat:'podk-osmanli'})"); iste((await serit('ob')).includes('v1') && !(await serit('zz')).includes('v1'), 'taşınan video yeni yerinde akmadı');
    await o.e("await klYaz({...S.cats.get('zz'),name:'Tezhip'});await adEsi('zz','Tezyinat')"); iste(await ad('vz') === 'Tezhip', 'aynı adlı klasörün adı değişmedi');
    // sonradan açılan aynı adlı klasörler: video, müzik
    await o.e("await klYaz({id:'yk',s:'kutuphane',name:'Yepyeni Konu',parent:null,o:9});await klYaz({id:'yv',s:'video',name:'Yepyeni konu',parent:null,o:9});await klYaz({id:'ym',s:'muzik',name:'Yepyeni Konu',parent:null,o:9});await saveItem({id:'v2',s:'video',cat:'yv',t:'Ders',f:{},c:1});await saveItem({id:'m2',s:'muzik',cat:'ym',t:'Ezgi',f:{},c:1});await saveItem({id:'k2',s:'kutuphane',cat:'yk',t:'Yeni kitap',f:{},c:1})");
    iste((await serit('yk')).sort().join() === 'm2,v2', 'yeni klasörler bağlanmadı'); for (const [s, c] of [['video', 'yv'], ['muzik', 'ym']]) { await o.e('go(a[0],{cat:a[1]})', s, c); await o.p.waitForTimeout(200); iste(await o.p.locator('#main .ilg .okkray>.okkk[data-open="k2"]').count(), s + ': kitap görünmedi') }
  },
};
