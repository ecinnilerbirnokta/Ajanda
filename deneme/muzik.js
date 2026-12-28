/* Müzik: yuvarlak klasörler, Klasör ekle, hazır siteler, YouTube listeleri (taklit oynatıcıyla) */
const { dosyalar, iste, V } = require('./ortak');
const veri = () => { const c = {}, k = (id, name, parent, o) => { c[id] = { s: 'muzik', name, parent, o, _u: 1 } }; k('os', 'Klasik Osmanlı Musikisi', null, 1); k('te', 'Tekke ve Tasavvuf Musikisi', null, 2); k('il', 'İlâhîler', 'te', 3); return dosyalar({ items: {}, cats: c }) };
const LISTE = { 'PLLLoey-OufCCkx1sIanCZDpG9pVzn6utC': ['halveti0001', 'halveti0002'], 'PL4qmn9o4l1ZXhPFDHcL0v-Gcws5Quoqq5': ['bezmara0001'], 'PLOP8MwvFE7nO2xprJPEGpPVZqU-O5PFis': ['bezmara0001', 'bezmara0002'], 'PLEm7E2kiTDT2OivTkCB3k2ZFn3w5EJNTw': ['ugurluv0001'], 'OLAK5uy_nUu1290YqfT7t2x9-TPejqkD-TOOff7KM': ['mihrivid001'], 'OLAK5uy_nWOBtaDh_fbyo1qS2J5W1_-GPZuGHWipw': ['albumvid001', 'albumvid002'] };
const taklit = (o, L) => o.p.evaluate(L => {
  window.__L = L; window.YT = { Player: class { constructor(d, a) { this.v = ''; setTimeout(() => a.events.onReady(), 5) } cueVideoById(v) { this.v = v } cuePlaylist(q) { this.l = window.__L[q.list] || [] } getPlaylist() { return this.l } getVideoData() { return { video_id: this.v, title: 'Parça ' + this.v, author: 'Deneme Sanatçısı - Topic' } } getDuration() { return 60 } destroy() { } } }
}, L);
const hal = o => o.e(`return {k:Object.fromEntries(items('muzik').map(i=>[i.t,[catPath(i.cat).map(c=>c.name).join(' > '),i.f?.icraci||'',(i.links||[])[0]?.u]])),c:clL().map(c=>c.ad+':'+c.ids.length),m:meta('muzikek')}`);
module.exports = {
  async 'müzik: klasörler yuvarlak, Klasör ekle düğmesi ve sağ tık klasör açar'(o) {
    await o.koy(veri()); await o.ac(); const { p } = o; await p.waitForTimeout(1500); await o.e('go("muzik")'); await p.waitForSelector('#main .kyuv .kyt[data-akl="os"]');
    const ekle = async ad => { await p.waitForSelector('.ov input'); await p.fill('.ov input', ad); await p.keyboard.press('Enter'); await p.waitForSelector('.ov', { state: 'detached' }) };
    await p.click('#main [data-klekle]'); await ekle('Halk Musikisi'); await p.waitForSelector('#main .kyt[title="Halk Musikisi"], #main .kyt:has-text("Halk Musikisi")');
    await p.click('#main .kyt[data-akl="os"] .kyb'); await p.waitForFunction(() => window.__e('V.cat') === 'os'); await p.click('#main [data-klekle]'); await ekle('Köçekçeler');
    await p.mouse.click(1330, 800, { button: 'right' }); await p.locator('#sagMenu>button', { hasText: 'Klasör ekle' }).click(); await ekle('Longalar');
    const k = await o.e('return [kids("muzik",null).map(c=>c.name),kids("muzik","os").map(c=>c.name)]'); iste(k[0].includes('Halk Musikisi') && k[1].includes('Köçekçeler') && k[1].includes('Longalar'), 'klasörler: ' + JSON.stringify(k));
    await o.e('V.cat=null;render()'); for (const [g, sel] of [['cip', '.aklc>.chip'], ['kut', '.akl:not(.kyuv) .aklt'], ['yuv', '.kyuv .kyt']]) { await o.e('await aklGor(a[0])', g); await p.waitForSelector('#main ' + sel) }
  },
  async 'müzik: siteler ve listeler bir kez eklenir, silinen dönmez, listeye giren yeni parça gelir'(o) {
    await o.koy(veri()); await o.ac(); await o.bekle(() => o.e("return meta('muzikek').ek?.length===4"), 'siteler eklenmedi'); await taklit(o, LISTE); await o.e('go("muzik")');
    await o.bekle(() => o.e("return Object.keys(meta('muzikek').l||{}).length===6"), 'listeler okunmadı', 20000); let h = await hal(o);
    const yer = t => (h.k['Parça ' + t] || [])[0]; iste(yer('halveti0002') === 'Tekke ve Tasavvuf Musikisi > İlâhîler > Halveti (Şabani) İlahileri 2', 'ilahiler: ' + JSON.stringify(h.k)); iste(yer('bezmara0001') === 'Klasik Osmanlı Musikisi > Bezmara' && h.k['Parça bezmara0001'][1] === 'Bezmara', 'Bezmara'); iste(await o.e("const c=cats('muzik').find(c=>c.name==='Mecmuadan Saz ve Söz');return items('muzik').filter(i=>kd(i,desc(c.id))).length") === 2, 'iki listede olan parça ikinci klasörde yok'); iste(yer('albumvid001') === 'Azerbaycan Musikisi > Hardasan, Azeri Şarkıları' && h.k['Parça albumvid001'][1] === 'Deneme Sanatçısı', 'albüm: ' + yer('albumvid001'));
    iste(Object.keys(h.k).length === 12 && h.c.join('|') === 'Halveti (Şabani) İlahileri 2:2|Bezmara:1|Mecmuadan Saz ve Söz:2|Hardasan, Azeri Şarkıları:2|Mihrinağmeler:1|Meral Uğurlu, Türk Müziğinde 1. Klasik Dönem:1', 'sayı: ' + Object.keys(h.k).length + ' ' + h.c);
    await o.e("await copItem(items('muzik').find(i=>i.t==='Parça halveti0001'));await copItem(S.items.get('mz-mahfuzat'));const m=meta('muzikek');await sessizMeta('muzikek',{ek:m.ek,l:Object.fromEntries(Object.entries(m.l).map(([k,v])=>[k,{...v,t:1}]))})"); await o.yaz(); await o.kapat(); await o.ac(); await o.p.waitForTimeout(1200);
    await taklit(o, { ...LISTE, 'PLLLoey-OufCCkx1sIanCZDpG9pVzn6utC': ['halveti0001', 'halveti0002', 'halveti0003'] }); await o.e('go("muzik")'); await o.bekle(() => o.e("return Object.values(meta('muzikek').l).every(x=>x.t>1)"), 'yeniden okunmadı', 20000); h = await hal(o);
    iste(yer('halveti0003') && !yer('halveti0001') && !Object.keys(h.k).some(t => t.startsWith('Mahfuzat')), 'silinen geri geldi yahut yeni gelmedi: ' + Object.keys(h.k)); iste(h.c[0].endsWith(':3'), 'çalma listesi: ' + h.c);
    iste(await o.e("return safeUrl('http://omarsiv.istanbul.edu.tr/')&&!safeUrl('http://omarsiv.istanbul.edu.tr.kotu.com/')&&!safeUrl('http://a.com')"), 'adres denetimi');
  },
};
