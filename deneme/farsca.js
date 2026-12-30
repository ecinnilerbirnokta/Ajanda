/* Farsça YDS: klasörün içindeki okuma metinleri, çekimli kelimeyi tanıma, ses düğmesi yok */
const { dosyalar, iste, V } = require('./ortak');
const K = { 'access-control-allow-origin': '*' }, D = '_Kutuphane/veri/dil/';
const M = ['دانشمندان نتایج تازه را منتشر کردند. آیا این کتاب‌ها مفیدند؟ آمار بیکاری به شدت افزایش یافت.', 'او هر روز به دانشگاه می‌رود و درس می‌خواند.'];
const DF = { no: 1, ad: 'Deneme defteri', G: [{ ad: 'x', W: [['افزایش یافتن', 'efzayeş yaften', 'artmak'], ['نتیجه', 'netice', 'sonuç'], ['دانشمند', 'daneşmend', 'bilim insanı']], C: [['قیمت‌ها ⟦افزایش یافت⟧.', 'Fiyatlar arttı.', '', [0], [0]]] }], O: [] };
const T = { G: [], O: [{ b: 'خبر تازه', m: M.join('\n'), L: [['منتشر کردن', 'yayımlamak']] }], t: { f: 'faoku', b: 'خبر تازه', tur: 'haber', konu: '', kay: 'Deneme', s: 'B2', z: 1 } };
const TR = 'Bilim insanları yeni sonuçları yayımladı. Bu kitaplar yararlı mı? İşsizlik çok arttı.\nHer gün üniversiteye gidiyor ve ders çalışıyor.';
const kur = async o => {
  await o.ctx.route(/translate\.googleapis/, r => { const u = new URL(r.request().url()); iste(u.searchParams.get('sl') === 'fa', 'çeviri dili Farsça değil'); const q = u.searchParams.get('q'); return r.fulfill({ body: JSON.stringify([[['TR ' + q, q]], null]), contentType: 'application/json', headers: K }) });
  await o.ctx.route(/api\.ganjoor\.net/, r => { const u = r.request().url(); return r.fulfill({ body: JSON.stringify(/\/cat/.test(u) ? { cat: { poems: [{ id: 1, title: 'حکایت ۱', urlSlug: 'sh1', excerpt: 'پادشاهی' }], children: [] } } : { title: 'حکایت ۱', verses: [{ vOrder: 1, coupletIndex: 0, versePosition: -1, text: 'پادشاهی را شنیدم.' }, { vOrder: 2, coupletIndex: 1, versePosition: 0, text: 'مصرع یک' }, { vOrder: 3, coupletIndex: 1, versePosition: 1, text: 'مصرع دو' }] }), contentType: 'application/json', headers: K }) });
  await o.koy({ ...dosyalar(), [D + 'fayds-1.json']: JSON.stringify(DF), [D + 'oku-fy01.json']: JSON.stringify(T), [D + 'okuc-fy01-0.json']: JSON.stringify({ c: TR }) }); await o.ac(); await o.otur(); await o.e('await dlTara()'); await o.e('go("dil")') };
module.exports = {
  'farsça yds: metinler klasörün içinde, çekimli kelime defterden tanınır, ses düğmesi yok': async o => {
    await kur(o); const s = o.p; iste(!await s.locator('[data-dlgit="faoku"]').count(), 'okuma ayrı klasör oldu'); await s.click('[data-dlgit="fayds"]'); iste(/Deneme defteri/.test(await s.textContent('#main')), 'defterin adı yok');
    await s.click('.dlseg [data-dlgit="faoku"]'); await s.waitForSelector('[data-eoac]'); iste(/Farsça YDS/.test(await s.textContent('.dlbas')) && await s.locator('[data-eoac]').count() === 1 && /B2/.test(await s.textContent('[data-eoac]')), 'metin yahut seviye yok');
    await s.click('[data-eoac]'); await s.waitForSelector('#dlrO .dlp1'); iste(!await s.locator('#dlrO [data-dlr="din"],#dlrO .dlh').count(), 'ses düğmesi kaldı'); iste(await s.locator('#dlrO .dlkc').count() === 1, 'metnin kelimeleri yok');
    const tik = async (t, k, an) => { await s.locator('#dlrO .dlp1 .dlw', { hasText: new RegExp('^' + t + '$') }).first().click(); await o.bekle(async () => (await s.textContent('#dlP .dlpk')) === k && (await s.inputValue('#dlPa')) === an, t + ' → ' + k) };
    await tik('دانشمندان', 'دانشمند', 'bilim insanı'); iste(/^Bilim insanları yeni sonuçları yayımladı/.test(await s.textContent('#dlP .dlct')), 'cümlenin çevirisi yanlış'); await tik('کتاب‌ها', 'کتاب', 'TR کتاب'); iste(/^Bu kitaplar yararlı mı/.test(await s.textContent('#dlP .dlct')), 'soru işaretinde cümle bölünmedi');
    await tik('می‌رود', 'رفتن', 'TR رفتن'); await s.click('[data-dlpe]'); await s.waitForSelector('#dlrO .dlw.yn'); await o.yaz(); const Y = (await o.json(V + 'meta.json'))['dilp-fayds'].y; iste(Y.length === 1 && Y[0].k === 'رفتن' && /⟦می‌رود⟧/.test(Y[0].c), 'defter: ' + JSON.stringify(Y));
    await o.e('await dlPY("fayds",m=>{m.o["1|افزایش یافتن"]="x"})'); await o.e('dlYeniIs()'); iste((await s.locator('#dlrO .dlw.og').allTextContents()).join(' ') === 'افزایش یافت', 'kalıp renklenmedi');
    await s.click('[data-tamk]'); await s.waitForSelector('#dlrO', { state: 'detached' }); await s.click('[data-dlust]'); iste(await s.locator('.dls').count() >= 2, 'geri Farsça YDS\'ye dönmedi');
    await o.e('go("dil")'); await o.e('dlGit("enoku")'); iste(!await s.locator('[data-eoac]').count(), 'Farsça metin İngilizceye karıştı') },
  'farsça yds: kitap bölümü ve seviye': async o => {
    await kur(o); const s = o.p; await o.e('dlGit("faoku")'); await s.click('[data-eot="kitap"]'); await s.click('[data-eosn="0"]'); await s.waitForSelector('#dlrO .dlp1'); iste(await s.locator('#dlrO .dlp1').count() === 2 && await s.locator('#dlrO .dlp1 br').count() === 1, 'bölüm yanlış'); await s.click('[data-tamk]');
    iste(await s.locator('[data-eoac]').count() === 2, 'bölüm eklenmedi'); await o.e(`window.SVY=(await eoSev([{m:${JSON.stringify((M.join(' ') + ' ').repeat(3))}}],'faoku')).s`); const v = await s.evaluate(() => window.SVY); iste(/^[ABC][12]$/.test(v), 'seviye: ' + v) },
};
