/* Düzenleme paneli her klasör ve kutuda aynı mı: yazının ve adın dokuz yeri, çerçeve, neye uygula, boşluğa tıklayınca kapanma */
const { ornek, dosyalar, iste, bugun, V } = require('./ortak');
const veri = () => { const O = ornek(40); for (const k of [0, 1, 2]) O.cats['c-gitgel' + k] = { s: 'gitgel', name: 'Tür ' + k, parent: null, o: k, _u: 1 }; for (let i = 0; i < 4; i++) { O.items['g' + i] = { s: 'gitgel', t: 'Mekan ' + i, cat: 'c-gitgel' + i % 2, f: { il: 'İstanbul' }, c: 1, u: 1, _u: 1 }; O.items['e' + i] = { s: 'eylem', t: 'İş ' + i, f: { tarih: bugun() }, c: 1, u: 1, _u: 1 } } return O };
const kur = async (o, ek = {}) => { await o.koy(dosyalar(veri(), { [V + 'meta.json']: JSON.stringify({ altkl: { 'not|': { kut: 1 }, 'muzik|': { yuv: 0 } }, ...ek }) })); await o.ac(); await o.p.waitForSelector('.kapak .tile[data-tk]'); await o.p.waitForTimeout(1500); await o.otur() /* bir kerelik işler sürerken geri alma adımı yazılmaz */ };
/* [ad, bölüm, seçici, anahtar öneki, dataset adı, ad öğesi, dikey ölçülür] */
const TUR = [['Kapak klasörü', 'home', '.kapak .tile[data-tk]', 't:', 'tk', 'b'], ['alt klasör kutusu', 'not', '#main .aklt', 'c:', 'akl', 'b'], ['küçük klasör düğmesi', 'muzik', '#main .aklc>.chip', 'c:', 'cat', '.cad'], ['yuvarlak', 'gitgel', '#main .kyt', 'c:', 'akl', 'b'],
  ['dil klasörü', 'dil', '#main [data-dlk]', '', 'bk', 'b'], ['sure', 'hafiz', '#main [data-bk^="hz:"]', '', 'bk', 'b'], ['Siteler satırı', 'site', '#main [data-bk^="sb:"]', '', 'bk', '.sbad']];
const git = async (o, sec, sel) => { await o.e('V.cat=null;V.dk="";V.dn=null;go(a[0])', sec); await o.p.waitForSelector(sel); await o.otur() };
/* panelin kendi açılır listesi gerçek select'i gizler */
const kimSec = (p, v) => p.$eval('.bpan [data-krkim]', (e, v) => { e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })) }, v);
const anahtar = (o, [, , sel, on, ds]) => o.p.evaluate(([sel, on, ds]) => on + document.querySelector(sel).dataset[ds], [sel, on, ds]);
module.exports = {
  'biçim: yazının ve adın yeri her klasörde dokuz yere gider, seçenekler aynı': async o => {
    await kur(o); for (const T of TUR) {
      const [ad, sec, sel, , , adS] = T; await git(o, sec, sel); const k = await anahtar(o, T), bas = await o.e('bicimAc([a[0]]);const W=document.querySelector(".bpan"),r=[[...W.querySelectorAll("[data-bsek]")].map(x=>x.textContent),[...W.querySelectorAll(".b9s .bl")].map(x=>x.textContent),W.querySelectorAll("[data-b9]").length];bicimKapa();return r', k);
      iste(['Çerçeve', 'Yazı', 'Ad'].every(x => bas[0].includes(x)) && bas[1].join() === 'Yazının yeri,Adın yeri' && bas[2] === 18, ad + ': panel farklı: ' + JSON.stringify(bas));
      for (const [A, B] of [['ya', 'yd'], ['ba', 'bd']]) { const Y = {}; for (const d of ['ust', 'orta', 'alt']) for (const a of ['start', 'center', 'end']) { await o.e('await parYaz([a[0]],{en:260,boy:170,ya:"",yd:"",ba:"",bd:"",[a[1]]:a[2],[a[3]]:a[4]})', k, A, a, B, d); Y[d + a] = await o.p.evaluate(([sel, adS]) => { const e = document.querySelector(sel).querySelector(adS), T = document.createTreeWalker(e, 4).nextNode(), g = document.createRange(); g.selectNode(T); const q = g.getBoundingClientRect(); return [q.left, q.top].map(Math.round) }, [sel, adS]) }
        for (const d of ['ust', 'orta', 'alt']) iste(Y[d + 'start'][0] < Y[d + 'center'][0] && Y[d + 'center'][0] < Y[d + 'end'][0], `${ad} ${A}: sol, orta, sağ ayrılmadı (${d}) ` + JSON.stringify(Y)); for (const a of ['start', 'center', 'end']) iste(Y['ust' + a][1] < Y['orta' + a][1] && Y['orta' + a][1] < Y['alt' + a][1], `${ad} ${B}: üst, orta, alt ayrılmadı (${a}) ` + JSON.stringify(Y)) }
      await o.e('await parYaz([a[0]],{},"sil")', k);
    }
  },
  'biçim: çerçeve rengi ve kalınlığı her kutuda çizilir, Hepsi seçilince hepsine geçer': async o => {
    await kur(o); for (const T of [...TUR, ['Eylem listesi', 'eylem', '.eyl[data-eyl="gun"]', 'ey:', 'eyl'], ['film kartı', 'film', '#main .grid .card[data-rid]', '', '']]) {
      const [ad, sec, sel] = T; await o.p.evaluate(() => localStorage.setItem('ktp.lv', '{"film":{"v":"izgara"}}')); await git(o, sec, sel); const k = sec === 'film' ? 'kr:film' : await anahtar(o, T);
      const hep = await o.e('bicimAc([a[0]]);const s=document.querySelector(".bpan [data-bkap]");if(s){s.value="hep";s.dispatchEvent(new Event("change"))}return !!s', k); if (!['Eylem listesi', 'film kartı'].includes(ad)) iste(hep, ad + ': neye uygula yok');
      await o.e('document.querySelector(".bpan [data-bsek=cizgi]").click()'); await o.p.fill('.bpan [data-bsay=cizgi] [data-dk=kw] input[type=text]', '6'); await o.p.keyboard.press('Enter'); await o.p.waitForTimeout(350); await o.e('await parYaz(a[0]==="kr:film"?[a[0]]:bKapL([a[0]]),{kb:"#ff0000"});bicimKapa()', k); await o.p.waitForTimeout(150);
      const C = await o.p.evaluate(sel => [...document.querySelectorAll(sel)].map(e => [e, ...e.querySelectorAll('.tile,.kyr')].map(x => getComputedStyle(x)).some(c => c.borderTopWidth === '6px' && c.borderTopColor === 'rgb(255, 0, 0)' || c.paddingTop === '6px' && c.backgroundColor === 'rgb(255, 0, 0)')), sel);
      iste(C[0], ad + ': çerçeve çizilmedi'); if (hep) iste(C.every(Boolean), ad + ': Hepsi hepsine geçmedi ' + C.filter(Boolean).length + '/' + C.length); await o.e('S.meta.set("gorunum",{...gorM(),par:{}});render()');
    }
  },
  'biçim: üstüne gelince boyut kutucukları çıkmaz, kenardan boyutlanır, seçilince çıkar': async o => {
    await kur(o); const { p } = o; for (const [ad, sec, sel, vur] of [['klasör yuvarlağı', 'gitgel', '#main .kyt', '.kyr'], ['mekan yuvarlağı', 'gitgel', '#main .card.krd', '.krc'], ['alt klasör kutusu', 'not', '#main .aklt', '.tile'], ['Kapak klasörü', 'home', '#main .kapak .tile[data-tk]', '']]) {
      await o.e('V.cat=null;V.dk="";V.dn=null;go(a[0]);if(a[1]){V.cat="c-gitgel0";render()}', sec, sel.includes('krd')); await p.waitForSelector(sel); await o.otur(); if (sec === 'home') { await o.e('kpSerbesteGec();render()'); await p.waitForSelector('.kpt>.kptk', { state: 'attached' }) } if (sec === 'not') { await o.e('await aklYaz({...aklD(),ks:1},"Taşıma");render()'); await p.waitForSelector('.aklt>.aklk', { state: 'attached' }) } await p.mouse.move(3, 3); await p.waitForTimeout(300);
      const L = p.locator(sel).first(), C = vur ? L.locator(vur).first() : L, bak = () => C.evaluate(e => { const c = getComputedStyle(e); return c.boxShadow + c.transform + c.borderColor }), w = async () => (await C.boundingBox()).width;
      const gor = () => p.evaluate(() => [...document.querySelectorAll('.aklk,.kptk')].filter(x => getComputedStyle(x).opacity > 0).length);
      const v0 = await bak(), w0 = await w(); await C.hover(); await p.waitForTimeout(350); iste(!await gor(), ad + ': kutucuk çıktı'); iste(await bak() !== v0, ad + ': belirginleşmedi');
      const q = await p.locator('#okTut .aklk-se,#main .aklk-se,.kptk-se').first().boundingBox(), x = q.x + 5, y = q.y + 5; await p.mouse.move(x, y); await p.waitForTimeout(300); iste(await p.evaluate(([x, y]) => getComputedStyle(document.elementFromPoint(x, y)).cursor, [x, y]) === 'nwse-resize', ad + ': köşede boyut imleci yok'); if (vur !== '.tile' && vur) iste(await bak() !== v0, ad + ': köşede vurgu söndü');
      await p.mouse.down(); await p.mouse.move(x + 45, y + 45, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(500); await p.mouse.move(3, 3); await p.waitForTimeout(300); iste(await w() > w0 + 10, ad + ': köşeden boyutlanmadı');
      if (sel.includes('krd')) continue; await p.keyboard.press('Escape'); await C.click({ modifiers: ['Control'] }); await p.waitForTimeout(300); iste(await gor() >= 4, ad + ': seçilince kutucuk çıkmadı'); await p.keyboard.press('Escape');
    }
  },
  'biçim: En, Boy ve Mesafe her bölümde topluca uygulanır, kutular eşitlenir, üst üste binmez': async o => {
    await kur(o); const { p } = o; for (const [ad, sec, sel, ek] of [['Kapak', 'home', '.kapak .tile[data-tk]'], ['alt klasör kutusu', 'not', '#main .aklt'], ['küçük klasör düğmesi', 'muzik', '#main .aklc>.chip'], ['yuvarlak', 'gitgel', '#main .kyt'], ['dil klasörü', 'dil', '#main [data-dlk]'], ['elle dizilmiş dil klasörü', 'dil', '#main [data-dlk]', 'yer'],
      ['sure', 'hafiz', '#main .hifz [data-surah]'], ['sure sayfası', 'hafiz', '#main .pages .pg', 'sure'], ['Siteler satırı', 'site', '#main .sbsatir'], ['kitap kartı', 'kutuphane', '#main .grid .card[data-rid]', 'kart'], ['Eylem dizin', 'eylem', '#main .eyl[data-eyl]', 'dizin'], ['Eylem serbest', 'eylem', '#main .eyl[data-eyl]', 'serbest']]) {
      await p.evaluate(() => localStorage.setItem('ktp.lv', '{"kutuphane":{"v":"izgara"}}')); await o.e('const m={...meta("eylem"),sade:0,duz:a[2]==="serbest"?"serbest":"dizin"};delete m.id;S.meta.set("eylem",m);await saveMeta("eylem",m);V.surah=null;V.cat=null;V.dk="";V.dn=null;go(a[0]);await new Promise(r=>setTimeout(r,200));if(a[2]==="sure")V.surah=3;if(a[2]==="kart")V.cat="c-kutuphane0";render()', sec, sel, ek); await p.waitForSelector(sel); await p.waitForTimeout(400);
      if (ek === 'yer') { await o.e('const b=okBul(document.querySelector("#main [data-dlk]")),P=okOlc(b.t,b.K),k=Object.keys(P).at(-1);P[k].y+=260;await okSerYaz(b.t,P,"")'); await p.waitForTimeout(300) }
      const olc = () => p.evaluate(sel => { const L = [...document.querySelectorAll(sel)].map(e => (e.querySelector('.kyr,.krc') || e).getBoundingClientRect()).filter(r => r.width); let c = 0, g = 1e9; L.forEach((a, i) => L.forEach((b, j) => { if (i < j && a.x + a.width > b.x + 2 && b.x + b.width > a.x + 2 && a.y + a.height > b.y + 2 && b.y + b.height > a.y + 2) c++; const yan = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 5, alt = Math.min(a.right, b.right) - Math.max(a.left, b.left) > 5; if (yan && b.x >= a.right - 2) g = Math.min(g, b.x - a.right); if (alt && b.y >= a.bottom - 2) g = Math.min(g, b.y - a.bottom) })); const f = k => Math.max(...L.map(r => r[k])) - Math.min(...L.map(r => r[k])); return { n: L.length, w: L[0].width, h: L[0].height, fw: f('width'), fh: f('height'), c, g } }, sel);
      await o.e('const E=[...document.querySelectorAll(a[0])];bicimAc(E[0].matches(".card")?["kr:kutuphane"]:E.map(fonAnahtar));document.querySelector(".bpan [data-bsek=geo]").click()', sel); const ver = async (k, v) => { await p.fill(`.bpan [data-bsay=geo] [data-dk=${k}] input[type=text]`, String(v)); await p.keyboard.press('Enter'); await p.waitForTimeout(450) };
      const D = await p.$$eval('.bpan [data-bsay=geo] [data-dk]', L => L.map(x => x.dataset.dk)); iste(D.includes('ara') && (D.includes('is') || D.includes('gh') && (D.includes('gw') || sec === 'site')), ad + ': panelde boyut yahut mesafe yok: ' + D);
      const en = { eylem: 200, home: 150 }[sec] || 170, boy = sec === 'home' ? 130 : 140; if (D.includes('gw')) await ver('gw', en); if (D.includes('gh')) await ver('gh', boy); if (D.includes('is')) await ver('is', 120); let R = await olc(); iste(R.fw < 2 && R.fh < 2 && !R.c, ad + ': eşitlenmedi yahut üst üste: ' + JSON.stringify(R)); if (ek === 'kart') R.h = await p.$eval(sel + ' .bd', e => e.offsetHeight); if (D.includes('gh')) iste(Math.abs(R.h - boy) < 3, ad + ': boy tutmadı ' + R.h); if (D.includes('gw') && ek !== 'kart') iste(Math.abs(R.w - en) < 3, ad + ': en tutmadı ' + R.w);
      if (ek === 'dizin') await ver('gw', 280); await ver('ara', 0); const g0 = (await olc()).g; await ver('ara', 60); R = await olc(); iste(R.g > g0 + 12 && !R.c, `${ad}: mesafe değişmedi ${g0} > ${R.g} ` + R.c); const g1 = R.g; await ver('ara', 19); R = await olc(); iste(R.g < g1 - 8, ad + ': mesafe geri daralmadı ' + R.g);
      await o.e('bicimKapa()');
    }
    await o.e('go("dil")'); await p.waitForSelector('#main [data-dlk]'); await p.waitForTimeout(400); const B = () => p.$$eval('#main [data-dlk]', L => [...new Set(L.map(e => e.offsetWidth + 'x' + e.offsetHeight))].join()), b0 = await B(); await p.mouse.move(700, 840); await p.keyboard.press('Control+a'); await p.locator('#main [data-dlk]').nth(1).hover(); await p.waitForTimeout(300);
    const q = await p.locator('#okTut .aklk-se').boundingBox(); await p.mouse.move(q.x + 5, q.y + 5); await p.mouse.down(); await p.mouse.move(q.x + 45, q.y + 35, { steps: 5 }); await p.mouse.up(); await p.waitForTimeout(400); const b1 = await B(); iste(b1 !== b0 && !b1.includes(','), 'fareyle hepsi eşitlenmedi: ' + b1); await o.e('await geriAl()'); await p.waitForTimeout(300); iste(await B() === b0, 'geri alınmadı: ' + await B());
  },
  'biçim: kapaklı kartta alt kenar yalnız yazıyı, köşe kapağı oranıyla boyutlar; seçililer eşitlenir': async o => {
    const O = ornek(60); for (const i in O.items) Object.assign(O.items[i], { t: 'Uzunca adı olan bir deneme kaydı ' + i, f: { yil: 1950, yazar: 'Yazar Adı', yonetmen: 'Bir Yönetmen', oyuncu: 'Oyuncu Bir, Oyuncu İki' } });
    /* eski sürümde alttan kısaltılmış kart: kapak ezilmiş duruyordu */
    await o.koy(dosyalar(O, { [V + 'meta.json']: JSON.stringify({ kutu: { 'kart|muzik': { en: 160, b: { x4: [160, 270] } } } }) })); await o.ac(); const { p } = o; await p.waitForSelector('.kapak .tile[data-tk]'); await p.waitForTimeout(1500);
    await p.evaluate(() => localStorage.setItem('ktp.lv', '{"kutuphane":{"v":"kapak"},"film":{"v":"izgara"},"muzik":{"v":"izgara"}}'));
    const olc = () => p.$$eval('#main .grid .card[data-rid]', L => L.map(e => { const c = e.querySelector('.im,.kcov'); return { id: e.dataset.rid, w: e.offsetWidth, k: c.offsetHeight / c.offsetWidth, kh: c.offsetHeight, y: e.querySelector('.bd').offsetHeight, h: e.offsetHeight } })), yakin = (a, b, f = 2) => Math.abs(a - b) <= f;
    const cek = async (ken, dx, dy) => { await p.mouse.move(3, 3); await p.waitForTimeout(150); const c = p.locator('#main .grid .card[data-rid]').first(); await c.scrollIntoViewIfNeeded(); await c.locator('.bd').hover({ position: { x: 20, y: 8 } }); await p.waitForTimeout(200); const q = await p.locator('#okTut .aklk-' + ken).boundingBox(), x = q.x + q.width / 2, y = q.y + q.height / 2; await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + dx, y + dy, { steps: 5 }); await p.mouse.up(); await p.waitForTimeout(400); return olc() };
    for (const sec of ['kutuphane', 'film', 'muzik']) {
      await o.e('V.sel=new Set();go(a[0]);V.cat="c-"+a[0]+"0";render()', sec); await p.waitForSelector('#main .grid .card[data-rid]'); await o.otur(); const A = await olc(), ad = sec + ': ', oran = sec === 'kutuphane' ? 4 / 3 : 1.5;
      iste(A.every(x => yakin(x.k, oran, .02)), ad + 'kapak baştan oransız ' + JSON.stringify(A));
      const B = await cek('s', 0, -40); iste(yakin(B[0].y, A[0].y - 40) && yakin(B[0].h, A[0].h - 40, 3), ad + 'yazı küçülmedi ' + JSON.stringify([A[0], B[0]])); iste(B.every((x, n) => yakin(x.kh, A[n].kh) && x.w === A[n].w), ad + 'kapak değişti ' + JSON.stringify([A, B])); if (sec === 'film') iste(B.every(x => x.y === B[0].y), ad + 'afişler ayrıldı');
      await o.e('await geriAl()'); await p.waitForTimeout(300); iste((await olc()).every((x, n) => yakin(x.y, A[n].y) && yakin(x.kh, A[n].kh)), ad + 'geri alınmadı');
      await o.e('V.sel=new Set([...document.querySelectorAll("#main .grid .card[data-rid]")].map(e=>e.dataset.rid));selBoya()'); const C = await cek('s', 0, -500); iste(C.every(x => x.y === 24 && yakin(x.k, oran, .02)), ad + 'seçililer eşitlenmedi ' + JSON.stringify(C));
      const D = await cek('se', 40, 10); iste(D.every(x => x.w > C[0].w + 10 && yakin(x.k, oran, .02) && x.y === 24), ad + 'köşe kapağın oranını bozdu ' + JSON.stringify(D));
      await o.e('V.sel=new Set();render()'); await p.waitForTimeout(300); iste((await olc()).every(x => x.y === 24 && yakin(x.k, oran, .02)), ad + 'yeniden çizince kalmadı');
    }
  },
  'biçim: boşluğa tek tık paneli ve açık renk seçiciyi kapatır': async o => {
    await kur(o); for (const T of TUR) for (const renk of [0, 1]) {
      await git(o, T[1], T[2]); await o.e('bicimAc([a[0]]);if(a[1]){document.querySelector(".bpan [data-bsek=cizgi]").click();document.querySelector(".bpan [data-brk=kb]").click()}', await anahtar(o, T), renk); await o.p.waitForTimeout(200);
      const N = await o.e('for(let y=innerHeight-30;y>70;y-=12)for(let x=6;x<innerWidth-30;x+=30){const t=document.elementFromPoint(x,y);if(t&&bosMu(t))return [x,y]}'); iste(N, T[0] + ': boş yer yok'); await o.p.mouse.click(...N); await o.p.waitForTimeout(150); iste(!await o.p.$('.bpan,.rks2'), T[0] + ': kapanmadı' + (renk ? ' (renk seçici açık)' : ''));
    }
  },
  'biçim: uygulamanın adında yazı tipi üstünde durunca önizlenir, tıklayınca kalır': async o => {
    await o.koy(dosyalar(veri(), { [V + 'meta.json']: JSON.stringify({ gorunum: { par: { 'us:ad': { yf: 'Georgia, serif' } } } }) })); await o.ac(); const { p } = o; await p.waitForTimeout(1500);
    const ad = () => p.evaluate(() => { const e = document.querySelector('header.top a.home'), c = getComputedStyle(e); return [e.textContent, c.fontFamily, c.fontStyle].join('|') }), ust = async q => { await p.hover(q); await p.waitForTimeout(800) }, cek = async () => { await p.mouse.move(3, 700); await p.waitForTimeout(150) };
    const g0 = await ad(); iste(/Georgia/.test(g0), 'panelde verilen yazı tipi yok: ' + g0); await o.e('adDlg()'); await p.click('.addlg .osel');
    iste(await p.locator('.olist .oi').count() > 50, 'yazı tipi listesi açılmadı'); iste(await p.locator('.olist .oi[style]').count() < 30, 'görünmeyen yazı tipleri de yüklendi'); await p.fill('.olist .oara', 'amiri');
    await ust('.olist .oi:not([hidden])'); iste(/Amiri/.test(await ad()), 'yazı tipi önizlenmedi'); await cek(); iste(await ad() === g0, 'önizleme geri alınmadı'); await p.click('.olist .oi:not([hidden])');
    await ust('[data-adsec=Bostan]'); iste(/^Bostan/.test(await ad()), 'ad önizlenmedi'); await cek(); iste(/^Analecta/.test(await ad()), 'ad geri dönmedi'); await p.click('[data-adsec=Bostan]'); await p.click('[data-adt=i]');
    await o.e('OV.innerHTML="";go("dil")'); await p.waitForTimeout(1200); await p.reload(); await p.waitForTimeout(2000); const g1 = await ad(); iste(/^Bostan\|Amiri.*italic$/.test(g1), 'seçilen ad ve yazı kalmadı: ' + g1);
  },
  'biçim: görünüş, tema ve fonla eşitle seçenekleri önizlenir, çekilince geri döner': async o => {
    await kur(o); const { p } = o, G = () => o.e('return JSON.stringify([gorM(),meta("tema")||{}])');
    for (const [ac, q] of [['gorDlg()', '.gorp [data-gp="2"]'], ['0', '.gorp [data-gkw="3"]'], ['0', '.gorp [data-gyt=yk]'], ['OV.innerHTML="";temaPan()', '#tmPan [data-tmh="2"]'], ['document.getElementById("tmPan").remove();neyeUygula(300,300,["t:"+document.querySelector(".kapak .tile[data-tk]").dataset.tk])', '#sagMenu [data-onzm]']]) {
      await o.e(ac); await p.waitForTimeout(250); const g = await G(); await p.hover(q); await p.waitForTimeout(800); iste(await G() !== g, q + ': önizlenmedi'); await p.mouse.move(3, 700); await p.waitForTimeout(150); iste(await G() === g, q + ': geri dönmedi');
    }
    await p.mouse.click(3, 700); await o.e('go("dil")'); await p.waitForTimeout(400); await o.e('bicimAc(["dl:k-en"])'); const s = await o.e('const x=document.querySelector(".bpan [data-bkap]");olistAc(x,x.nextElementSibling);return V.bKap'); await p.locator('.olist .oi').last().hover(); await p.waitForTimeout(800); iste(await o.e('return V.bKap') === s, 'neye uygula, üstünde durunca değişti');
  },
  'biçim: slaytta yazı tipi üstünde durmak sunumu değiştirmez': async o => {
    await kur(o); const { p } = o; await o.e('await snYeni()'); await p.waitForTimeout(900); await o.e('snS().O.filter(x=>x.k==="k").forEach(x=>x.m="Başlık");SN.sec=new Set([snS().O[0].id]);snBit()'); await p.waitForTimeout(1200);
    const J = () => o.e('return JSON.stringify(SN.sn)'), g = await J(); await p.click('[data-nf=font]+.osel'); await p.locator('.olist .oi:not(.on)').first().hover(); await p.waitForTimeout(800); iste(await J() !== g, 'önizlenmedi'); await p.mouse.move(700, 700); await p.waitForTimeout(1200); iste(await J() === g && await o.e('return JSON.stringify(S.items.get(SN.id).sn)') === g, 'sunum değişti');
  },
  'biçim: mekan ve tür yuvarlağının dış çemberi, boşluğu, iç çemberi, içi, logosu, şekli ve yazısı ayrı ayrı; Çerçeve yok; geri al': async o => {
    await kur(o, { gitgel: { kh: 1, stl: 1, ts: 1 } }); const { p } = o; await git(o, 'gitgel', '#main .card.krd');
    for (const [ad, k, dis, ic, yazi] of [['mekan', 'kr:gitgel', '.card.krd .krc', '', '.card.krd .lnk b'], ['tür', 'c:c-gitgel0', '.kyt[data-akl=c-gitgel0] .kyr', '.kyi', '.kyt[data-akl=c-gitgel0] b']]) {
      const ol = () => p.evaluate(([dis, ic, yazi]) => { const D = document.querySelector('#main ' + dis), c = getComputedStyle(D), i = ic ? getComputedStyle(D.querySelector(ic)) : getComputedStyle(D, '::before'), s = D.querySelector('svg'), y = getComputedStyle(document.querySelector('#main ' + yazi)); return { kal: c.borderTopWidth, renk: c.borderTopColor, bos: c.paddingTop, ic: i.backgroundColor, icC: getComputedStyle(ic ? D.querySelector(ic) : D, '::after').boxShadow, logo: getComputedStyle(s).color, boy: s.getBoundingClientRect().width / D.clientWidth, yf: y.fontFamily, yr: y.color, yk: y.fontWeight, kose: c.borderTopLeftRadius } }, [dis, ic, yazi]);
      await o.e('await parYaz([a[0]],{kb:"#ff0000",kw:3,cbo:5,ic:"#00aa00",icw:2,kk:"#2244aa",lgr:"#ffee00",lgb:90,yf:"Georgia",yr:"#aa0000",yk:1,am:"kare"},"yerine")', k); await p.waitForTimeout(250); const r = await ol();
      iste(r.kal === '3px' && r.renk === 'rgb(255, 0, 0)' && r.bos === '5px' && r.ic === 'rgb(34, 68, 170)' && /0, 170, 0/.test(r.icC) && r.logo === 'rgb(255, 238, 0)' && r.boy > .7 && /Georgia/.test(r.yf) && r.yr === 'rgb(170, 0, 0)' && r.yk === '700' && r.kose === '0px', ad + ': ' + JSON.stringify(r));
      await o.e('bicimAc([a[0]]);document.querySelector(".bpan [data-bsek=cizgi]").click()', k); await p.click('.bpan [data-bsay=cizgi] [data-bb=kw][data-v="0"]'); await p.mouse.move(400, 800); await p.waitForTimeout(250);
      iste(await o.e('return krMi(a[0])?krBic(a[0]).kw===0:gorM().par[a[0]].kw===0', k) && await p.evaluate(d => { const c = getComputedStyle(document.querySelector('#main ' + d)); return c.borderTopWidth === '0px' || /rgba\(0, 0, 0, 0\)/.test(c.borderTopColor) }, dis), ad + ': Çerçeve yok uygulanmadı');
      await o.e('bicimKapa();await geriAl()'); await p.waitForTimeout(250); iste((await ol()).kal === '3px', ad + ': geri alma çerçeveyi getirmedi'); await o.e('await parYaz([a[0]],{},"sil")', k);
    }
  },
  'biçim: hızlı yol sayfayı baştan kurmadan aynı sonucu verir': async o => {
    await kur(o, { gitgel: { kh: 1, stl: 1, ts: 1 } }); const { p } = o, B = [{ kk: '#2244aa' }, { kb: '#ff0000', kw: 4, cbo: 3 }, { am: 'altigen', gl: 2 }, { is: 120, lgb: 80, yb: 130 }, { ya: 'end', ba: 'start', uk: '#ffcc00' }, { op: 50, kd: 'puantiye' }, { sk: 'kare' }];
    const al = () => p.evaluate(() => [...document.querySelectorAll('#main :is(.card,.krc,.im,.gtr,.kyt,.kyr,.kyi,.gsy,[data-bk],ul.l>li)')].map(e => [...e.classList].sort().join(' ') + '|' + (e.getAttribute('style') || '').replace(/--ara:[^;]*;?/g, '').replace(/;?\s*$/, '')).join('\n'));
    for (const [sec, k, sel] of [['gitgel', 'kr:gitgel', '.card.krd'], ['gitgel', 'c:c-gitgel0', '.kyt'], ['kutuphane', 'c:c-kutuphane0', '.kyt'], ['film', 'kr:film', '.card'], ['hafiz', 'hz:1', '[data-bk="hz:1"]']]) {
      if (sec === 'film') await p.evaluate(() => localStorage.setItem('ktp.lv', '{"film":{"v":"izgara"}}')); await git(o, sec, '#main ' + sel);
      for (const b of B) { await o.e('await parYaz([a[0]],a[1],"yerine")', k, b); await p.waitForTimeout(120); const h = await al(); await o.e('render()'); await p.waitForTimeout(120); const t = await al(); if (h !== t) { const x = h.split('\n'), y = t.split('\n'), i = x.findIndex((q, j) => q !== y[j]); throw new Error(`${sec} ${k} ${JSON.stringify(b)}: ${x[i]} ### ${y[i]}`) } }
      if (sec !== 'hafiz') { const ayni = await o.e('await parYaz([a[0]],{op:90},"yerine");const e=document.querySelector("#main "+a[1]);await parYaz([a[0]],{kk:"#118833"},"yerine");return e.isConnected', k, sel); iste(ayni, sec + ': renk değişince sayfa baştan kuruldu') } await o.e('await parYaz([a[0]],{},"sil")', k);
    }
  },
  'biçim: liste görünümünde de sağ tık > Düzenle paneli açar, satırlara topluca ve tek tek uygulanır': async o => {
    await kur(o, { gitgel: { kh: 1, stl: 1, ts: 1 } }); const { p } = o; for (const [sec, v] of [['gitgel', 'liste'], ['film', 'liste'], ['film', 'kliste'], ['muzik', 'liste'], ['iktibas', 'liste'], ['not', 'liste']]) {
      await o.e('const q=lvAll();q[a[0]]={...(q[a[0]]||{}),v:a[1]};localStorage.setItem(LVK,JSON.stringify(q));go(a[0]);V.cat=null;render()', sec, v); const S = '#main ul.l>li[data-rid]'; await p.waitForSelector(S); await p.waitForTimeout(300);
      await p.locator(S).first().click({ button: 'right', position: { x: 150, y: 8 } }); await p.locator('#sagMenu button', { hasText: /^Düzenle/ }).first().click(); await p.waitForSelector('.bpan'); iste(/^li:/.test(await o.e('return V.bHedef[0]')), sec + ' ' + v + ': panel seçilen satır için açılmadı'); await kimSec(p, 'lr:' + sec); iste(/satırlar$/.test(await p.innerText('.bpan .bph')), sec + ': bütün satırlar seçilmedi');
      await o.e('await parYaz(["lr:"+a[0]],{kk:"#2244aa",kb:"#ff0000",kw:2,br:"#ffee00"})', sec); const C = () => p.evaluate(S => [...document.querySelectorAll(S)].map(e => { const c = getComputedStyle(e); return c.backgroundColor + c.borderTopWidth }), S);
      let R = await C(); iste(R.length > 1 && R.every(x => x === 'rgb(34, 68, 170)2px'), sec + ' ' + v + ': hepsine geçmedi ' + R[0]); await kimSec(p, 'i'); const k = await o.e('return V.bHedef[0]'); iste(/^li:/.test(k), 'tek satıra geçmedi');
      await o.e('await parYaz([a[0]],{kk:"#118833"});bicimKapa()', k); R = await C(); iste(R.filter(x => x.startsWith('rgb(17, 136, 51)')).length === 1, sec + ': tek satır ayrılmadı'); await o.e('S.meta.set("gorunum",{...gorM(),par:{}});render()');
    }
  },
  'biçim: maddeye tıklayınca hiçbir listede düzenleme paneli açılmaz; Eylem ayrıntısı yalnız sağ tık > Düzenle ile': async o => {
    await kur(o); const { p } = o, ac = () => p.evaluate(() => document.querySelectorAll('.bpan,.sdp').length), S = '.eyl[data-eyl=alc] .eyt .tt';
    await o.e('go("eylem");await eySave([...eyL(),{id:"alc",ad:"Alacaklar",tur:"liste",x:0,y:0,w:30,h:50,sab:1}]);for(const t of ["Kalem","Defter"])await saveItem({id:"al"+t,s:"eylem",t,f:{liste:"alc"},c:Date.now()});sdGec("alc")');
    for (const sade of [1, 0]) {
      await o.e('S.meta.set("eylem",{...meta("eylem"),sade:a[0]});render()', sade); await p.waitForSelector(S); await p.waitForTimeout(400);
      for (const n of [0, 1]) { await p.locator(S).nth(n).click(); await p.waitForTimeout(300); iste(await ac() === 0, 'sade ' + sade + ': tıklayınca panel açıldı'); iste(await p.locator(S).nth(n).evaluate(e => e === document.activeElement), 'madde yazılamıyor') }
      if (!sade) continue; const duz = async () => { await p.locator(S).first().click({ button: 'right' }); await p.locator('#sagMenu button', { hasText: /^Düzenle/ }).first().click(); await p.waitForSelector('.sdp') };
      await duz(); await p.fill('.sdp .sdu textarea', 'Kurşun kalem'); await p.locator(S).nth(1).click(); await p.waitForTimeout(400); iste(await ac() === 0, 'başka maddeye tıklayınca panel kapanmadı'); iste(await o.e('return [...S.items.values()].some(i=>i.t==="Kurşun kalem")'), 'panelde yazılan kaydolmadı');
      await duz(); await p.locator('.sdp [data-sdr=son]').click(); await p.waitForSelector('#sagMenu'); iste(await ac() === 1, 'paneldeki düğme paneli kapattı'); await p.keyboard.press('Escape'); await p.locator('.eyc.sade .eyb').first().click({ position: { x: 200, y: 3 } }).catch(() => {}); await o.e('sdKapa()');
    }
    for (const sec of ['film', 'not', 'iktibas', 'muzik', 'gitgel']) {
      await o.e('const q=lvAll();q[a[0]]={...(q[a[0]]||{}),v:"liste"};localStorage.setItem(LVK,JSON.stringify(q));go(a[0]);V.cat=null;render()', sec); const L = '#main ul.l>li[data-rid]'; await p.waitForSelector(L); await p.waitForTimeout(300);
      await p.locator(L).first().click({ position: { x: 150, y: 8 } }); await p.waitForTimeout(400); iste(await ac() === 0, sec + ': satıra tıklayınca panel açıldı'); await o.e('OV.innerHTML=""')
    }
  },
  'biçim: kategoriler her bölümde düğme, yuvarlak, kutu, liste olur; yuvarlakta şekil ve renk uygulanır, geri alınır': async o => {
    await kur(o, { gitgel: { kh: 1, stl: 1, ts: 1 }, altkl: { 'muzik|': { yuv: 0 }, 'film|': { yuv: 0 }, 'not|': { yuv: 0 } } }); const { p } = o; for (const sec of ['film', 'muzik', 'not']) {
      await o.e('go(a[0]);V.cat=null;render()', sec); const K = q => `#main ${q}[data-${q === '.chip' ? 'cat' : 'akl'}="c-${sec}0"]`; await p.waitForSelector(K('.chip')); await p.waitForTimeout(300);
      await p.locator(K('.chip')).first().click({ button: 'right' }); await p.locator('#sagMenu button', { hasText: /^Düzenle/ }).first().click(); await p.click('.bpan [data-bsek=sekil]');
      const sec2 = async (q, S) => { await p.click(`.bpan [data-akg=${q}]`); await p.mouse.move(400, 800); if (S) await p.waitForSelector(S); await p.waitForTimeout(250); iste(await p.locator(`.bpan [data-akg=${q}].on`).count() === 1, sec + ' ' + q + ': düğme seçili değil') };
      await sec2('kut', K('.aklt:not(.kyt)')); if (sec === 'not') iste(await p.locator('.bpan [data-akg=lst]').count() === 0, 'not: liste seçeneği görünüyor'); else { await sec2('lst'); iste(await p.locator(K('.aklt') + ',' + K('.chip')).count() === 0, sec + ': liste olmadı') } await sec2('yuv', K('.kyt'));
      await p.click('.bpan .bskl [data-bb=am][data-v=kemer]'); await p.mouse.move(400, 800); await o.e('await parYaz([a[0]],{kk:"#2244aa"})', 'c:c-' + sec + '0'); await p.waitForTimeout(250);
      const r = await p.evaluate(S => { const e = document.querySelector(S); return [getComputedStyle(e.querySelector('.kyr')).borderRadius, getComputedStyle(e.querySelector('.kyi')).backgroundColor].join('|') }, K('.kyt')); iste(/50% 50% 6% 6%.*\|rgb\(34, 68, 170\)/.test(r), sec + ': şekil yahut renk geçmedi ' + r);
      await o.e('bicimKapa()'); await p.locator(K('.kyt') + ' .kyb').click(); iste(await o.e('return V.cat') === 'c-' + sec + '0', sec + ': yuvarlak klasörü açmadı'); await o.e('V.cat=null;render();for(let i=0;i<3;i++)await geriAl()'); await p.waitForTimeout(250); iste(await p.locator(K('.kyt')).count() === 0, sec + ': geri alınmadı')
    }
  },
  'biçim: kategorinin hepsi seçilince yalnız o kategori, bölümün hepsi seçilince hepsi boyanır; kart ve satırda; geri alınır': async o => {
    await kur(o, { gitgel: { kh: 1, stl: 1, ts: 1 } }); const { p } = o;
    for (const [sec, v] of [['gitgel', 'izgara'], ['gitgel', 'liste'], ['kutuphane', 'izgara'], ['film', 'izgara'], ['muzik', 'izgara'], ['muzik', 'liste']]) {
      const ad = sec + ' ' + v, K = `c-${sec}0`, L = `c-${sec}1`, a = v === 'liste' ? 'l' : 'k', S = a === 'l' ? '#main ul.l>li[data-rid]' : '#main .grid .card[data-rid]';
      await o.e('S.meta.set("gorunum",{...gorM(),par:{}});V.sel=new Set();const q=lvAll();q[a[0]]={...(q[a[0]]||{}),v:a[1]};localStorage.setItem(LVK,JSON.stringify(q));go(a[0])', sec, v); await p.waitForTimeout(300);
      /* Kütüphane kökünde kitap görünmez: orada hepsi, bir kategori açıkken seçilir */ const ac = async (cat, tum) => { await o.e('bicimKapa();V.cat=a[0];V.sel=new Set();render()', cat); await p.waitForSelector(S); await p.waitForTimeout(250); await o.e('V.sel=new Set(items(V.sec).filter(i=>a[0]||!V.cat||kd(i,desc(V.cat))).map(i=>i.id));selBoya()', tum); await p.locator(S).first().click({ button: 'right', position: a === 'l' ? { x: 150, y: 8 } : { x: 40, y: 40 } }); await p.locator('#sagMenu button', { hasText: /^Düzenle/ }).first().click(); await p.waitForSelector('.bpan [data-krkim]', { state: 'attached' }); return o.e('return V.bHedef.join()') };
      const boya = (k, kk) => o.e('await parYaz([a[0]],{kk:a[1],kw:2,kb:a[1]})', k, kk), renk = () => o.e('return items(V.sec).map(i=>[i.cat,krBic(a[0]+"i:"+i.id).kk||"",document.querySelector(a[1]+`[data-rid="${i.id}"]`)?.getAttribute("style")||""])', a, S.replace('[data-rid]', ''));
      let k = await ac(K); iste(k === a + 't:' + K, ad + ': kategorinin hepsi seçiliyken hedef ' + k.slice(0, 60)); await boya(k, '#2244aa'); k = await ac(L); await boya(k, '#aa2244');
      await o.e('bicimKapa();V.cat=null;V.sel=new Set();render()'); await p.waitForTimeout(250); let R = await renk(); iste(R.some(x => x[0] === K) && R.every(x => x[1] === (x[0] === K ? '#2244aa' : x[0] === L ? '#aa2244' : '')), ad + ': renkler türe göre ayrılmadı');
      const g = R.filter(x => x[2] && x[0] === K); iste(!g.length || g.every(x => /34, ?68, ?170|2244aa/i.test(x[2])) || sec === 'gitgel', ad + ': ekranda boyanmadı ' + (g[0] || [])[2]);
      k = await ac(sec === 'kutuphane' ? K : null, 1); iste(k === a + 'r:' + sec, ad + ': hepsi seçiliyken hedef ' + k.slice(0, 60)); await boya(k, '#118833'); R = await renk(); iste(R.every(x => x[1] === '#118833'), ad + ': hepsine geçmedi');
      await o.e('bicimKapa();await geriAl()'); R = await renk(); iste(R.filter(x => x[0] === K).every(x => x[1] === '#2244aa'), ad + ': geri alınmadı');
      await o.e('V.sel=new Set();krAc([items(V.sec).find(i=>i.cat===a[0]).id])', K); iste(/^.i:/.test(await o.e('return V.bHedef[0]')), ad + ': tek kayıt yalnız kendine uygulanmıyor'); await kimSec(p, a + 't:' + K); iste(await o.e('return V.bHedef[0]') === a + 't:' + K, ad + ': türün hepsi seçilemedi'); await o.e('bicimKapa()');
    }
  },
};
