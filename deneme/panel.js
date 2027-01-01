/* Düzenleme paneli hangi parçayı düzenliyor: klasörler topluca seçilince, hiç seçim yokken, panel açıkken seçim yahut sayfa değişince; başlık şeridi yalnız istenince */
const { ornek, dosyalar, iste, V } = require('./ortak');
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
  'gül görünüşü: açılınca düzen gelir, kutu yerleri ve biçimler saklanır, kapanınca aynen döner': async o => {
    const { items, cats } = ornek(); cats['c-alt'] = { s: 'kutuphane', name: 'Alt klasör', parent: 'c-kutuphane0', o: 0, _u: 1 }; items.x0.cat = 'c-alt';
    const duz = { klasor: { x: 0, y: 0, w: 60, h: 90 }, devam: { x: 62, y: 0, w: 30, h: 40 }, etk: { x: 62, y: 45, w: 30, h: 40 }, takvim: { x: 62, y: 45, w: 30, h: 40 } };
    await o.koy(dosyalar({ items, cats }, { [V + 'meta.json']: JSON.stringify({ kapak: { duz, ks: 1, tp: { 'go:film': { x: 5, y: 50, w: 12, h: 15 } }, _u: 1 }, gorunum: { par: { 't:go:film': { kk: '#112233' }, 'c:c-film0': { kk: '#445566' }, 'us:ad': { yr: '#123456' } }, _u: 1 }, uygad: { st: { b: 1 }, _u: 1 }, altkl: { 'kutuphane|': { sira: ['c-kutuphane1', 'c-kutuphane0'] }, _u: 1 } }) }));
    await o.ac(); await o.otur();
    const hal = () => o.e(`const k=meta('kapak'),g=gorM().par||{};return JSON.stringify([k.duz,k.ks,k.tp['go:film'],g['t:go:film'],g['c:c-film0'],g['us:ad'],meta('uygad').st])`), once = await hal();
    /* açılışın bir kerelik işi alt klasörleri köke alır; alt klasör ondan sonra kurulur */await o.e(`await saveCat({...S.cats.get('c-alt'),parent:'c-kutuphane0'})`);
    await o.e(`V.sec='home';await gulYaz(1)`); await o.p.waitForSelector('#main .kapak');
    iste(await o.e(`const g=gorM().par||{};return !g['t:go:film']&&g['c:c-film0'].kk==='#445566'&&!meta('kapak').ks`), 'eski kutu biçimleri kenara alınmadı yahut klasör biçimi silindi');
    iste(await o.e(`const ev=document.querySelector('header.top a.home');return getComputedStyle(ev,'::before').backgroundImage.includes('gul.png')&&getComputedStyle(ev).color==='rgb(122, 6, 28)'&&getComputedStyle(ev).textTransform==='none'&&!document.querySelector('#main .gulsus,#main img[src*="gul.png"]')`), 'gül üst köşede değil yahut ana sayfada kaldı');
    /* ktp-264'te açılmış görünüş bir kez yenilenir: adın eski biçimi kenara alınır, ana sayfa yukarı gelir */await o.e(`const c=x=>JSON.parse(JSON.stringify(x)),G=c(gorM()),K=c(meta('kapak')),m=c(meta('gul'));G.par['us:ad']=m.sak.par['us:ad'];delete m.sak.par['us:ad'];S.meta.set('uygad',{...meta('uygad'),st:m.sak.st});delete m.sak.st;m.v=1;K.duz.klasor={x:12,y:13,w:76,h:53};S.meta.set('gorunum',G);S.meta.set('kapak',K);S.meta.set('gul',m);render()`);
    await o.e(`for(let i=0;i<50&&meta('gul').v!==2;i++)await new Promise(r=>setTimeout(r,50))`); iste(await o.e(`return meta('gul').v===2&&!gorM().par['us:ad']&&meta('gul').sak.par['us:ad'].yr==='#123456'&&meta('kapak').duz.klasor.y===4`), 'eski gül görünüşü yenilenmedi');
    await o.p.click('#main .kapak .tile[data-tk="go:kutuphane"] button.g'); await o.p.waitForSelector('#main .gulh [data-cat="c-kutuphane0"]');
    iste(await o.p.locator('#main .gulk .aklt[data-akl="c-alt"]').count() === 1, 'alt klasör başlığın altında değil');
    await o.p.click('#main .gulk [data-cat="c-alt"]'); await o.p.waitForFunction(() => document.querySelector('#main .gulad')?.textContent === 'Alt klasör');
    iste((await o.p.textContent('#main .gulyol')).replace(/\s+/g, ' ').trim() === 'Kapak » Kütüphane » Klasör kutuphane 0 »', 'yol yanlış: ' + await o.p.textContent('#main .gulyol'));
    await o.p.click('#main .gulyol [data-cat="c-kutuphane0"]'); await o.p.waitForFunction(() => document.querySelector('#main .gulad')?.textContent === 'Klasör kutuphane 0');
    await o.e(`await aklYaz({...aklD(),sira:['c-alt']},'');`); iste(await o.e(`return JSON.stringify(aklM()['kutuphane|'])===JSON.stringify({sira:['c-kutuphane1','c-kutuphane0']})&&!!aklM()['kutuphane|c-kutuphane0|g']`), 'yeni görünüşün yerleşimi eskisine yazıldı');
    await o.e('await gulYaz(0)'); iste(await hal() === once, 'eski görünüş aynen dönmedi');
    iste(await o.p.locator('#main .gulsus,#main .gulyol,#main .gulad,#main .gulk').count() === 0, 'gül düzeninden parça kaldı');
    await o.yaz(); const m = await o.json(V + 'meta.json'); iste(m.gul.a === 0 && m.kapak.ks === 1, 'dosyaya yazılmadı');
  },
  'panel: Gül renkleri her renk seçicide hazır, tıklanınca uygulanır; Tema penceresinde Gül var': async o => {
    await kur(o); const { p } = o; await git(o, 'not'); await o.e('bicimAc(panHedef())'); const H = await o.e('return V.bHedef');
    await p.click('.bpan [data-bsek=dolgu]'); await p.click('.bpan [data-bsay=dolgu] [data-brk=kk]'); iste(await p.locator('.rks2 .rgul [data-rk]').count() === 9, 'renkler eksik');
    await p.click('.rks2 .rgul [data-rk="#900f26"]'); await p.waitForTimeout(200); await p.click('.rks2 [data-rkok]'); const D = await o.e('return a[0].map(k=>(gorM().par[k]||{}).kk)', H); iste(D.length && D.every(x => x === '#900f26'), 'uygulanmadı: ' + D);
    await o.e('bicimKapa();temaPan()'); await p.locator('#tmPan .tmt', { hasText: /^Gül$/ }).click(); await p.waitForTimeout(500); iste(await o.e('return temaA().acc+temaA().bg') === '#900f26#fbf5ee', 'tema uygulanmadı')
  },
  'panel: Yazı ve Ad sekmesinde seçilen renk klasör adında görünür ve orta koyulukta fonda da kalır, tek ve toplu, iki görünüşte': async o => {
    await kur(o); const { p } = o, R = 'rgb(192, 146, 47)'; await o.e('window.__f=setInterval(()=>{FONE="#8f8a80"},5)');
    for (const gul of [0, 1]) { await o.e('await gulYaz(a[0])', gul); for (const sec of ['home', 'not', 'kutuphane']) for (const [sek, key] of [['yazi', 'yr'], ['bas', 'br']]) for (const tek of [1, 0]) {
      await o.e('bicimKapa();V.asec=new Set;V.xsec=new Set;V.ksec=new Set;S.meta.set("gorunum",{...gorM(),par:{}});V.cat=null;go(a[0]);render()', sec); await o.otur(); await p.waitForTimeout(250);
      const H = await o.e('let H=panHedef();if(a[0])H=H.slice(0,1);bicimAc(H);return H', tek), ad = `${gul ? 'gül ' : ''}${sec} ${key} ${H.length}: `; iste(tek || H.length > 1, ad + 'toplu hedef yok'); iste(/^[tc]:/.test(H[0]), ad + 'hedef klasör değil ' + H[0]);
      await p.click(`.bpan [data-bsek=${sek}]`); await p.click(`.bpan [data-bsay=${sek}] [data-brk=${key}]`); await p.click('.rks2 .rgul [data-rk="#c0922f"]'); await p.waitForTimeout(150); await p.click('.rks2 [data-rkok]'); await p.mouse.move(2, 2); await p.waitForTimeout(450);
      const L = await o.e('return a[0].map(k=>{const E=k[0]==="t"?document.querySelector(`.kapak .tile[data-tk="${CSS.escape(k.slice(2))}"]`):bEl(k);return getComputedStyle(E.querySelector("b,.cad")||E).color})', H); iste(L.every(x => x === R), ad + L.filter(x => x !== R)[0])
    } }
  },
  'gül görünüşü: bölümün ilk sayfasındaki başlık ve kutular Ctrl+A ve Ctrl+tık ile seçilir, panel hepsini düzenler': async o => {
    await kur(o); const { p } = o; await o.e('await gulYaz(1)'); await git(o, 'not').catch(() => { }); await p.waitForSelector('#main .gulg [data-gulh]'); await p.hover('#main .gulk .aklt'); await p.keyboard.press('Control+a'); const n = await o.e('return [V.asec.size,document.querySelectorAll("#main .gulg [data-gulh],#main .gulk .aklt").length]'); iste(n[0] === n[1] && n[0] > 2, 'Ctrl+A: ' + n);
    await bosDuz(o); iste((await o.e('return V.bHedef.length')) === n[0], 'panel seçime geçmedi'); await o.e('bicimKapa()'); await p.keyboard.press('Escape'); iste(await o.e('return V.asec.size') === 0, 'Esc bırakmadı');
    await p.click('#main .gulg [data-gulh]', { modifiers: ['Control'] }); await p.click('#main .gulk .aklt', { modifiers: ['Control'] }); iste(await o.e('return V.asec.size===2&&!V.cat') && await p.locator('#main .gulg .ksecili').count() === 2, 'Ctrl+tık seçmedi')
  },
  'panel: köşeli ve yuvarlak şekilde klasör yazısı şeklin içinde kalır, boy değişince de': async o => {
    await kur(o); const { p } = o; for (const sec of ['home', 'dil', 'hafiz', 'not', 'film']) for (const sk of ['besgen', 'altigen', 'sekizgen', 'daire', 'oval']) {
      await o.e('bicimKapa();V.asec=new Set;V.xsec=new Set;S.meta.set("gorunum",{...gorM(),par:{}});S.meta.set("altkl",{"not|":{yuv:0},"film|":{yuv:0}});await saveMeta("altkl",{"not|":{yuv:0},"film|":{yuv:0}});V.cat=null;V.dk="";V.surah=null;go(a[0])', sec); await p.waitForSelector(sec === 'home' ? '.kapak .tile[data-tk]' : Q); await p.waitForTimeout(150);
      await o.e('await parYaz((a[0]==="home"?turHepsi("t:x"):panHedef()).slice(0,12),{sk:a[1],kb:"#1155cc",kw:4})', sec, sk); await p.waitForTimeout(350);
      const olc = () => p.evaluate(sk => { const P = { besgen: [[50, 0], [100, 36], [81, 100], [19, 100], [0, 36]], altigen: [[25, 0], [75, 0], [100, 50], [75, 100], [25, 100], [0, 50]], sekizgen: [[30, 0], [70, 0], [100, 30], [100, 70], [70, 100], [30, 100], [0, 70], [0, 30]] }[sk], D = []; let n = 0;
        for (const e of document.querySelectorAll('#main [data-ssk]')) { n++; const R = e.getBoundingClientRect(), ic = (x, y) => { if (P) { const u = (x - R.left) / R.width * 100, v = (y - R.top) / R.height * 100; return P.every(([a, b], i) => { const [c, d] = P[(i + 1) % P.length]; return (c - a) * (v - b) - (d - b) * (u - a) >= -60 }) } const rx = sk === 'daire' ? Math.min(R.width, R.height) / 2 : R.width / 2, ry = sk === 'daire' ? rx : R.height / 2; return ((x - R.left - R.width / 2) / rx) ** 2 + ((y - R.top - R.height / 2) / ry) ** 2 <= 1.04 };
          const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const r = document.createRange(); if (!w.currentNode.data.trim()) continue; r.selectNodeContents(w.currentNode); for (const q of r.getClientRects()) if (q.width > 1 && ![[q.left, q.top + q.height * .2], [q.right, q.top + q.height * .2], [q.left, q.bottom - q.height * .2], [q.right, q.bottom - q.height * .2]].every(c => ic(...c))) { D.push(w.currentNode.data.trim()); break } } } return { n, D } }, sk);
      const T = await olc(), g0 = p.viewportSize(); await p.setViewportSize({ width: 1000, height: 640 }); await p.waitForTimeout(350); const K = await olc(); await p.setViewportSize(g0); for (const [ad, t] of [['', T], [' dar', K]]) iste(t.n > 1 && !t.D.length, `${sec} ${sk}${ad}: ` + JSON.stringify(t).slice(0, 300))
    }
  },
  'panel: Ad sekmesindeki yatıklık, açı, boy ve efekt topluca uygulanır, ad kutunun dışına taşmaz': async o => {
    await kur(o); const { p } = o, A = '.tile>button.g>b,.dlu b,.row>b,.fl.ck b,.cad,.kyb>b';
    for (const sec of ['home', 'dil', 'not', 'film', 'gitgel', 'hafiz']) {
      if (sec === 'home') { await o.e('S.meta.set("gorunum",{...gorM(),par:{}});go("home")'); await p.waitForSelector('.kapak .tile[data-tk]'); await o.otur() } else await git(o, sec);
      await o.e('bicimAc(panHedef())'); await p.click('.bpan [data-bsek=bas]'); for (const [k, v] of [['as', '12'], ['aa', '-20'], ['ab', '120']]) { await p.fill(`.bpan [data-bsay=bas] [data-dk=${k}] input[type=text]`, v); await p.keyboard.press('Enter'); await p.waitForTimeout(120) }
      await p.$eval('.bpan [data-bs=ae]', e => { e.value = 'golge'; e.dispatchEvent(new Event('change', { bubbles: true })) }); await p.waitForTimeout(450);
      const H = await o.e('return V.bHedef.map(k=>gorM().par[k]||{})'); iste(H.length > 1 && H.every(c => c.as === 12 && c.aa === -20 && c.ab === 120 && c.ae === 'golge'), sec + ': kayıt ' + JSON.stringify(H.slice(0, 2)));
      const R = await p.evaluate(([Q, A]) => [...document.querySelectorAll(Q)].map(e => { const b = e.querySelector(A), c = getComputedStyle(b), r = b.getBoundingClientRect(), k = e.getBoundingClientRect(); return { ad: b.textContent.slice(0, 20), t: c.transform !== 'none' && c.textShadow !== 'none', ic: e.matches('.kyt') || r.left >= k.left - 3 && r.right <= k.right + 3 && r.top >= k.top - 3 && r.bottom <= k.bottom + 3 } }).filter(x => !x.t || !x.ic), ['.kapak .tile[data-tk],' + Q.replace('#main .sbsatir,', ''), A]);
      iste(!R.length, sec + ': ' + JSON.stringify(R.slice(0, 4)))
    }
  },
  'panel: boy değişince yazı ve logo birlikte oranlanır, logo ortada durur, hiçbir şey kesilmez': async o => {
    const O = veri(); for (const id in O.cats) if (/^c-(not|film)\d/.test(id)) O.cats[id].sm = '🕌'; await o.koy(dosyalar(O)); await o.ac(); const { p } = o; await p.waitForSelector('.kapak .tile[data-tk]'); await p.waitForTimeout(1500); await o.otur();
    await o.e('S.meta.set("altkl",{"not|":{yuv:0},"film|":{yuv:0}});await saveMeta("altkl",{"not|":{yuv:0},"film|":{yuv:0}})'); for (const sec of ['dil', 'hafiz', 'not', 'film']) {
      await git(o, sec); if (sec === 'dil') await o.e('await kimKaydet("dk:fa",{sm:"🕌"});render()'); const Y = await o.e('const L=(V.sec==="film"?["c:c-film0","c:c-film1"]:panHedef()).slice(0,4),B=[[130,80],[300,200],[150,210],[230,90]];for(const [i,k] of L.entries()){await bGeoYaz([k],"gw",B[i][0],true);await bGeoYaz([k],"gh",B[i][1],true)}return L.map(k=>k.slice(k.indexOf(":")+1))'); await p.waitForTimeout(500);
      const R = await p.evaluate(Y => Y.map(id => { const e = document.querySelector(`#main [data-akl="${id}"]>.tile,#main .chip[data-cat="${id}"],#main [data-dlk="${id}"],#main [data-surah="${id}"]`), k = e.getBoundingClientRect(), D = [], w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); while (w.nextNode()) { if (!w.currentNode.data.trim()) continue; const r = document.createRange(); r.selectNodeContents(w.currentNode); for (const q of r.getClientRects()) if (q.width > 1 && (q.left < k.left - 1 || q.right > k.right + 1 || q.top < k.top - 3 || q.bottom > k.bottom + 3)) D.push(w.currentNode.data.trim()) } const L = e.querySelector('.kplogo,.ksem,.ksim')?.getBoundingClientRect(); return { id, D, z: +getComputedStyle(e.querySelector('b,.cad')).fontSize.slice(0, -2) * (e.querySelector('b,.cad').currentCSSZoom || 1), or: L ? Math.abs((L.left + L.right - k.left - k.right) / 2) : 0 } }), Y);
      iste(R.length > 1 && R.every(x => !x.D.length && x.or < 4) && R[1].z > R[0].z, sec + ': ' + JSON.stringify(R))
    }
  }
};
