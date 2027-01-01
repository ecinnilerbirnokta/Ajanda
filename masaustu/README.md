# Ajanda Masaüstü

Ajanda'yı Windows'ta ana ekran yapan küçük program. Açılışta tam ekran ve pasif gelir; şifreyle aktif olur, "Pasif" deyince tıklanmayan bir fon olur. Ctrl+Alt+A yahut sağ alttaki simge yeniden açar. Kitaplar ve notlar seçilen e-Kütüphane klasöründen okunur.

Kurulum dosyası GitHub Actions'ta derlenir (`.github/workflows/masaustu.yml`) ve "masaustu" sürümüne konur.

Sayfa internetten açılmaz; programın içindeki küçük sunucudan gelir (`sayfa.js`), onun için GitHub Pages gerekmez ve depo gizli olabilir. Adres `ecinnilerbirnokta.github.io/Ajanda` olarak bırakılmıştır, çünkü tarayıcı kayıtları (YZ anahtarları, ayarlar) adrese bağlıdır; adres değiştirilirse kaybolmuş görünürler.

`main` dalına giren sayfa değişikliklerini program en geç 5 dakikada depodan indirir. Depo gizliyken bunun için kullanıcının bir kez girdiği, yalnız okuyan GitHub anahtarı kullanılır (sağ alttaki simge > "GitHub anahtarı"); anahtar Windows'un şifrelemesiyle saklanır, programa gömülmez.
