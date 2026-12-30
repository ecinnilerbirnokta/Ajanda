/* Düzenleme paneli hangi parçayı düzenliyor: klasörler topluca seçilince, hiç seçim yokken, panel açıkken seçim yahut sayfa değişince; başlık şeridi yalnız istenince */
const { ornek, dosyalar, iste } = require('./ortak');
const Q = '#main .aklt,#main .aklc>.chip,#main [data-dlk],#main .sbsatir,#main .hifz [data-surah]';
const veri = () => { const O = ornek(40); for (const s of ['film', 'not', 'muzik', 'gitgel', 'site', 'resim']) for (const k of [0, 1]) { O.cats['c-' + s + k] = { s, name: 'Klasör ' + s + k, parent: null, o: k, _u: 1 }; for (const j of [0, 1]) O.cats[`c-${s}${k}-${j}`] = { s, name: `Alt ${s} ${k}${j}`, parent: 'c-' + s + k, o: j, _u: 1 } } return O };
const kur = async o => { await o.koy(dosyalar(veri())); await o.ac(); await o.p.waitForSelector('.kapak .tile[data-tk]'); await o.p.waitForTimeout(1500); await o.otur() };
const git = async (o, sec, cat) => { await o.e('bicimKapa();V.asec=new Set;V.xsec=new Set;V.sel=new Set;S.meta.set("gorunum",{...gorM(),par:{}});V.cat=null;V.dk="";V.dn=null;V.surah=null;go(a[0]);V.cat=a[1];render()', sec, cat || null); await o.p.waitForSelector(Q); await o.otur(); await o.p.waitForTimeout(200) };
const bosDuz = async o => { const N = await o.e('for(let y=innerHeight-30;y>70;y-=12)for(let x=6;x<innerWidth-30;x+=30){const t=document.elementFromPoint(x,y);if(t&&bosMu(t))return [x,y]}'); iste(N, 'boş yer yok'); await o.p.mouse.click(...N, { button: 'right' }); await o.p.locator('#sagMenu button', { hasText: /^Düzenle/ }).first().click(); await o.p.waitForSelector('.bpan') };
const cer = async o => { await o.p.click('.bpan [data-bsek=cizgi]'); await o.p.fill('.bpan [data-bsay=cizgi] [data-dk=kw] input[type=text]', '5'); await o.p.keyboard.press('Enter'); await o.p.waitForTimeout(350); return o.p.evaluate(Q => { const L = [...document.querySelectorAll(Q)].map(e => [e, ...e.querySelectorAll('.tile,.kyr')].map(x => getComputedStyle(x)).some(c => c.borderTopWidth === '5px' && c.borderTopStyle !== 'none' || c.paddingTop === '5px')), b = document.querySelector('#main h2[data-kimh]'); return { n: L.length, v: L.filter(Boolean).length, bas: b ? getComputedStyle(b).borderTopWidth : '' } }, Q) };
const YER = [['dil'], ['site'], ['site', 'c-site0'], ['hafiz'], ['not'], ['not', 'c-not0'], ['film'], ['film', 'c-film0'], ['muzik', 'c-muzik0'], ['gitgel'], ['resim', 'c-resim0'], ['kutuphane'], ['yazi']];
const V1 = O => O.v === O.n && O.n && O.bas !== '5px';
module.exports = {
  'panel: hepsi seçiliyken boş yere sağ tık > Düzenle bütün klasörlere uygular, başlık şeridine değil': async o => {
    await kur(o); for (const [sec, cat] of YER) { if (sec === 'yazi') await o.e('for(const n of [0,1])await saveCat({id:"c-yazi"+n,s:"yazi",name:"Yazı "+n,parent:null,o:n})'); await git(o, sec, cat); await o.p.locator(Q).first().hover(); await o.p.keyboard.press('Control+a'); await bosDuz(o); const R = await cer(o); iste(V1(R), `${sec} ${cat || ''}: ` + JSON.stringify(R)) }
  },
  'panel: seçim yokken sayfanın klasörleri, listeden başlık şeridi seçilince yalnız o; geri alınır': async o => {
    await kur(o); for (const [sec, cat] of [['dil'], ['film'], ['gitgel', 'c-gitgel0']]) {
      await git(o, sec, cat); await bosDuz(o); let R = await cer(o); iste(V1(R), sec + ': ' + JSON.stringify(R)); await o.e('await geriAl()'); await o.p.waitForTimeout(250);
      await o.p.$eval('.bpan [data-bgrup]', e => { e.value = [...e.options].find(x => x.text === 'Başlık şeridi').value; e.dispatchEvent(new Event('change', { bubbles: true })) }); iste(await o.e('return V.bHedef.join()') === 'bs:' + sec, sec + ': başlığa geçmedi'); R = await cer(o); iste(R.v === 0 && R.bas === '5px', sec + ' başlık: ' + JSON.stringify(R))
    }
  },
  'panel: açıkken Ctrl+A yahut Ctrl+tık yapılınca ve başka klasöre girilince hedef de değişir': async o => {
    await kur(o); const { p } = o, H = () => o.e('return V.bHedef'); for (const [sec, n] of [['dil', 'dl:'], ['not', 'c:'], ['gitgel', 'c:'], ['hafiz', 'hz:']]) {
      await git(o, sec); await o.e('secBasDuz()'); const say = await p.locator(Q).count(); await p.locator(Q).first().hover(); await p.keyboard.press('Control+a'); await p.waitForTimeout(250); let h = await H(); iste(h.length === say && h.every(k => k.startsWith(n)), sec + ': Ctrl+A paneli değiştirmedi ' + h.slice(0, 3)); iste(V1(await cer(o)), sec + ': uygulanmadı');
      await git(o, sec); await o.e('secBasDuz()'); await p.locator(Q).nth(1).click({ modifiers: ['Control'] }); await p.waitForTimeout(250); h = await H(); iste(h.length === 1 && h[0].startsWith(n), sec + ': Ctrl+tık paneli değiştirmedi ' + h)
    }
    await git(o, 'not'); await bosDuz(o); await o.e('V.cat="c-not0";render()'); await p.waitForTimeout(250); iste((await H()).join() === 'c:c-not0-0,c:c-not0-1', 'alt klasöre girince eski hedefte kaldı ' + await H())
  },
  'panel: renk kutusuna gerçek tıkla seçilen çerçeve, dolgu ve yazı rengi her tür klasörde görünür': async o => {
    await kur(o); const { p } = o; for (const sec of ['dil', 'not', 'gitgel', 'hafiz', 'home']) {
      if (sec === 'home') { await o.e('bicimKapa();V.asec=new Set;V.xsec=new Set;S.meta.set("gorunum",{...gorM(),par:{}});go("home")'); await p.waitForSelector('.kapak .tile[data-tk]'); await o.otur() } else await git(o, sec);
      await o.e('bicimAc(panHedef())'); const H = await o.e('return V.bHedef'); iste(H.length > 1, sec + ': hedef tek');
      for (const [sek, key] of [['cizgi', 'kb'], ['dolgu', 'kk'], ['yazi', 'yr']]) {
        await p.click(`.bpan [data-bsek=${sek}]`); await p.locator(`.bpan [data-bsay=${sek}] [data-brk=${key}]`).click({ timeout: 4000 }); const g = p.locator('.rks2 .rgrp[data-rg=hazir]'); if (!await g.evaluate(e => e.open)) await g.locator('summary').click(); await p.locator('.rks2 .rhaz [data-rk]').nth(70).click({ timeout: 4000 }); await p.waitForTimeout(200); await p.click('.rks2 [data-rkok]');
        const D = await o.e('return a[0].map(k=>(gorM().par[k]||{})[a[1]]||"")', H, key), P = await o.e('return JSON.stringify(gorM().par)'); iste(D.every(x => /^#/.test(x) && x === D[0]) && !P.includes('undefined'), `${sec} ${key}: ` + P.slice(0, 300))
      }
    }
  },
  'panel: köşeli ve yuvarlak şekilde klasör yazısı şeklin içinde kalır, boy değişince de': async o => {
    await kur(o); const { p } = o; for (const sec of ['home', 'dil', 'hafiz', 'not', 'film']) for (const sk of ['besgen', 'altigen', 'sekizgen', 'daire', 'oval']) {
      await o.e('bicimKapa();V.asec=new Set;V.xsec=new Set;S.meta.set("gorunum",{...gorM(),par:{}});V.cat=null;V.dk="";V.surah=null;go(a[0])', sec); await p.waitForSelector(sec === 'home' ? '.kapak .tile[data-tk]' : Q); await p.waitForTimeout(150);
      await o.e('await parYaz((a[0]==="home"?turHepsi("t:x"):panHedef()).slice(0,12),{sk:a[1],kb:"#1155cc",kw:4})', sec, sk); await p.waitForTimeout(350);
      const olc = () => p.evaluate(sk => { const P = { besgen: [[50, 0], [100, 36], [81, 100], [19, 100], [0, 36]], altigen: [[25, 0], [75, 0], [100, 50], [75, 100], [25, 100], [0, 50]], sekizgen: [[30, 0], [70, 0], [100, 30], [100, 70], [70, 100], [30, 100], [0, 70], [0, 30]] }[sk], D = []; let n = 0;
        for (const e of document.querySelectorAll('#main [data-ssk]')) { n++; const R = e.getBoundingClientRect(), ic = (x, y) => { if (P) { const u = (x - R.left) / R.width * 100, v = (y - R.top) / R.height * 100; return P.every(([a, b], i) => { const [c, d] = P[(i + 1) % P.length]; return (c - a) * (v - b) - (d - b) * (u - a) >= -60 }) } const rx = sk === 'daire' ? Math.min(R.width, R.height) / 2 : R.width / 2, ry = sk === 'daire' ? rx : R.height / 2; return ((x - R.left - R.width / 2) / rx) ** 2 + ((y - R.top - R.height / 2) / ry) ** 2 <= 1.04 };
          const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const r = document.createRange(); if (!w.currentNode.data.trim()) continue; r.selectNodeContents(w.currentNode); for (const q of r.getClientRects()) if (q.width > 1 && ![[q.left, q.top + q.height * .2], [q.right, q.top + q.height * .2], [q.left, q.bottom - q.height * .2], [q.right, q.bottom - q.height * .2]].every(c => ic(...c))) { D.push(w.currentNode.data.trim()); break } } } return { n, D } }, sk);
      const T = await olc(), g0 = p.viewportSize(); await p.setViewportSize({ width: 1000, height: 640 }); await p.waitForTimeout(350); const K = await olc(); await p.setViewportSize(g0); for (const [ad, t] of [['', T], [' dar', K]]) iste(t.n > 1 && !t.D.length, `${sec} ${sk}${ad}: ` + JSON.stringify(t).slice(0, 300))
    }
  }
};
