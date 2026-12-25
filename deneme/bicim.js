/* Düzenleme paneli her klasör ve kutuda aynı mı: yazının ve adın dokuz yeri, çerçeve, neye uygula, boşluğa tıklayınca kapanma */
const { ornek, dosyalar, iste, bugun, V } = require('./ortak');
const veri = () => { const O = ornek(40); for (const k of [0, 1, 2]) O.cats['c-gitgel' + k] = { s: 'gitgel', name: 'Tür ' + k, parent: null, o: k, _u: 1 }; for (let i = 0; i < 4; i++) { O.items['g' + i] = { s: 'gitgel', t: 'Mekan ' + i, cat: 'c-gitgel' + i % 2, f: { il: 'İstanbul' }, c: 1, u: 1, _u: 1 }; O.items['e' + i] = { s: 'eylem', t: 'İş ' + i, f: { tarih: bugun() }, c: 1, u: 1, _u: 1 } } return O };
const kur = async o => { await o.koy(dosyalar(veri(), { [V + 'meta.json']: JSON.stringify({ altkl: { 'not|': { kut: 1 } } }) })); await o.ac(); await o.p.waitForSelector('.kapak .tile[data-tk]'); await o.p.waitForTimeout(1500) };
/* [ad, bölüm, seçici, anahtar öneki, dataset adı, ad öğesi, dikey ölçülür] */
const TUR = [['Kapak klasörü', 'home', '.kapak .tile[data-tk]', 't:', 'tk', 'b'], ['alt klasör kutusu', 'not', '#main .aklt', 'c:', 'akl', 'b'], ['küçük klasör düğmesi', 'muzik', '#main .aklc>.chip', 'c:', 'cat', '.cad'], ['yuvarlak', 'gitgel', '#main .kyt', 'c:', 'akl', 'b'],
  ['dil klasörü', 'dil', '#main [data-dlk]', '', 'bk', 'b'], ['sure', 'hafiz', '#main [data-bk^="hz:"]', '', 'bk', 'b'], ['Siteler satırı', 'site', '#main [data-bk^="sb:"]', '', 'bk', '.sbad']];
const git = async (o, sec, sel) => { await o.e('V.cat=null;V.dk="";V.dn=null;go(a[0])', sec); await o.p.waitForSelector(sel); await o.p.waitForTimeout(400) };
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
      await o.e('V.cat=null;V.dk="";V.dn=null;go(a[0]);if(a[1]){V.cat="c-gitgel0";render()}', sec, sel.includes('krd')); await p.waitForSelector(sel); await p.waitForTimeout(400); if (sec === 'home') { await o.e('kpSerbesteGec();render()'); await p.waitForSelector('.kpt>.kptk', { state: 'attached' }) } if (sec === 'not') { await o.e('await aklYaz({...aklD(),ks:1},"Taşıma");render()'); await p.waitForSelector('.aklt>.aklk', { state: 'attached' }) } await p.mouse.move(3, 3); await p.waitForTimeout(300);
      const L = p.locator(sel).first(), C = vur ? L.locator(vur).first() : L, bak = () => C.evaluate(e => { const c = getComputedStyle(e); return c.boxShadow + c.transform + c.borderColor }), w = async () => (await C.boundingBox()).width;
      const gor = () => p.evaluate(() => [...document.querySelectorAll('.aklk,.kptk')].filter(x => getComputedStyle(x).opacity > 0).length);
      const v0 = await bak(), w0 = await w(); await C.hover(); await p.waitForTimeout(350); iste(!await gor(), ad + ': kutucuk çıktı'); iste(await bak() !== v0, ad + ': belirginleşmedi');
      const q = await p.locator('#okTut .aklk-se,#main .aklk-se,.kptk-se').first().boundingBox(), x = q.x + 5, y = q.y + 5; await p.mouse.move(x, y); await p.waitForTimeout(300); iste(await p.evaluate(([x, y]) => getComputedStyle(document.elementFromPoint(x, y)).cursor, [x, y]) === 'nwse-resize', ad + ': köşede boyut imleci yok'); if (vur !== '.tile' && vur) iste(await bak() !== v0, ad + ': köşede vurgu söndü');
      await p.mouse.down(); await p.mouse.move(x + 45, y + 45, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(500); await p.mouse.move(3, 3); await p.waitForTimeout(300); iste(await w() > w0 + 10, ad + ': köşeden boyutlanmadı');
      if (sel.includes('krd')) continue; await p.keyboard.press('Escape'); await C.click({ modifiers: ['Control'] }); await p.waitForTimeout(300); iste(await gor() >= 4, ad + ': seçilince kutucuk çıkmadı'); await p.keyboard.press('Escape');
    }
  },
  'biçim: boşluğa tek tık paneli ve açık renk seçiciyi kapatır': async o => {
    await kur(o); for (const T of TUR) for (const renk of [0, 1]) {
      await git(o, T[1], T[2]); await o.e('bicimAc([a[0]]);if(a[1]){document.querySelector(".bpan [data-bsek=cizgi]").click();document.querySelector(".bpan [data-bc=kb]").click()}', await anahtar(o, T), renk); await o.p.waitForTimeout(200);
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
};
