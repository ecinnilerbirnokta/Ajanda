/* Kelime ve okuma defterlerini okur: PDF, Word yahut düz yazıdan aynı düzeni çıkarır.
   Çıktı: {dil: dosyada yazan dil adı, D: [{no, G: [{ad, W: [[kelime, okunuş, anlam]], C: [[cümle, Türkçesi, hangi anlam, [kelime sıraları], [vurgulu yerlerin kelime sırası]]]}], O: [{b, tur, m, L: [[kelime, anlam]], T: [[kelime, anlam]], c}]}]}
   Cümle ve metinlerde vurgulu yer ⟦ ⟧ arasındadır. */
(root => {
'use strict';
const DEFTER = /^(kelime|okuma)\s+defteri\s*[-:.]?\s*(\d+)?/iu, GRUP = /^(\d+)\.\s*grup\s*[:.\-–]?\s*(.*)$/iu;
const low = s => String(s || '').toLocaleLowerCase('tr').trim();
const sade = s => s.replace(/[⟦⟧]/g, '');
const birles = s => s.replace(/⟧(\s*)⟦/g, '$1').replace(/⟦(\s*)⟧/g, '$1').replace(/⟦(\s+)/g, '$1⟦').replace(/(\s+)⟧/g, '⟧$1').replace(/[ \t]+/g, ' ').trim();
const baslikMi = H => { const a = H.map(x => low(sade(x))); return kalipMi(H) || a.length >= 2 && (a.includes('anlam') || a.includes('anlamı')) && (a.includes('okunuş') || a.includes('okunuşu') || a.includes('türkçe') || a.includes('türkçesi') || a.includes('kelime')) };

/* "Kısa kalıplar" tablosu: Kelime, İngilizce, Türkçe; her kelimenin altında birkaç cümle, kelime yalnız ilkinde yazar */
const kalipMi = H => { const a = H.map(x => low(sade(x))); return a.length === 3 && a[0] === 'kelime' && /^türkçe/.test(a[2]) };

/* ---------- PDF sayfaları → parçalar. sayfa: [[yazı, x, y, en, boy, yazı tipi]] ---------- */
function pdfParca(S) {
  const B = []; let tab = null, son = null;
  for (const P of S) {
    const say = {}; for (const i of P) say[i[5]] = (say[i[5]] || 0) + i[0].length;
    const govde = Object.entries(say).sort((a, b) => b[1] - a[1])[0]?.[0], L = [];
    for (const i of [...P].sort((a, b) => b[2] - a[2] || a[1] - b[1])) { const l = L[L.length - 1]; if (l && Math.abs(l.y - i[2]) < 3.2) l.I.push(i); else L.push({ y: i[2], I: [i] }) }
    let oy = null;
    for (const l of L) {
      l.I.sort((a, b) => a[1] - b[1]);
      const yaz = I => { let s = '', x = null; for (const i of I) { if (x !== null && i[1] - x > 1 && !s.endsWith(' ')) s += ' '; s += i[5] !== govde ? '⟦' + i[0] + '⟧' : i[0]; x = i[1] + i[3] } return birles(s) };
      const boy = Math.max(...l.I.map(i => i[4])), tam = yaz(l.I), H = l.I.map(i => i[0].trim());
      if (/^\d+$/.test(tam) && l.y < 60) continue; // sayfa numarası
      if (baslikMi(H) && H.length <= 5) { const X = l.I.map(i => i[1]); if (!(tab && tab.H.join() === H.join())) B.push(tab = { k: 'tab', H, R: [], X }); else tab.X = X; tab.yeni = kalipMi(H); son = null; oy = l.y; continue }
      if (tab) {
        const ilk = l.I[0], no = ilk[1] < tab.X[0] - 3;
        if (boy < 13 && (!no || /^\d+$/.test(ilk[0].trim()))) {
          // kalıp tablosunda numara yalnız kelimenin ilk satırındadır: yeni satır aralığından anlaşılır (alta taşan yazı daha sıkıdır)
          const yeni = no || kalipMi(tab.H) && (tab.yeni || oy - l.y > boy * 1.4); tab.yeni = false;
          if (yeni) tab.R.push(tab.X.map(() => '')); const r = tab.R[tab.R.length - 1];
          if (r) { tab.X.forEach((x, k) => { const c = l.I.slice(no ? 1 : 0).filter(i => i[1] >= x - 3 && (k === tab.X.length - 1 || i[1] < tab.X[k + 1] - 3)); if (!c.length) return; const t = yaz(c); r[k] = r[k] ? r[k] + (/^⟦?\d+\. /.test(t) ? '\n' : ' ') + t : t }); oy = l.y; continue }
        }
        tab = null;
      }
      const ara = oy === null ? 0 : oy - l.y; oy = l.y;
      const gen = Math.max(...l.I.map(i => i[1] + i[3])) - l.I[0][1];
      if (son && Math.abs(son.boy - boy) < .3 && ara < boy * 1.9) { son.t = birles(son.t + ' ' + tam) } else B.push(son = { k: 'p', t: tam, boy, son: l.I.length > 1 && l.I[l.I.length - 1][4] < boy - 1 ? l.I[l.I.length - 1][0].trim() : '', gen });
    }
  }
  return B;
}

/* ---------- Word (mammoth çıktısı) → parçalar ---------- */
function htmlParca(kok) {
  const B = [], yaz = e => { let s = ''; for (const n of e.childNodes) { if (n.nodeType === 3) s += n.data; else if (n.nodeType === 1) s += /^(STRONG|B|EM|I)$/.test(n.tagName) ? '⟦' + sade(yaz(n)) + '⟧' : n.tagName === 'BR' ? '\n' : yaz(n) } return s };
  const hucre = td => birles([...(td.querySelectorAll('p,li').length ? td.querySelectorAll('p,li') : [td])].map(yaz).join('\n').replace(/\n(?!⟦?\d+\. )/g, ' '));
  const gez = e => { for (const n of e.children) {
    if (n.tagName === 'TABLE') { let t = null; for (const r of n.querySelectorAll('tr')) { let H = [...r.children].map(hucre); const c = H.map(sade), k = c.length && !c[0].trim() ? 1 : 0;
      if (baslikMi(c.slice(k))) { B.push(t = { k: 'tab', H: c.slice(k), R: [], at: k }); continue }
      if (!t) continue; if (H.length > t.H.length) H = H.slice(H.length - t.H.length); while (kalipMi(t.H) && H.length < 3) H.unshift(''); t.R.push(H) } }
    else if (/^(P|H[1-6]|LI)$/.test(n.tagName)) for (const s of yaz(n).split('\n')) { const t = birles(s); if (t) B.push({ k: 'p', t, boy: 0, son: '' }) }
    else gez(n) } };
  gez(kok); return B;
}

/* ---------- parçalar → defterler ---------- */
const TURLER = ['Haber', 'Roman', 'Popüler bilim', 'Film sahnesi', 'Deneme', 'Mektup', 'Söyleşi', 'Dergi', 'Günlük', 'Tanıtım', 'Hikaye', 'Hikâye', 'Şiir', 'Makale', 'Diyalog', 'Tiyatro', 'Masal'];
/* "kelime (anlam) · kelime (anlam (açıklama))" */
function liste(s) { return sade(s).split(/\s+·\s+/).map(x => { const k = x.indexOf(' ('); return k < 0 ? [x.trim(), ''] : [x.slice(0, k).trim(), x.slice(k + 2).trim().replace(/\)\s*$/, '')] }).filter(x => x[0]) }
/* metindeki biçim hangi kelimeye ait: aynısı, sonra başından ortak harfi en çok olan */
const duz = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f\u064b-\u0655\u0670]/g, '').toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
const ortak = (a, b) => { let n = 0; while (n < a.length && a[n] === b[n]) n++; return n };
const yakin = (bic, w) => { const a = duz(bic), b = duz(w); if (!a || !b) return 0; if (a === b) return 1; const A = a.split(' '), Z = b.split(' ');
  if (Z.length > 1) { const s = Z[Z.length - 1], v = A[A.length - 1] === s || A.includes(s); return v ? .6 + .3 * ortak(A[0], Z[0]) / Math.max(1, Z[0].length) : A.includes(Z[0]) ? .5 : 0 }
  return Math.max(b.length > 3 && A.some(x => x.includes(b)) ? .5 : 0, ...A.map(x => { const n = ortak(x, b); return n >= Math.min(3, b.length) ? n / Math.max(b.length, x.length * .75) : n >= 1 && b.length < 7 && x.length < 9 ? .15 * n : 0 })) };
/* yan yana iki ayrı liste kelimesi tek vurguda birleşmişse ayrılır: ⟦significant issue⟧ */
function ayir(cumle, W) {
  return cumle.replace(/⟦([^⟧]+\s[^⟧]+)⟧/g, (m, t) => {
    if (W.some(w => /\s/.test(w[0]) && yakin(t, w[0]) >= .6)) return m;
    const P = t.split(/(\s+)/), K = P.map((x, i) => { if (i % 2) return -1; let k = -1, en = .59; W.forEach((w, n) => { if (/\s/.test(w[0])) return; const y = yakin(x, w[0]); if (y > en) { en = y; k = n } }); return k });
    return new Set(K.filter(k => k >= 0)).size < 2 ? m : P.map((x, i) => K[i] >= 0 ? '⟦' + x + '⟧' : x).join('') });
}
function esle(cumle, not, W) {
  const S = new Set(), Y = []; for (const p of String(not || '').split(/,\s*/)) { const k = W.findIndex(w => low(w[0]) === low(p.replace(/\s*\d+$/, ''))); if (k >= 0) S.add(k) }
  for (const m of cumle.matchAll(/⟦([^⟧]+)⟧/g)) { let k = -1, en = 0; W.forEach((w, n) => { const y = yakin(m[1], w[0]); if (y > en) { en = y; k = n } }); Y.push(k); if (k >= 0) S.add(k) }
  if (!S.size) W.forEach((w, n) => { const b = duz(w[0]), c = ' ' + duz(sade(cumle)) + ' '; if (b && c.includes(' ' + b.slice(0, Math.max(4, b.length - 2)))) S.add(n) });
  return [[...S].sort((a, b) => a - b), Y];
}
function kur(B) {
  const M = new Map(); let d = null, tur = '', g = null, o = null, yer = '', dil = '';
  const al = no => { if (!M.has(no)) M.set(no, { no, G: [], O: [] }); return M.get(no) };
  for (const b of B) {
    if (b.k === 'tab') {
      if (!d) { d = al(1); tur = 'kelime' }
      const H = b.H.map(low), an = H.findIndex(x => /^anlam/.test(x)), ok = H.findIndex(x => /^okunuş/.test(x)), tk = H.findIndex(x => /^türkçe/.test(x));
      if (tk < 0) { // kelime tablosu
        const w = H.findIndex((x, k) => k !== an && k !== ok); if (!g || g.W.length) d.G.push(g = { ad: '', W: [], C: [] });
        for (const r of b.R) { const k = sade(r[w] || '').trim(); if (k) g.W.push([k, ok < 0 ? '' : sade(r[ok] || ''), sade(r[an] || '')]) }
      } else { // cümle tablosu
        const kp = kalipMi(b.H), w = kp ? 1 : H.findIndex((x, k) => k !== an && k !== tk); let kel = ''; if (w >= 0 && !dil && H[w] !== 'cümle') dil = b.H[w]; if (!g) d.G.push(g = { ad: '', W: [], C: [] });
        for (const r of b.R) { if (kp && sade(r[0] || '').trim()) kel = sade(r[0]).trim(); if (sade(r[w] || '').trim()) g.C.push([r[w], sade(r[tk] || ''), an < 0 ? '' : sade(r[an] || ''), kel]) }
      }
      continue;
    }
    const t = sade(b.t), m = DEFTER.exec(t);
    if (m && t.length < 40) { tur = low(m[1]); d = al(m[2] ? +m[2] : (M.size || 1)); g = o = null; yer = ''; continue }
    if (!d) continue;
    if (tur === 'kelime') { if (g?.W.length && /^(kısa kalıplar|örnek cümleler)$/.test(low(t))) continue; const q = GRUP.exec(t); if (t.length < 120) d.G.push(g = { ad: (q ? q[2] : t).trim(), W: [], C: [] }); continue }
    // okuma defteri
    const n = /^(\d+)\.\s+(\S.*)$/.exec(t);
    if (n && +n[1] === d.O.length + 1 && (b.boy ? b.boy >= 11.8 : yer !== 'm' || !o?.m)) {
      let ad = n[2], tr = b.son || ''; if (!tr) tr = TURLER.find(x => low(ad).endsWith(' ' + low(x))) || ''; if (tr && ad.endsWith(tr)) ad = ad.slice(0, -tr.length).trim();
      d.O.push(o = { b: ad, tur: tr, m: '', L: [], T: [], c: '' }); yer = 'm'; continue;
    }
    if (!o) continue;
    if (/^Kelimeler\s*:/i.test(t)) { const [a, r] = t.replace(/^Kelimeler\s*:\s*/i, '').split(/\s*Tekrar\s*:\s*/); o.L = liste(a); o.T = r ? liste(r) : []; yer = 'c'; continue }
    if (/^Tekrar\s*:/i.test(t)) { o.T = liste(t.replace(/^Tekrar\s*:\s*/i, '')); yer = 'c'; continue }
    if (yer === 'm') o.m += (o.m ? '\n' : '') + b.t; else o.c += (o.c ? '\n' : '') + t;
  }
  const D = [...M.values()].map(x => ({ ...x, G: x.G.filter(g => g.W.length), O: x.O.filter(o => o.m) })).filter(x => x.G.length || x.O.length).sort((a, b) => a.no - b.no);
  for (const x of D) x.G.forEach((g, k) => { if (!g.ad) g.ad = k + 1 + '. grup'; g.C = g.C.map(c => { const t = ayir(c[0], g.W); const [S, Y] = esle(t, c[2], g.W), k = c[3] ? g.W.findIndex(w => low(w[0]) === low(c[3])) : -1; return k < 0 ? [t, c[1], c[2], S, Y] : [t, c[1], c[2], [...new Set([k, ...S])].sort((a, b) => a - b), Y.map(y => y < 0 ? k : y)] }) });
  return { dil, D };
}
const DIL = { pdfParca, htmlParca, kur, liste, sade, yakin, duz };
if (typeof module !== 'undefined' && module.exports) module.exports = DIL; else root.KTP_DILOKU = DIL;
})(typeof window !== 'undefined' ? window : globalThis);
