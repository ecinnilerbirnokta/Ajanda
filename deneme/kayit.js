const { dosyalar, ornek, bugun, iste, V, Y } = require('./ortak');
const I = V + 'items.json', tam = ornek(300), TAM = JSON.stringify(tam.items);
// uygulama hazır film ve siteleri kendisi ekler; yalnız denemenin kayıtları sayılır
const say = f => Object.keys(f).filter(k => /^(x\d+|yeni1|y0)$/.test(k)).length;
const ekle = (o, id = 'yeni1') => o.e(`await db.collection('items').doc(a[0]).set({s:'not',t:'yeni not',note:'a',f:{},c:Date.now()})`, id);
const bozuk = (ad, icerik) => async o => {
  await o.koy(dosyalar(tam, { [I]: icerik, [Y + `items-${bugun(1)}.json`]: TAM })); await o.ac(false); await o.p.waitForTimeout(1500);
  await ekle(o); await o.p.waitForTimeout(2500); iste(await o.oku(I) === icerik, 'bozuk dosyanın üzerine yazıldı');
  iste(!(await o.liste(Y)).includes(`items-${bugun()}.json`), 'bozuk dosya yedeklendi');
  await o.p.click('#korB button', { timeout: 15000 }); await o.p.click('#koruP [data-kord]');
  const F = await o.bekle(async () => { const f = JSON.parse(await o.oku(I)); return f.yeni1 && f }, 'yedekten dönüş');
  iste(say(F) === 301, 'kayıt sayısı ' + say(F)); if (icerik) iste((await o.liste(Y)).some(n => n.startsWith('bozuk-items-')), 'bozuk dosya saklanmadı');
  await o.bekle(() => o.p.evaluate(() => !document.getElementById('korB')), 'uyarı kalktı');
};
module.exports = {
  'yarım kalmış dosya ezilmez, yedekten dönülür': bozuk('yarım', TAM.slice(0, TAM.length / 2)),
  'sıfırlarla dolu dosya ezilmez, yedekten dönülür': bozuk('sıfır', '\0'.repeat(5000)),
  'boşalmış dosya ezilmez, yedekten dönülür': bozuk('boş', ''),
  'kaybolan dosya yerine boş dosya açılmaz': async o => {
    await o.koy(dosyalar(tam, { [I]: null, [Y + `items-${bugun(1)}.json`]: TAM })); await o.ac(false); await o.p.waitForTimeout(1200); await ekle(o); await o.p.waitForTimeout(2200);
    iste(await o.oku(I) === null, 'boş dosya açıldı'); await o.koy({ [I]: TAM }); // OneDrive dosyayı sonradan indirdi
    await o.bekle(async () => { const s = await o.oku(I); return say(JSON.parse(s)) === 301 }, 'dosya gelince sürdü', 12000);
  },
  'ilk kurulum: boş klasörde çalışır': async o => { await o.sayfa(); await o.ac(); await ekle(o); await o.yaz(); iste((await o.json(I)).yeni1, 'yazılmadı'); iste(!(await o.p.$('#korB')), 'gereksiz uyarı') },
  'açıkken bozulan dosya ezilmez': async o => {
    await o.koy(dosyalar(tam)); await o.ac(); await ekle(o, 'y0'); await o.yaz(); await o.koy({ [I]: TAM.slice(0, 900) }); await ekle(o); await o.p.waitForTimeout(2200); iste((await o.oku(I)).length === 900, 'ezildi');
    await o.koy({ [I]: TAM }); await o.bekle(async () => { const f = JSON.parse(await o.oku(I)); return f.yeni1 && f.y0 && say(f) === 302 }, 'düzelince bekleyenler yazıldı', 12000);
  },
  'sekme gizlenince hemen kaydeder': async o => {
    await o.koy(dosyalar()); await o.ac(); await o.p.waitForTimeout(1500);
    await o.p.evaluate(() => { const s = window.setTimeout; window.setTimeout = (f, n, ...a) => n === 1200 ? 1 : s(f, n, ...a) }); await ekle(o); // bekleyen yazma kendiliğinden çalışmasın
    await o.p.evaluate(() => { Object.defineProperty(document, 'visibilityState', { get: () => 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange')) });
    await o.bekle(async () => (await o.oku(I)).includes('yeni1'), 'hemen yazılmadı', 4000);
  },
  'günlük yedek: kayıtlar, işaretler, metin, sürümler': async o => {
    await o.koy(dosyalar(tam, { [V + 'ann/x0.json']: '{"p":{"1":[{"id":"a","t":"işaret"}]},"_u":5}', [V + 'ocr/x0.json']: '{"t":"metin","_u":5}', [V + 'surum/x0.json']: '{"L":[],"_u":5}' }));
    await o.ac(); await ekle(o); await o.yaz(); await o.e('await guvenlikBak()'); const L = await o.liste(Y);
    for (const c of ['items', 'ann', 'ocr', 'surum']) iste(L.includes(`${c}-${bugun()}.json`), c + ' yedeği yok');
    iste(say(await o.json(Y + `items-${bugun()}.json`)) === 300, 'yedek o günün ilk hali değil'); iste((await o.json(Y + `ann-${bugun()}.json`)).x0.p['1'][0].t === 'işaret', 'işaret yedeği');
  },
  'yedekten eksikleri getirme': async o => {
    const az = JSON.parse(TAM); for (let i = 0; i < 20; i++) delete az['x' + i]; az.x30 = { ...az.x30, t: 'Değişti', _u: 1.8e12 }; az.x31 = { _d: 1, _u: 1.8e12 };
    await o.koy(dosyalar({ ...tam, items: az }, { [Y + `items-${bugun(1)}.json`]: TAM })); await o.ac(); await o.e('await guvenlikBak()');
    iste(/20 kayıt/.test(await o.p.textContent('#korB')), 'eksilme uyarısı yok'); await o.p.click('#korB button'); await o.p.click('#ydP [data-yde]:not([disabled])');
    await o.bekle(() => o.e('return [...S.items.keys()].filter(k=>/^x\\d/.test(k)).length===299'), 'eksikler gelmedi'); await o.yaz(); const F = await o.json(I); iste(F.x30.t === 'Değişti' && F.x31._d && F.x5.t === 'Deneme kaydı 5', 'şimdiki kayda dokunuldu');
  },
  'o günkü hale dönme ve dönüşten vazgeçme': async o => {
    const yeni = JSON.parse(TAM); yeni.x30 = { ...yeni.x30, t: 'Değişti', _u: 1.8e12 }; yeni.x31 = { _d: 1, _u: 1.8e12 }; yeni.sonra = { s: 'not', t: 'Sonradan', f: {}, _u: 1.8e12 }; yeni.x0 = { ...yeni.x0, f: { yer: 'Yeni/yer.pdf' }, _u: 1.8e12 };
    await o.koy(dosyalar({ ...tam, items: yeni }, { [Y + `items-${bugun(1)}.json`]: TAM, [Y + `ann-${bugun(2)}.json`]: '{"x5":{"p":{"1":[]},"_u":5}}' })); await o.ac(); await o.e('await yedekDlg()');
    await o.p.waitForSelector('#ydP [data-ydt]:not([disabled])'); await o.p.uncheck('#ydK'); await o.p.click('#ydP [data-ydt]'); await o.p.click('#ydP [data-ydt]');
    await o.bekle(() => o.e(`return S.items.get('x30').t==='Deneme kaydı 30'&&S.items.has('x31')&&!S.items.has('sonra')`), 'dönülmedi'); iste(await o.e(`return S.items.get('x0').f.yer==='Yeni/yer.pdf'`), 'dosya yeri eskidi');
    await o.bekle(() => o.oku(V + 'ann/x5.json'), 'kitap işareti gelmedi'); await o.yaz(); iste((await o.json(I)).sonra._d, 'dosyada duruyor');
    await o.bekle(() => o.p.evaluate(() => !document.getElementById('ydP')), 'pencere kapanmadı'); await o.e('await yedekDlg()'); await o.p.click('#ydP [data-yd^=g]'); await o.p.waitForSelector('#ydP [data-yd^=g].on'); await o.p.waitForSelector('#ydP [data-ydt]:not([disabled])'); await o.p.uncheck('#ydK').catch(() => { }); await o.p.click('#ydP [data-ydt]'); await o.p.click('#ydP [data-ydt]');
    await o.bekle(() => o.e(`return S.items.get('x30').t==='Değişti'&&!S.items.has('x31')&&S.items.has('sonra')`), 'vazgeçilemedi');
  },
  'OneDrive ikinci kopyası birleştirilir': async o => {
    const k = JSON.parse(TAM); k.x1 = { ...k.x1, t: 'Öteki bilgisayar', _u: 1.8e12 }; k.oteki = { s: 'not', t: 'Ötekinde yazıldı', f: {}, _u: 1.8e12 };
    await o.koy(dosyalar(tam, { [V + 'items-DESKTOP-AB12.json']: JSON.stringify(k) })); await o.ac(); await o.e('await guvenlikBak()'); await o.p.click('#korB button');
    await o.bekle(() => o.e(`return S.items.has('oteki')&&S.items.get('x1').t==='Öteki bilgisayar'`), 'birleşmedi'); await o.bekle(async () => !(await o.liste(V)).includes('items-DESKTOP-AB12.json') && (await o.liste(Y + 'cakisma')).length, 'kopya taşınmadı');
    await o.yaz(); iste((await o.json(I)).oteki, 'dosyada yok'); iste((await o.json(V + 'surum/x1.json')).L.some(x => x.d.t === 'Deneme kaydı 1'), 'ezilen hal saklanmadı');
  },
  'aynı kayıt iki yerde değişince öteki hal saklanır': async o => {
    await o.koy(dosyalar(tam)); await o.ac(); await o.p.waitForTimeout(300); await o.e(`await saveItem({...S.items.get('x3'),note:'burada'})`);
    const k = JSON.parse(TAM); k.x3 = { ...k.x3, note: 'orada', _u: Date.now() - 5000 }; await o.koy({ [I]: JSON.stringify(k) }); await o.yaz();
    iste((await o.json(I)).x3.note === 'burada', 'yenisi kalmadı'); await o.bekle(async () => (await o.json(V + 'surum/x3.json')).L.some(x => x.d.note === 'orada'), 'öteki hal yok');
  },
  'kitap işareti dosyası: bozuksa saklanır, okunur': async o => {
    await o.koy(dosyalar(tam, { [V + 'ann/x0.json']: '{"p":{"1":[{"i', [Y + `ann-${bugun(1)}.json`]: '{"x0":{"p":{"1":[{"id":"a","t":"işaret"}]},"_u":5}}' })); await o.ac();
    iste(await o.e(`const s=await db.collection('ann').doc('x0').get();return s.exists&&s.data().p['1'][0].t==='işaret'`), 'yedekten okunmadı');
    await o.e(`await db.collection('ann').doc('x0').set({p:{2:[]}})`); iste((await o.liste(Y)).some(n => n.startsWith('bozuk-ann-x0')), 'bozuk hali saklanmadı'); iste((await o.json(V + 'ann/x0.json')).p['2'], 'yazılmadı');
  },
  'kalınan sayfa ve görünüm başka tarayıcıda da bulunur': async o => {
    await o.koy(dosyalar()); await o.ac(); await o.e(`localStorage.setItem('kutuphane.sayfa.x0','57');lvSet('film',{v:'liste'});yerEsle()`); await o.yaz(); const m = await o.oku(V + 'meta.json'); iste(JSON.parse(m).okuma.L.x0[0] === 57, 'klasöre yazılmadı');
    await o.kapat(); await o.p.evaluate(() => { for (const k of Object.keys(localStorage)) if (/^(kutuphane\.sayfa|ktp\.lv|ktp\.es)/.test(k)) localStorage.removeItem(k) }); await o.ac();
    await o.bekle(() => o.e(`return localStorage.getItem('kutuphane.sayfa.x0')==='57'&&lvP('film').v==='liste'`), 'geri gelmedi');
  },
  'masaüstü programı: boş klasör, olağan kayıt, bozuk dosya': async o => {
    await o.sayfa(); await o.p.addInitScript(() => { // programın dosya köprüsünün taklidi; hatalar Electron'daki biçimde gelir
      const D = new Map(), yok = () => { throw new Error("Error invoking remote method 'fs': Error: ENOENT: no such file or directory") }; window.__D = D;
      const F = { exists: async k => D.has(k), read: async k => (D.get(k) || yok()).d, readf: async k => { const x = D.get(k) || yok(); return { data: x.d, mtime: x.m } }, stat: async k => { const x = D.get(k) || yok(); return { size: x.d.length, mtimeMs: x.m, isFile: true } }, write: async (k, d) => { D.set(k, { d, m: performance.now() }) }, mkdir: async () => { }, rm: async k => { D.delete(k) || yok() }, rename: async (a, b) => { D.set(b.join('/'), D.get(a) || yok()); D.delete(a) },
        readdir: async k => { const L = [...D.keys()].filter(x => x.startsWith(k + '/')); if (!L.length) yok(); const n = new Map(L.map(x => { const r = x.slice(k.length + 1).split('/'); return [r[0], r.length === 1] })); return [...n].map(([name, f]) => ({ name, isFile: f, isDirectory: !f })) } };
      window.ajandaMasaustu = { rootName: async () => 'test', fs: async (op, a, b) => F[op](a.join('/'), b) };
    });
    await o.ac(); await ekle(o); await o.yaz(); const oku = () => o.p.evaluate(k => { const x = window.__D.get(k); return x && new TextDecoder().decode(x.d) }, I);
    iste(JSON.parse(await oku()).yeni1, 'yazılmadı'); iste(!(await o.p.$('#korB')), 'gereksiz uyarı');
    await o.p.evaluate(k => window.__D.set(k, { d: new Uint8Array(400), m: 1 }), I); await ekle(o, 'y0'); await o.p.waitForTimeout(2200); iste((await oku()).length === 400, 'ezildi');
    await o.p.click('#korB button', { timeout: 12000 }); await o.p.click('#koruP [data-korb]'); await o.bekle(async () => { const f = JSON.parse(await oku()); return f.yeni1 && f.y0 }, 'bu bilgisayardaki kopyayla sürmedi');
  },
};
