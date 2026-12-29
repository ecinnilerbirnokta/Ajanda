/* Doğal İngilizce ses: Kokoro (Apache-2.0, lib/kokoro.web.js = kokoro-js 1.2.1). Bu dosya bir işçidir (module worker).
   Ses modeli bir kez huggingface.co'dan iner, tarayıcının önbelleğinde kalır; metin dışarı gönderilmez, ses bu bilgisayarda üretilir.
   Gelen: {t:'ac', gpu} | {t:'oku', id, y, ses}. Giden: {t:'yuzde', n} | {t:'hazir'} | {t:'ses', id, b, sr} | {t:'hata', id?, m} */
import { KokoroTTS } from './kokoro.web.js';
let K = null, sira = Promise.resolve();
const M = 'onnx-community/Kokoro-82M-v1.0-ONNX';
async function ac(gpu) {
  if (K) return postMessage({ t: 'hazir' });
  const D = {}, ilerle = e => { if (e.status !== 'progress' || !e.total) return; D[e.file] = [e.loaded, e.total]; let a = 0, b = 0; for (const [x, y] of Object.values(D)) { a += x; b += y } if (b > 5e6) postMessage({ t: 'yuzde', n: Math.min(99, Math.floor(100 * a / b)) }) };
  K = await KokoroTTS.from_pretrained(M, { dtype: gpu ? 'fp32' : 'q8', device: gpu ? 'webgpu' : 'wasm', progress_callback: ilerle });
  postMessage({ t: 'hazir' });
}
onmessage = e => {
  const m = e.data;
  if (m.t === 'ac') { sira = ac(m.gpu).catch(h => { K = null; postMessage({ t: 'hata', m: String(h?.message || h) }) }); return }
  if (m.t === 'oku') sira = sira.then(async () => {
    try { if (!K) throw new Error('ses hazır değil'); const r = await K.generate(m.y, { voice: m.ses, speed: 1 }), b = r.audio; postMessage({ t: 'ses', id: m.id, b, sr: r.sampling_rate }, [b.buffer]) }
    catch (h) { postMessage({ t: 'hata', id: m.id, m: String(h?.message || h) }) }
  });
};
