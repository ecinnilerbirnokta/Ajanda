# Denemeler

Her değişiklikte GitHub kendiliğinden koşar (`.github/workflows/deneme.yml`). Uydurma kayıtlarla, tarayıcının kendi geçici klasöründe çalışır; gerçek arşive dokunmaz.

Elle: `cd deneme && npm install && npx playwright install chromium && node calistir.js [adın bir parçası]`

- `bolum.js`: her bölümde ve her klasör çeşidinde ekle, düzenle, taşı, sil, geri al, kapat, yeniden aç
- `kullanici.js`: kullanıcı gibi tıkla, yaz, yenile; yarım yazı, dolu form, satır tıkı, koyu görünüm
- `kayit.js`: bozuk, boş, kayıp dosya; yedek ve geri dönüş; ikinci kopya; aynı kaydın iki yerde değişmesi
- `bag.js`: ad değişince bağların korunması, aynı adlı kayıtlar
- `dil.js`: uydurma Fransızca Word dosyasıyla dil defterleri: ekleme, kartlar, alıştırmalar, okuma, yeni kelimeler, tıklanan kelimenin anlamları, doğal ses (taklit işçiyle; gerçek model inmez), "Kısa kalıplar" tablosu
- `bicim.js`: düzenleme paneli her klasör ve kutuda aynı mı: yazının yeri, çerçeve, neye uygula, boşluk tıkı; En, Boy ve Mesafe her bölümde topluca; kapaklı kartta yazı alanı kapaktan ayrı
- `calar.js`: dakikalı satırlar, benzer kayıtlar, kendiliğinden dolan listeler
- `gitgel.js`: Gitgel'in tek şerit düzeni: türler, süzgeçler, Araçlar, ilçe kapama
- `tutarli.js`: her bölümde aynı sağ tık, satır boyunun kenardan ayarlanması, bir kayıtta tek çizim, çizimin tek geçişte oturması
- `muzik.js`: Müzik klasörlerinin yuvarlakları, Klasör ekle, hazır siteler, YouTube listelerinin takibi (taklit oynatıcıyla)
- `yazi.js`: Risale ve Kapak klasörlerinde sayfaların, kartların ve klasör yolunun düzenlenmesi
- `resim.js`: Resim galerisi: akım klasörleri, hazır eserler ve görselleri, silinenin dönmemesi, bilgi bağlantılarının eski kayda bir kez eklenmesi, görünümler, tam ekran
- `podcast.js`: Video/Podcast bölümündeki hazır diziler: dört klasör, bağlantılar, silinenin dönmemesi, kullanıcının kendi kaydının korunması
- `baglanti.js`: "Bağlantıdan ekle": sitelerin taklit cevaplarıyla ad, kapak, bölümler; RSS'te yeni bölüm; çalarda kalınan yer
- `kdo.js`: Klasik Düşünce Okulu ders dizileri: klasörler, silinenin dönmemesi, dizide ders ders ilerleme (taklit oynatıcıyla)
- `kategori.js`: Latince ve Yunanca'nın iki kategoriye ayrılması, eski klasörden gelen yeni kitap; alt klasörlerin ana klasör olması, filozof klasörleri; klasörü sürükleyip başka klasörün içine koyma (her bölümde; diskteki klasör yerinde kalır, ad değişince de; sayfa kenarda kendiliğinden kayar)
- `ilgili.js`: Kütüphane, Video/Podcast ve Müzik arasındaki konu bağları: şeritler, elle ekleme, kaldırma, geri alma, kapatma
- `devam.js`: Devam edenler: her bölümden yarım kalanlar, kaldığı yer, oradan sürme, kaldırma, üst şerit düğmesi, kapak şeridi
- `okuma.js`: okurken alınan iktibas, not, yorum ve sorular Havuz'da toplanıyor mu: eski alıntıların taşınması, PDF ve metin dosyasında dört düğme, konu etiketi, yan panel
- `ingokuma.js`: İngilizce okuma (İngilizce klasörünün içinde), dil klasörü, defter ve metni sürükleyip başka klasöre taşıma: haber ve yapıştırılan metin aynı düzende, kitap ve şiir sekmesi yok; tıklanan kelime, seçilen ibare ve cümle, tek kelime defteri, seviye; İlk adım ve YDS klasörleri, uygulamayla gelen YDS defterleri (`lib/yds-en.json`), YDS metninde işaretli kelime ve kalıplar (sitelerin taklit cevaplarıyla)
- `farsca.js`: Farsça YDS: hoca notları ve sorular (cevap, açıklama, yanlışlarım), klasörün içindeki okuma metinleri, çekimli kelimenin aslını bulma, klasik kitap ve şiirin olmaması, seviye (sitelerin taklit cevaplarıyla)
- `hizala.js`: Hizala komutu: her bölümde dağınık kutular aynı boya ve düzgün satırlara gelir, sıra korunur, bir adımda geri alınır; sağ tık, panel, kısayol
- `panel.js`: düzenleme paneli hangi parçayı düzenliyor: toplu seçim, seçimsiz açma, panel açıkken seçim ve sayfa değişmesi, başlık şeridi
- `masaustu.js`: Windows programının şifre penceresi ve güncellemesi (taklit güncelleyiciyle); Electron ister, kendiliğinden koşmaz, nasıl koşulacağı dosyanın başında
- `sayfa.js`: Windows programı sayfayı internetsiz, kendi içinden açıyor mu; eski tarayıcı kayıtları duruyor mu; yeni sürüm taklit GitHub'dan iniyor mu. Masaüstü dosyaları değişince Windows'ta kendiliğinden koşar (`masaustu-deneme.yml`)

Yeni bölüm yahut klasör çeşidi eklenince `bolum.js` onu listeden kendiliğinden bulur.
