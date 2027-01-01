// Derlemeden önce: sayfanın dosyalarını site/ klasörüne koyar, listesini yazar (program internetsiz de bu kopyadan açılır).
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const KOK = path.join(__dirname, '..'), CIK = path.join(__dirname, 'site'), git = (...a) => execFileSync('git', ['-c', 'core.quotepath=off', ...a], { cwd: KOK, encoding: 'utf8', maxBuffer: 1e8 });
const disarida = p => /^(masaustu|deneme|\.github)\//.test(p) || /^(README\.md|\.gitignore|\.nojekyll)$/.test(p); // sayfa.js ile aynı
fs.rmSync(CIK, { recursive: true, force: true });
const dosya = {};
for (const s of git('ls-tree', '-r', '-z', 'HEAD').split('\0')) {
  const m = /^\d+ blob (\w+)\t(.+)$/s.exec(s); if (!m || disarida(m[2])) continue;
  // Dosya çalışma klasöründen değil gitten alınır: Windows'ta satır sonları değişebiliyor, o zaman özet tutmaz
  const h = path.join(CIK, m[2]); fs.mkdirSync(path.dirname(h), { recursive: true });
  fs.writeFileSync(h, execFileSync('git', ['cat-file', 'blob', m[1]], { cwd: KOK, maxBuffer: 2e8 })); dosya[m[2]] = m[1];
}
if (!dosya['index.html']) throw new Error('index.html yok');
fs.writeFileSync(path.join(CIK, 'liste.json'), JSON.stringify({ commit: git('rev-parse', 'HEAD').trim(), tarih: git('log', '-1', '--format=%cI').trim(), dosya }));
console.log(Object.keys(dosya).length + ' dosya site/ klasörüne kondu');
