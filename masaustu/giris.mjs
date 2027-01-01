// Programın girişi. Sayfayı bilgisayardan veren küçük sunucu, Chromium ağ ayarını okumadan önce hazır olmalıdır;
// Electron, buradaki "await" bitmeden "ready" demez (main.js doğrudan çağrılırsa bu sıra sağlanamaz).
import { app } from 'electron';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
if (process.env.AJANDA_VERI) app.setPath('userData', process.env.AJANDA_VERI);
if (!process.env.AJANDA_ADRES) await require('./sayfa.js').baslat();
require('./main.js');
