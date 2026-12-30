/* Hizala: her bölümde dağınık ve boyları farklı kutular tek dokunuşla aynı boya ve düzgün satırlara gelir; sıra korunur, geri alınır */
const { ornek, dosyalar, iste, bugun, V } = require('./ortak');
const veri = () => { const O = ornek(60); for (const s of ['gitgel', 'not', 'muzik']) for (const k of [0, 1, 2, 3, 4, 5, 6]) O.cats['c-' + s + k] = { s, name: 'Tür ' + k, parent: null, o: k, _u: 1 }; for (let i = 0; i < 4; i++) O.items['e' + i] = { s: 'eylem', t: 'İş ' + i, f: { tarih: bugun() }, c: 1, u: 1, _u: 1 }; return O };
const kur = async (o, lv = { kutuphane: { v: 'izgara' } }) => { await o.koy(dosyalar(veri(), { [V + 'meta.json']: JSON.stringify({ altkl: { 'not|': { kut: 1 }, 'muzik|': { yuv: 0 } } }) })); await o.ac(); await o.p.waitForSelector('.kapak .tile[data-tk]'); await o.p.waitForTimeout(1500); await o.otur(); await o.p.evaluate(lv => localStorage.setItem('ktp.lv', JSON.stringify(lv)), lv) };
const git = async (o, sec, sel, ek = '') => { await o.e('const m={...meta("eylem"),sade:0,duz:a[2]==="serbest"?"serbest":"dizin"};delete m.id;S.meta.set("eylem",m);await saveMeta("eylem",m);V.surah=null;V.cat=null;V.dk="";V.dn=null;go(a[0]);await new Promise(r=>setTimeout(r,200));if(a[2]==="sure")V.surah=3;if(a[2]==="kart")V.cat="c-kutuphane0";render()', sec, sel, ek); await o.p.waitForSelector(sel); await o.otur(); await o.p.waitForTimeout(400) };
/* boy farkı, üst üste binme, satır kayması, aynı satırdaki araların farkı */
const olc = (o, sel) => o.p.evaluate(sel => {
  const L = [...document.querySelectorAll(sel)].map(e => (e.querySelector('.kyr,.krc') || e).getBoundingClientRect()).filter(r => r.width), f = k => Math.max(...L.map(r => r[k])) - Math.min(...L.map(r => r[k])); let c = 0, kay = 0; const A = [];
  L.forEach((a, i) => { let sag = null; L.forEach((b, j) => { if (i === j) return; if (i < j && a.x + a.width > b.x + 2 && b.x + b.width > a.x + 2 && a.y + a.height > b.y + 2 && b.y + b.height > a.y + 2) c++; if (Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 3) { kay = Math.max(kay, Math.abs(a.top - b.top)); if (b.x > a.x && (!sag || b.x < sag.x)) sag = b } }); if (sag) A.push(sag.x - a.right) });
  return { n: L.length, w: f('width'), h: f('height'), c, kay, ara: A.length ? Math.max(...A) - Math.min(...A) : 0, tum: JSON.stringify(L.map(r => [r.x, r.y, r.width, r.height].map(Math.round))) }
}, sel);
const DAG = {
  /* elle dizilmiş sayfa: her kutu biraz kaymış, boyları farklı */
  tt: 'const t=araTT(),[kx,ky]=t.O,T=kln(t.T);t.ks.forEach((k,i)=>{const r=T[k];if(!r)return;r.w=+(r.w*[.72,.9,.6,.82][i%4]).toFixed(2);r.h=Math.round(r.h*[.7,.9,.55][i%3]*100)/100;r.x=+(r.x+(i%3)*9/kx).toFixed(2);r.y=Math.round((r.y+(i%4)*4/ky)*100)/100});await t.yaz(T)',
  par: on => `const m=kln(gorM());delete m.id;m.par=m.par||{};KUTU.slice(1,4).forEach((k,i)=>{m.par["${on}"+k]={...(m.par["${on}"+k]||{}),...OLCU(i)}});S.meta.set("gorunum",{...m,id:"gorunum"});render();await saveMeta("gorunum",m)`,
};
const YER = [
  ['Kapak, elle dizilmiş', 'home', '.kapak .tile[data-tk]', '', 'kpSerbesteGec();await new Promise(r=>setTimeout(r,300));' + DAG.tt],
  ['Kapak, ızgara', 'home', '.kapak .tile[data-tk]', '', 'const {id,...m}=meta("kapak"),k=kpTileKeys();const n={...m,ks:0,ts:{[k[1]]:{c:2,r:1},[k[4]]:{c:1,r:2}}};S.meta.set("kapak",n);render();await saveMeta("kapak",n)'],
  ['alt klasör kutusu', 'not', '#main .aklt', '', 'aklSerbesteGec();await new Promise(r=>setTimeout(r,300));' + DAG.tt],
  ['küçük klasör düğmesi', 'muzik', '#main .aklc>.chip', '', 'const KUTU=aklKeys().length?aklKeys():[...document.querySelectorAll("#main .aklc>.chip")].map(e=>e.dataset.cat),OLCU=i=>({boy:50+i*20});' + DAG.par('c:')],
  ['yuvarlak', 'gitgel', '#main .kyt', '', 'const KUTU=[...document.querySelectorAll("#main .kyt[data-akl]")].map(e=>e.dataset.akl),OLCU=i=>({is:50+i*40});' + DAG.par('c:')],
  ['dil klasörü', 'dil', '#main [data-dlk]', '', 'const b=okBul(document.querySelector("#main [data-dlk]")),P=okOlc(b.t,b.K);Object.keys(P).forEach((k,i)=>{P[k].x+=i%3*14;P[k].y+=i*37;P[k].w*=[1,.7,.85][i%3];P[k].h*=[.8,1,.7][i%3]});await okSerYaz(b.t,P,"")'],
  ['sure', 'hafiz', '#main .hifz [data-surah]', '', 'const t=KUTUD.find(x=>x.t==="hz");await okYaz(t.yer(),{en:120,b:{1:[190,90],4:[90,140],9:[160,60]}})'],
  ['sure sayfası', 'hafiz', '#main .pages .pg', 'sure', 'const t=KUTUD.find(x=>x.t==="hp"),k=okKeys(t,document.querySelector("#main .pages"));await okYaz(t.yer(),{en:60,b:{[k[1]]:[110,90],[k[3]]:[50,120]}})'],
  ['kitap kartı', 'kutuphane', '#main .grid .card[data-rid]', 'kart', 'const t=KUTUD.find(x=>x.t==="kt"),k=okKeys(t,document.querySelector("#main .grid"));await okYaz(t.yer(),{en:160,b:{[k[1]]:[240,0,240],[k[2]]:[120,0,120]}})'],
  ['Eylem dizin', 'eylem', '#main .eyc .eyl[data-eyl]', 'dizin', 'const t=KUTUD.find(x=>x.t==="ey"),k=okKeys(t,document.querySelector("#main .eyc.dizin"));await okYaz(t.yer(),{en:300,b:{[k[0]]:[220,260],[k[1]]:[340,180]}})'],
  ['Eylem serbest', 'eylem', '#main .eyc .eyl[data-eyl]', 'serbest', DAG.tt]];
module.exports = {
  'hizala: her bölümde dağınık kutular tek dokunuşla düzelir, bir adımda geri alınır': async o => {
    await kur(o); const { p } = o, kotu = [];
    for (const [ad, sec, sel, ek, dag] of YER) {
      await git(o, sec, sel, ek); await o.e(dag); await p.waitForTimeout(500); const a = await olc(o, sel); await o.e('await hizala()'); await p.waitForTimeout(500); const b = await olc(o, sel), enS = sel.includes('chip');
      if (process.env.CIKTI) await p.screenshot({ path: process.env.CIKTI + '/' + ad.replace(/\W+/g, '-') + '.png' });
      const s = [a.w < 3 && a.h < 3 && a.kay < 3 && 'deneme dağıtmadı', b.n !== a.n && 'kutu sayısı değişti', !enS && b.w > 2 && 'en farklı ' + b.w, b.h > 2 && 'boy farklı ' + b.h, b.c && 'üst üste ' + b.c, b.kay > 2 && 'satır kaymış ' + b.kay, b.ara > 3 && !['Kapak, elle dizilmiş', 'Kapak, ızgara'].includes(ad) && 'aralar farklı ' + b.ara].filter(Boolean);
      const t0 = await o.e('await hizala();return document.querySelector(".toast")?.textContent'); if (t0 !== 'Kutular zaten hizalı') s.push('ikinci basışta: ' + t0);
      await o.e('await geriAl()'); await p.waitForTimeout(400); const g = await olc(o, sel); if (g.tum !== a.tum) s.push('geri alınmadı'); if (s.length) kotu.push(ad + ': ' + s.join(', '))
    } iste(!kotu.length, kotu.join(' | '))
  },
  'hizala: sıra bozulmaz, seçiliyse yalnız seçilenler, sabit kutunun üstüne binmez': async o => {
    await kur(o); const { p } = o; await git(o, 'not', '#main .aklt'); await o.e('aklSerbesteGec();await new Promise(r=>setTimeout(r,300));await aklYaz({...aklD(),tp:Object.fromEntries(aklKeys().map((k,i)=>[k,{x:i%4*22+i%2*2,y:Math.floor(i/4)*170+i%3*9,w:12+i%3*3,h:80+i%4*15}])),ks:1})');
    const sira = () => o.e('const T=aklTp();return aklKeys().sort((a,b)=>Math.abs(T[a].y-T[b].y)>40?T[a].y-T[b].y:T[a].x-T[b].x).join()'), s0 = await sira(), T0 = await o.e('return kln(aklTp())');
    await o.e('V.asec=new Set(aklKeys().slice(0,3));await hizala()'); const T1 = await o.e('return kln(aklTp())'), K = Object.keys(T0), kim = (await o.e('return aklKeys()')).slice(0, 3);
    iste(K.filter(k => !kim.includes(k)).every(k => JSON.stringify(T0[k]) === JSON.stringify(T1[k])), 'seçilmeyen kutu oynadı'); iste(new Set(kim.map(k => T1[k].w + '|' + T1[k].h)).size === 1, 'seçilenler eşitlenmedi'); iste(!(await olc(o, '#main .aklt')).c, 'seçilenler ötekilerin üstüne bindi');
    await o.e('V.asec=new Set();await hizala()'); iste(await sira() === s0, 'sıra bozuldu: ' + s0 + ' > ' + await sira());
    /* Kapak: satırdaki kutular aşağı yukarı kaymış ve boyları farklıyken de satır sırası korunur */
    await git(o, 'home', '.kapak .tile[data-tk]'); const dz = 'const T=kpTp();return kpKs().sort((a,b)=>Math.abs(T[a].y-T[b].y)>3?T[a].y-T[b].y:T[a].x-T[b].x).join()'; await o.e('kpSerbesteGec();await new Promise(r=>setTimeout(r,300))'); const k0 = await o.e(dz);
    await o.e('const t=araTT(),T=kln(t.T);t.ks.forEach((k,i)=>{const r=T[k];r.w=+(r.w*[.72,.95,.6,.85][i%4]).toFixed(2);r.h=+(r.h*[.7,.9,.55][i%3]).toFixed(2);r.x+=(i%3)*1.2;r.y+=(i%4)*1.1});await t.yaz(T);await hizala()'); iste(await o.e(dz) === k0, 'Kapak: sıra bozuldu ' + k0 + ' > ' + await o.e(dz)); await p.waitForTimeout(400);
    iste(await o.e('const E=kpEsO(),T=kpTp();return kpKs().every(k=>{const r=T[k],x=r.x*E[0],y=r.y*E[1],w=r.w*E[0],h=r.h*E[1];return x>=-1&&x+w<=E[2]+2&&y+h<=E[3]+2&&!E[4].some(q=>x<q.x+q.w-2&&x+w>q.x+2&&y<q.y+q.h-2&&y+h>q.y+2)})'), 'Kapak: klasör takvimin üstüne bindi yahut taştı');
  },
  'hizala: sağ tık, düzenleme paneli ve kısayol her bölümde var': async o => {
    await kur(o); const { p } = o; for (const [ad, sec, sel, ek] of YER) {
      await git(o, sec, sel, ek); const M = await o.e('let q=[];const m=()=>{q=[...document.querySelectorAll("#sagMenu button")].map(b=>b.textContent);document.getElementById("sagMenu")?.remove()};if(a[0]==="home"){document.querySelector("main").dispatchEvent(new MouseEvent("contextmenu",{bubbles:true,cancelable:true,clientX:5,clientY:300}))}else bosMenu(200,200);m();return q', sec); iste(M.filter(x => x.startsWith('Hizala')).length === 1, ad + ': sağ tıkta Hizala yok: ' + M);
      await o.e('bicimAc([fonAnahtar(document.querySelector(a[0]))])', sel); iste(await p.$eval('.bpan [data-ba=hiza]', b => !b.disabled && b.scrollWidth <= b.clientWidth + 1), ad + ': panelde Hizala yok yahut taşıyor'); if (process.env.CIKTI && sec === 'not') await p.screenshot({ path: process.env.CIKTI + '/panel.png' }); await o.e('bicimKapa()')
    }
    await git(o, 'gitgel', '#main .kyt'); await o.e(YER[4][4]); await p.mouse.move(3, 3); await p.keyboard.press('Control+Shift+H'); await p.waitForTimeout(500); iste((await olc(o, '#main .kyt')).w < 2, 'Ctrl+Shift+H çalışmadı');
  }
};
