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
  }
};
