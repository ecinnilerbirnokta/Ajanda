/* Bütün denemeler: node calistir.js [adın bir parçası] */
const { chromium } = require('playwright'), { sunucu, Ortam } = require('./ortak');
(async () => {
  const s = await sunucu(), b = await chromium.launch(), ara = process.argv[2] || '', T = Object.entries({ ...require('./kayit'), ...require('./bag'), ...require('./bolum'), ...require('./calar'), ...require('./kullanici'), ...require('./dil'), ...require('./bicim'), ...require('./podcast'), ...require('./baglanti'), ...require('./kdo'), ...require('./kategori'), ...require('./gitgel'), ...require('./tutarli'), ...require('./muzik'), ...require('./yazi'), ...require('./okuma'), ...require('./resim'), ...require('./ilgili'), ...require('./devam'), ...require('./hizala'), ...require('./ingokuma'), ...require('./farsca'), ...require('./panel'), ...require('./altklasor'), ...require('./ilgiagi'), ...require('./mufredat'), ...require('./fihrist'), ...require('./studyo') }).filter(([a]) => a.includes(ara));
  let kotu = 0; const kos = async () => {
    for (let t; t = T.shift();) {
      const [ad, fn] = t, z = Date.now(), ctx = await b.newContext({ serviceWorkers: 'block', viewport: { width: 1360, height: 850 }, locale: 'tr-TR' }); await ctx.addInitScript(() => { window.KTP_TEST_OPFS = true });
      await ctx.route(u => u.hostname !== 'localhost', r => r.abort()); const o = new Ortam(ctx, s.url); let h = '', sure;
      try { await Promise.race([fn(o), new Promise((_, r) => { sure = setTimeout(() => r(new Error('süre doldu')), 120000) })]); if (o.hata.length) h = 'sayfa hatası: ' + o.hata[0] } catch (e) { h = e.message.split('\n')[0] + (o.hata.length ? ' | sayfa hatası: ' + o.hata[0] : ''); if (process.env.RESIM) await o.p?.screenshot({ path: process.env.RESIM }).catch(() => { }) }
      clearTimeout(sure); await ctx.close(); if (h) kotu++; console.log((h ? '✗ ' : '✓ ') + ad + ' (' + ((Date.now() - z) / 1000).toFixed(1) + ' sn)' + (h ? '\n    ' + h : ''));
    }
  };
  await Promise.all([kos(), kos(), kos()]); await b.close(); s.kapat(); console.log(kotu ? kotu + ' deneme düştü' : 'Hepsi geçti'); process.exit(kotu ? 1 : 0);
})();
