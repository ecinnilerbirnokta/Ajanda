const { dosyalar, iste, V } = require('./ortak');
const yeniKayit = (o, id, s, x = {}) => o.e('await saveItem({id:a[0],s:a[1],t:a[0],c:Date.now(),f:{},...a[2]})', id, s, x);
const yeniden = async o => { await o.yaz(); await o.kapat(); await o.ac(); await o.bekle(() => o.e('return bolSon!==null||!S.meta.get("bolumler")'), 'ilk çizim') };
module.exports = {
  'model: her çeşitte ortak iskelet var': async o => {
    await o.koy(dosyalar()); await o.ac();
    for (const m of await o.e('return Object.keys(BMOD).filter(m=>BMOD[m].f)')) {
      const k = await o.e('return bolEkle("Model "+a[0],a[0])', m); await yeniKayit(o, 'k-' + m, k);
      await o.e('go(a[0]);await new Promise(r=>setTimeout(r,150))', k);
      const E = await o.e(`const s=SM[a[0]];return {durum:!!s.d&&!!EKVAR[a[0]],cip:M.querySelectorAll('[data-stc]').length,ara:!!$('#q'),ekle:!!$('#add'),cikti:!!$('#exp'),fav:!!M.querySelector('[data-fav]')||!!M.querySelector('[data-rid]'),bag:SFKYS.includes(a[0]),alt:SUBK.includes(a[0]),muk:MUKS.includes(a[0])}`, k);
      for (const x in E) iste(E[x] && (x !== 'cip' || E[x] >= 4), m + ': eksik ' + x);
      const L = await o.e(`let R;const _s=sagMenu;sagMenu=(x,y,L)=>{R=L};kimMenu('go:'+a[0],5,5,[]);const d=R.find(x=>x[0]==='Diğer işler');d[1]();await new Promise(r=>setTimeout(r,30));sagMenu=_s;return R.map(x=>x[0])`, k);
      for (const x of ['Durum adları', 'Modelini değiştir', 'Model olarak sakla']) iste(L.includes(x), m + ': menüde yok: ' + x);
    }
  },
  'model: klasörü sakla, yenisini ondan aç, modeli sil': async o => {
    await o.koy(dosyalar()); await o.ac();
    const k = await o.e('return bolEkle("Sergi","koleksiyon")');
    await o.e(`await ozKoy(a[0],[{k:'x_salon',l:'Salon',ty:'text'}]);ozUygula();await durYaz(a[0],{d:'Gezdim',wip:'',open:'Gezilecek'});await gaKaydet(a[0],{s:['f.tur']});await gorSave(a[0],{ki:'#aabbcc'});lvSet(a[0],{v:'liste'})`, k);
    await o.e('kmSakla(a[0])', k); await o.p.fill('.ov input', 'Sergi modeli'); await o.p.click('.ov button.p');
    await o.bekle(() => o.e('return kmL().length===1'), 'sakla');
    // yeni klasör penceresinden
    await o.e('kpDlg()'); await o.p.fill('#kpN', 'Kış sergileri'); await o.p.click('.bmod [data-km] input'); await o.p.click('#kpF button[type=submit]');
    const y = await o.bekle(() => o.e('return SEC.find(s=>s.n==="Kış sergileri")?.k'), 'modelden aç');
    const bak = () => o.e(`const s=SM[a[0]];return [s.d,s.wip||'',EKVAR[a[0]],s.f.some(x=>x.k==='x_salon'&&x.oz),s.f.some(x=>x.k==='kisi'),gaM(a[0]).s?.[0],gorM().s[a[0]].ki,lvP(a[0]).v].join('|')`, y), bekl = 'Gezdim||Gezilecek|true|true|f.tur|#aabbcc|liste';
    iste(await bak() === bekl, 'model eksik taşındı: ' + await bak());
    await yeniKayit(o, 'kis1', y, { f: { x_salon: 'A' } });
    await o.e(`await mdlYaz([],'Model silme')`); await yeniden(o);
    iste(await o.e('return kmL().length===0'), 'model silinmedi'); iste(await bak() === bekl, 'model silinince klasör bozuldu: ' + await bak());
    iste(await o.e('return S.items.get("kis1").f.x_salon') === 'A', 'kayıt kayboldu');
  },
  'model: değişince kayıt ve dolu alan kalır, geri alınır': async o => {
    await o.koy(dosyalar()); await o.ac();
    const k = await o.e('return bolEkle("Alınacak","liste")'); const f = { tur: 'Ev', oncelik: 'Yüksek', tarih: '2026-12-01' };
    await yeniKayit(o, 'm1', k, { f, wip: true, note: 'not' }); await o.e('go(a[0]);await new Promise(r=>setTimeout(r,150))', k);
    await o.e('bolModelDlg(a[0])', k); await o.p.click('#mdF input[value=mekan]'); await o.p.click('#mdF button[type=submit]');
    await o.bekle(() => o.e('return SM[a[0]].bol==="mekan"', k), 'değiştir');
    const A = () => o.e('return SM[a[0]].f.map(x=>x.k+(x.oz?"*":"")).join()', k), I = () => o.e('const i=S.items.get("m1");return JSON.stringify([i.f,i.wip,i.note])');
    iste(await A() === 'tur,ulke,il,ilce,adres,izle,oncelik*,tarih*', 'alanlar: ' + await A()); const once = JSON.stringify([f, true, 'not']); iste(await I() === once, 'kayıt değişti');
    iste(await o.e('return SM[a[0]].d', k) === 'Gittim', 'durum adı eski kaldı');
    // formla kaydetmek korunan alanları silmemeli
    await o.e('editItem(S.items.get("m1"))'); await o.p.fill('#f_ulke', 'Mısır'); await o.p.click('#frm button[type=submit].p');
    await o.bekle(() => o.e('return S.items.get("m1").f.ulke==="Mısır"'), 'form'); iste(await o.e('const f=S.items.get("m1").f;return f.oncelik==="Yüksek"&&f.tarih==="2026-12-01"'), 'form korunan alanı sildi');
    // geri dönünce korunan alan iki kez görünmez
    await o.e('await bolModel(a[0],"liste")', k); iste(await A() === 'tur,oncelik,tarih,izle,ulke*', 'geri dönüş: ' + await A());
    await o.e('await geriAl();render()'); iste((await A()).startsWith('tur,ulke,il,ilce'), 'geri al: ' + await A());
    await yeniden(o); iste((await A()).startsWith('tur,ulke,il,ilce') && await o.e('return S.items.get("m1").f.oncelik') === 'Yüksek', 'yeniden açınca');
  },
  'model: klasör kayıtlarıyla silinir, geri gelir': async o => {
    await o.koy(dosyalar()); await o.ac();
    const k = await o.e('return bolEkle("Geçici","dosya")'); const c = await o.e('return ensureCat(a[0],"Alt",null)', k); await yeniKayit(o, 'g1', k, { cat: c, f: { tur: 'PDF' } });
    await o.e('kpSilSor("go:"+a[0])', k); await o.p.click('.ov button.p'); await o.bekle(() => o.e('return !SM[a[0]]&&!S.items.has("g1")', k), 'sil');
    await yeniden(o); iste(await o.e('return !SM[a[0]]&&!S.items.has("g1")', k), 'silinen klasör geri geldi');
    await o.e('await copGeriGetir([...S.cop.values()].find(c=>c.n==="Geçici"));render()'); await yeniden(o);
    iste(await o.e('return SM[a[0]]?.n==="Geçici"&&S.items.get("g1")?.cat===a[1]&&S.cats.get(a[1])?.name==="Alt"', k, c), 'geri gelmedi');
  },
  'durum adları: her bölümde değişir, kayıtlar kalır': async o => {
    await o.koy(dosyalar()); await o.ac();
    for (const k of await o.e('return SEC.filter(s=>durVar(s)&&!s.hidden).map(s=>s.k)')) {
      await yeniKayit(o, 'du-' + k, k, { done: true, doneAt: '2026-12-01' });
      await o.e('go(a[0]);await new Promise(r=>setTimeout(r,120));durAdDlg(a[0])', k); await o.p.fill('#dur_d', 'İnceledim'); await o.p.fill('#dur_wip', 'İnceliyorum'); await o.p.fill('#dur_open', 'İncelenecek'); await o.p.click('#durF button[type=submit]');
      await o.bekle(() => o.e('return SM[a[0]].d==="İnceledim"&&SM[a[0]].wip==="İnceliyorum"&&EKVAR[a[0]]==="İncelenecek"', k), k);
      if (k !== 'gitgel') iste(await o.e('return /İnceledim/.test(M.textContent)', k), k + ': süzgeçte eski ad');
      await o.e('openItem(a[0])', 'du-' + k); iste(await o.e('return /✓ İnceledim/.test(OV.textContent)'), k + ': kayıtta eski ad'); await o.e('closeOv()');
    }
    await yeniden(o); await o.bekle(() => o.e('return SM.film.d==="İnceledim"&&dnAd(SM.film)==="İnceledim"&&S.items.get("du-film").done'), 'yeniden açınca');
    await o.e('await durYaz("film",null)'); iste(await o.e('return SM.film.d==="İzledim"&&dnAd(SM.film)==="İzlendi"&&SM.film.wip==="İzleniyor"&&EKVAR.film==="İzlenecek"'), 'ilk adlara dönmedi');
  },
  'defter: durum, etiket ve arama süzgeci': async o => {
    await o.koy(dosyalar()); await o.ac();
    await o.e(`await saveCat({id:'kp-d',s:'yazi',name:'Defterim',parent:null,o:1,kp:1});await saveCat({id:'kp-a',s:'yazi',name:'Alt',parent:'kp-d',o:1})`);
    const S = [['p1', 'kp-d', 'bitti', ['Hafız'], 'gül'], ['p2', 'kp-d', 'devam ediyor', ['hafız', 'nüsha'], 'bülbül'], ['p3', 'kp-d', '', undefined, 'servi'], ['p4', 'kp-a', 'bitti', undefined, 'gül bahçesi']];
    for (const [id, cat, durum, tags, body] of S) await yeniKayit(o, id, 'yazi', { cat, f: { durum }, body, ...(tags ? { tags } : {}) });
    await o.e(`go('klasor',{kp:'kp-d'});await new Promise(r=>setTimeout(r,200))`);
    const L = () => o.e(`return [...M.querySelectorAll('[data-rid]')].map(x=>x.dataset.rid).sort().join()`);
    iste(await L() === 'p1,p2,p3', 'liste: ' + await L());
    await o.p.click('[data-stc=done]'); iste(await L() === 'p1,p4', 'bitti: ' + await L()); await o.p.click('[data-stc=open]'); iste(await L() === 'p3', 'işaretsiz'); await o.p.click('[data-stc=all]');
    await o.p.click('[data-yzet="Hafız"]'); iste(await L() === 'p1,p2', 'etiket: ' + await L()); await o.p.selectOption('[data-fv=etiket]', '');
    await o.p.fill('#q', 'gül'); await o.bekle(async () => await L() === 'p1,p4', 'arama'); await o.p.fill('#q', ''); await o.bekle(async () => await L() === 'p1,p2,p3', 'arama kalktı');
    await o.e('editYazi(S.items.get("p3"))'); await o.p.fill('#y_g', '#deneme, iki kelime'); await o.p.click('#frm button[type=submit]');
    await o.bekle(() => o.e('return S.items.get("p3").tags?.join("|")==="deneme|iki kelime"'), 'etiket yazma');
  },
  'dosya modeli: bırakılan dosyanın türü kendiliğinden yazılır': async o => {
    await o.koy(dosyalar()); await o.ac();
    const k = await o.e('return bolEkle("Belgelerim","dosya")'); await o.e('go(a[0]);await new Promise(r=>setTimeout(r,150))', k);
    iste(await o.e('return !!M.querySelector("[data-dossec]")'), 'Dosya seç düğmesi yok');
    await o.e(`await disarAl({files:[new File(['x'],'Makale.pdf',{type:'application/pdf'}),new File(['y'],'Ders.mp3',{type:'audio/mpeg'})]})`);
    const R = await o.bekle(async () => { const r = await o.e('return items(a[0]).map(i=>i.t+":"+i.f.tur+":"+(i.ek||[]).length).sort()', k); return r.length === 2 && r }, 'dosya ekleme');
    iste(R.join() === 'Ders:Ses:1,Makale:PDF:1', R.join());
  },
};
