# Denemeler

Her değişiklikte GitHub kendiliğinden koşar (`.github/workflows/deneme.yml`). Uydurma kayıtlarla, tarayıcının kendi geçici klasöründe çalışır; gerçek arşive dokunmaz.

Elle: `cd deneme && npm install && npx playwright install chromium && node calistir.js [adın bir parçası]`

- `bolum.js`: her bölümde ve her klasör çeşidinde ekle, düzenle, taşı, sil, geri al, kapat, yeniden aç
- `kayit.js`: bozuk, boş, kayıp dosya; yedek ve geri dönüş; ikinci kopya; aynı kaydın iki yerde değişmesi
- `bag.js`: ad değişince bağların korunması, aynı adlı kayıtlar
- `calar.js`: dakikalı satırlar, benzer kayıtlar, kendiliğinden dolan listeler
- `istek.js`: kullanıcının istediği kitap ve sitenin bir kez eklenmesi

Yeni bölüm yahut klasör çeşidi eklenince `bolum.js` onu listeden kendiliğinden bulur.
