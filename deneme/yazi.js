/* Risale ve Kapak'ta açılan klasörler Yazılarım'ın kayıtlarını başka bir ekranda gösterir; düzenleme oralarda da öteki bölümlerdeki gibi mi */
const { ornek, dosyalar, iste, V } = require('./ortak');
const RIS = 'Bir Garip Tasavvuf Risalesi';
const kur = async o => {
  const O = ornek(10); O.cats.ris = { s: 'yazi', name: RIS, parent: null, o: 0, _u: 1 }; O.cats.kap = { s: 'yazi', name: 'Klasörüm', parent: null, kp: 1, o: 1, _u: 1 }; O.cats.kap2 = { s: 'yazi', name: 'Öteki', parent: null, kp: 1, o: 2, _u: 1 }; O.cats.yaz = { s: 'yazi', name: 'Denemeler', parent: null, o: 3, _u: 1 };
  for (const u of ['ris', 'kap', 'kap2', 'yaz']) { for (const k of [0, 1]) O.cats[u + 'a' + k] = { s: 'yazi', name: 'Alt ' + u + k, parent: u, o: k, _u: 1 }; for (const c of [u, u + 'a0']) for (let i = 0; i < 3; i++) O.items[c + '-' + i] = { s: 'yazi', t: 'Sayfa ' + c + i, cat: c, body: 'Metin', o: i, f: {}, c: i + 1, u: 1, _u: 1 } }
  await o.koy(dosyalar(O)); await o.ac(); await o.p.waitForSelector('.kapak .tile[data-tk]'); await o.p.waitForTimeout(1500);
};
const git = async (o, cat, v) => { await o.e('bicimKapa();closeOv();V.sel=new Set();V.asec.clear();V.xsec.clear();const q=lvAll();q.yazi={v:a[1]};localStorage.setItem(LVK,JSON.stringify(q));klGit(a[0]);render()', cat, v); await o.p.waitForTimeout(350) };
const SEL = { liste: '#main ul.l>li[data-rid]', izgara: '#main .grid .card[data-rid]' };
const cerceve = (o, sel) => o.p.$$eval(sel, L => L.map(e => { const c = getComputedStyle(e); return c.borderTopWidth === '5px' && c.borderTopColor === 'rgb(255, 0, 0)' }));
const duzenle = async (o, sel) => { await o.p.locator(sel).first().click({ button: 'right', force: true, position: { x: 14, y: 8 } }); await o.p.waitForSelector('#sagMenu'); await o.p.locator('#sagMenu>button', { hasText: /^Düzenle/ }).first().click(); await o.p.waitForSelector('.bpan') };
const boya = async o => { await o.e('await parYaz(bKapL(V.bHedef),{kb:"#ff0000",kw:5})'); await o.p.waitForTimeout(250) };
const temiz = o => o.e('bicimKapa();V.sel=new Set();S.meta.set("gorunum",{...gorM(),par:{}});await saveMeta("gorunum",{par:{}});render()');
module.exports = {
  'yazı: Risale, Kapak klasörü ve Yazılarım\'da sayfaların hepsi birlikte düzenlenir, ötekine taşmaz': async o => {
    await kur(o); const { p } = o; for (const v of ['liste', 'izgara']) for (const c of ['ris', 'risa0', 'kap', 'kapa0', 'yaz']) {
      const ad = c + ' ' + v, sel = SEL[v];
      await git(o, c, v); await o.e('V.sel=new Set([...document.querySelectorAll(a[0])].map(e=>e.dataset.rid));selBoya()', sel); await duzenle(o, sel); await boya(o); let R = await cerceve(o, sel); iste(R.length === 3 && R.every(Boolean), ad + ': seçililer birlikte boyanmadı ' + R); await temiz(o);
      await git(o, c, v); await duzenle(o, sel); const S = await p.$$eval('.bpan [data-krkim] option', L => L.map(x => [x.value, x.textContent])), n = S.map(x => x[1]); iste(!n.some(x => /\(0\)/.test(x)) && new Set(n).size === n.length, ad + ': neye uygula listesi bozuk ' + n);
      const son = S.at(-1)[0]; await p.$eval('.bpan [data-krkim]', (e, x) => { e.value = x; e.dispatchEvent(new Event('change', { bubbles: true })) }, son); await p.waitForTimeout(250); await boya(o); R = await cerceve(o, sel); iste(R.every(Boolean), ad + ': "' + n.at(-1) + '" uygulanmadı ' + R);
      if (c === 'kap' || c === 'ris') { await git(o, 'kap2', v); iste(!(await cerceve(o, sel)).some(Boolean), ad + ': başka klasöre taştı') }
      await temiz(o);
    }
  },
  'yazı: Risale ve Kapak klasöründe kart ölçüsü ve yuvarlak görünüş hepsine uygulanır': async o => {
    await kur(o); const { p } = o; for (const c of ['ris', 'kap']) {
      await git(o, c, 'izgara'); await o.e('V.sel=new Set([...document.querySelectorAll(a[0])].map(e=>e.dataset.rid));selBoya()', SEL.izgara); await duzenle(o, SEL.izgara); await p.click('.bpan [data-bsek=geo]');
      for (const [k, x] of [['gw', 210], ['gh', 170]]) { await p.fill(`.bpan [data-bsay=geo] [data-dk=${k}] input[type=text]`, String(x)); await p.keyboard.press('Enter'); await p.waitForTimeout(400) }
      const B = await p.$$eval(SEL.izgara, L => L.map(e => [e.offsetWidth, e.offsetHeight])); iste(B.every(([w, h]) => Math.abs(w - 210) < 12 && Math.abs(h - 170) < 4), c + ': ölçü tutmadı ' + JSON.stringify(B));
      await o.e('await parYaz(V.bHedef,{sk:"daire"})'); await p.waitForTimeout(300); iste(await p.$$eval(SEL.izgara, L => L.every(e => e.classList.contains('krd'))), c + ': yuvarlak olmadı'); await temiz(o);
    }
  },
  'yazı: klasör yolundaki kutular da düzenlenir, bölüm başlığı kartların ayarına götürür': async o => {
    await kur(o); const { p } = o, sel = '#main .crumb button[data-cat]:not([data-cat=""])';
    for (const c of ['risa0', 'kapa0', 'yaza0', 'c-not0', 'c-film0']) { await git(o, c, 'izgara'); if (!await p.$(sel)) continue; await duzenle(o, sel); await boya(o); iste((await cerceve(o, sel))[0], c + ': yoldaki kutu boyanmadı'); await temiz(o) }
    for (const c of ['ris', 'kap']) { await git(o, c, 'izgara'); const k = await p.getAttribute('#main h2[data-kimh]', 'data-bk'); iste(await o.e('return panYer(a[0]).some(x=>/^Kartların şekli/.test(x[0]))', k), c + ': başlıkta kart ayarı yok') }
  },
  'yazı: biçim verip hemen görünüş değiştirince biçim kaybolmaz': async o => {
    await kur(o); await git(o, 'ris', 'izgara'); const R = await o.e(`const D=[];for(const g of ['yuv','cip']){await new Promise(r=>setTimeout(r,600));await parYaz(['kt:ris'],{kk:g==='yuv'?'#dfe8dc':'#c0d0e0'});await aklGor(g);await new Promise(r=>setTimeout(r,700));D.push(gorM().par?.['kt:ris']?.kk)}return D.join()`);
    iste(R === '#dfe8dc,#c0d0e0', 'biçim silindi: ' + R); await o.yaz(); iste((await o.json(V + 'meta.json')).gorunum.par['kt:ris'].kk === '#c0d0e0', 'dosyaya yazılmadı');
  },
};
