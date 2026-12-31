/* Bölümler aynı mı davranıyor, çizim boşuna yineleniyor mu */
const { ornek, dosyalar, iste, bugun, V } = require('./ortak');
const kur = async o => {
  const O = ornek(40);
  for (const k of [0, 1]) { O.cats['c-gitgel' + k] = { s: 'gitgel', name: 'Tür ' + k, parent: null, o: k, _u: 1 }; O.cats['c-site' + k] = { s: 'site', name: 'Site türü ' + k, parent: null, o: k, _u: 1 } }
  for (let i = 0; i < 4; i++) { O.items['g' + i] = { s: 'gitgel', t: 'Mekan ' + i, cat: 'c-gitgel' + i % 2, f: { il: 'İstanbul' }, c: 1, u: 1, _u: 1 }; O.items['e' + i] = { s: 'eylem', t: 'İş ' + i, f: { tarih: bugun() }, c: 1, u: 1, _u: 1 }; O.items['s' + i] = { s: 'site', t: 'Site ' + i, cat: 'c-site' + i % 2, f: { adres: 'https://ornek' + i + '.com' }, c: 1, u: 1, _u: 1 } }
  await o.koy(dosyalar(O, { [V + 'meta.json']: JSON.stringify({ altkl: { 'not|': { kut: 1 } }, gitgel: { kh: 1, stl: 1, ts: 1 } }) })); await o.ac(); await o.p.waitForSelector('.kapak .tile[data-tk]'); await o.p.waitForTimeout(1500);
};
const git = async (o, sec, v) => { await o.e('bicimKapa();closeOv();V.sel=new Set();V.asec.clear();V.xsec.clear();V.cat=null;if(a[1]){const q=lvAll();q[a[0]]={...(q[a[0]]||{}),v:a[1]};localStorage.setItem(LVK,JSON.stringify(q))}go(a[0]);render()', sec, v || ''); await o.otur() };
const menu = async (o, sel, poz = { x: 30, y: 12 }) => { await o.p.locator(sel).first().click({ button: 'right', force: true, position: poz }); await o.p.waitForSelector('#sagMenu'); return o.p.$$eval('#sagMenu>button', L => L.map(x => x.firstChild.textContent.trim())) };
const sec = (o, ad) => o.p.locator('#sagMenu>button', { hasText: ad }).first().click();
const cek = async (o, i, dy, tus) => { const { p } = o, e = p.locator('#main ul.l>li[data-rid]').nth(i); await e.scrollIntoViewIfNeeded(); let b = await e.boundingBox(); await p.mouse.move(2, 2); await p.mouse.move(b.x + 60, b.y + b.height / 2); await p.waitForSelector('#okTut'); const y = b.y + b.height - 3; await p.mouse.move(b.x + 60, y); await p.mouse.down(); await p.mouse.move(b.x + 60, y + dy / 2); await p.mouse.move(b.x + 60, y + dy); if (tus) await p.keyboard.press(tus); await p.mouse.up(); await p.waitForTimeout(300); return [b.height, (await e.boundingBox()).height] };
module.exports = {
  'tutarlı: klasörlerin sağ tık listesi her bölümde aynı temel işleri taşır': async o => {
    await kur(o); const { p } = o;
    for (const [s, sel] of [['kutuphane', '#main .kyt'], ['gitgel', '#main .kyt'], ['not', '#main .aklt'], ['film', '#main .kyt'], ['muzik', '#main .kyt'], ['site', '#main .sbsatir .sbh']]) {
      await git(o, s); const L = await menu(o, sel); for (const x of ['Aç', 'Düzenle', 'Adını değiştir', 'Kes', 'Kopyala', 'Çoğalt', 'Taşı', 'Bağlantıyı kopyala', 'Klasör ekle', 'Kayıt ekle', 'Sil', 'Özellikler']) iste(L.includes(x), s + ': "' + x + '" yok: ' + L.join(', ')); iste(!L.some(x => /\.\.\.|…/.test(x)), s + ': üç nokta'); await p.keyboard.press('Escape')
    }
    await git(o, 'site'); await menu(o, '#main .sbsatir .sbh'); await sec(o, /^Düzenle/); await p.waitForSelector('.bpan'); let k = await o.e('return V.bHedef.join()'); iste(k.startsWith('sb:'), 'Siteler satırı: panel hedefi ' + k);
    await o.e('bicimKapa();V.xsec=new Set(["sb:Site türü 0","sb:Site türü 1"]);xsecBoya()'); await menu(o, '#main .sbsatir[data-sbg="Site türü 1"] .sbh'); await sec(o, /^Düzenle/); await p.waitForSelector('.bpan'); iste(await o.e('return V.bHedef.length') === 2, 'Siteler: seçili iki satır birlikte düzenlenmedi'); await o.e('bicimKapa()');
    await git(o, 'eylem'); await o.e('S.meta.set("eylem",{...meta("eylem"),sade:0,duz:"dizin"});render()'); await p.waitForSelector('.eyc .eyl .eyt[data-eyid]'); await menu(o, '.eyc .eyl .eyt[data-eyid]'); await sec(o, /^Düzenle/); await p.waitForSelector('.bpan'); iste((await o.e('return V.bHedef[0]')).startsWith('ey:'), 'Eylem: kutulu görünümde Düzenle listeyi açmadı');
    await git(o, 'iktibas'); const n = await o.e('return items("iktibas").length'); await menu(o, '#main [data-rid]'); await sec(o, /^Kopyala/); await menu(o, '#main [data-rid]'); await sec(o, /^Yapıştır/); await o.bekle(() => o.e('return items("iktibas").length===a[0]+1', n), 'Havuz: kopyala, yapıştır');
  },
  'tutarlı: liste satırı kenarından boyutlanır; seçililer birlikte, Esc vazgeçer, geri alınır; tık kaydı açar': async o => {
    await kur(o); const { p } = o;
    for (const s of ['muzik', 'gitgel', 'film']) {
      await git(o, s, s === 'film' ? 'kliste' : 'liste'); let [a, b] = await cek(o, 0, 40); iste(Math.abs(b - a - 40) < 4, s + ': satır boyu değişmedi ' + [a, b]); const id = await p.locator('#main ul.l>li[data-rid]').first().getAttribute('data-rid');
      iste(await o.e('return gorM().par["li:"+a[0]]?.boy>0&&Object.keys(gorM().par).filter(lsMi).length===1', id), s + ': yalnız o satıra yazılmadı');
      [a, b] = await cek(o, 0, 40, 'Escape'); iste(Math.abs(a - b) < 1, s + ': Esc eski boya döndürmedi ' + [a, b]);
      await o.e('await geriAl()'); await p.waitForTimeout(250); iste(!await o.e('return gorM().par?.["li:"+a[0]]?.boy', id), s + ': geri alınmadı');
      await o.e('V.sel=new Set(items(V.sec).map(i=>i.id));selBoya()'); [a, b] = await cek(o, 1, 40); const H = await p.$$eval('#main ul.l>li[data-rid]', L => L.map(e => Math.round(e.getBoundingClientRect().height))); iste(H.length > 1 && Math.max(...H) - Math.min(...H) < 6, s + ': seçililer eşitlenmedi ' + H); iste(await o.e('return !!gorM().par["lr:"+V.sec]?.boy'), s + ': hepsi seçiliyken bölüme yazılmadı');
      await o.e('V.sel=new Set();await geriAl();selBoya()'); await p.waitForTimeout(250)
    }
    await git(o, 'muzik', 'liste'); const e = await p.locator('#main ul.l>li[data-rid]').first().boundingBox(); await p.mouse.move(e.x + e.width - 200, e.y + e.height / 2); await p.waitForTimeout(100); await p.mouse.click(e.x + e.width - 200, e.y + e.height - 2); await p.waitForSelector('.ov .pane'); iste(!await p.$('.bpan'), 'tıklayınca panel açıldı');
  },
  'tutarlı: silinmiş bölüm adresi Kapak olur, Kapak düzenlenir': async o => {
    await kur(o); await o.p.goto(o.url + '#yok-boyle-bolum'); await o.p.reload(); await o.p.waitForSelector('.kapak .tile[data-tk]'); await o.bekle(() => o.e('return V.sec==="home"'), 'bölüm Kapak sayılmadı'); await o.otur();
    await menu(o, '.kapak .tile[data-tk]'); await sec(o, /^Düzenle/); await o.p.waitForSelector('.bpan'); for (const k of ['yazi', 'risale', 'dil', 'hafiz', 'kutuphane']) { await git(o, k); iste(await o.e('return V.sec') === k, k + ' Kapak\'a döndü') }
  },
  'tutarlı: bir kayıt sayfayı bir kez çizer; başka yerden gelen değişiklik de çizilir': async o => {
    await kur(o); const { p } = o; await git(o, 'muzik', 'liste'); await o.e('const _r=render;window.__n=0;render=function(){window.__n++;return _r.apply(this,arguments)}');
    await o.e('window.__n=0;const i=items("muzik")[0];await saveItem({...i,t:"Yeni ad burada"});render()'); await p.waitForTimeout(900); let n = await p.evaluate(() => window.__n); iste(n === 1, 'kayıtta ' + n + ' çizim'); iste((await p.textContent('#main')).includes('Yeni ad burada'), 'yeni ad görünmüyor');
    await o.e('window.__n=0;const i=items("muzik")[1];await saveItem({...i,t:"Çizimsiz kayıt"})'); await p.waitForTimeout(900); iste((await p.textContent('#main')).includes('Çizimsiz kayıt'), 'çizmeden kaydedilen kayıt ekrana gelmedi');
  },
  'tutarlı: çizim tek geçişte oturur, ikinci geçiş hiçbir şeyi değiştirmez': async o => {
    /* internetten gelen resim açılamayınca gizlenir (visibility); çizimle ilgisi yok, denemede ağ kapalı olduğundan sayılmaz */
    await kur(o); await o.otur(); const S = await o.e('for(const m of Object.keys(BMOD))await bolEkle("Deneme "+m,m);return SEC.filter(s=>s.k!=="klasor").map(s=>s.k)');
    for (const k of ['home', ...S]) for (const v of k === 'home' ? [''] : ['liste', 'izgara']) {
      await git(o, k, v); const r = await o.e(`const al=()=>[...document.querySelectorAll('#main *')].filter(e=>!e.closest('.ambi')).map(e=>e.tagName+' '+[...e.attributes].filter(x=>x.name!=='data-oku'&&!(e.tagName==='IMG'&&x.name==='style'&&x.value==='visibility: hidden;')).map(x=>x.name+'='+x.value.replace(/color: rgb[^;]*!important;/,'').trim()).join(' '));const x=al(),i=document.createElement('i');M.append(i);await new Promise(r=>setTimeout(r,30));i.remove();await new Promise(r=>setTimeout(r,120));const y=al(),n=x.findIndex((q,j)=>q!==y[j]);return n<0?'':x[n].slice(0,200)+' >> '+(y[n]||'').slice(0,200)`); iste(!r, k + ' ' + v + ': ' + r)
    }
  },
};
