const { dosyalar, ornek, iste, V } = require('./ortak');
const FORMLU = s => !s.special && !['belge', 'iktibas'].includes(s.k);
module.exports = {
  'bölümler: ekle, düzenle, taşı, sil, geri al, yeniden aç': async o => {
    await o.koy(dosyalar()); await o.ac();
    await o.e(`for(const m of Object.keys(BMOD))if(BMOD[m].f)await bolEkle('Deneme '+m,m)`);
    const S = await o.e('return SEC.filter(s=>s.k!=="klasor").map(({k,special,hidden,bol})=>({k,special,hidden,bol}))');
    iste(S.filter(s => s.bol).length >= 5, 'klasör çeşitleri kurulmadı');
    const kal = {}, sil = [];
    for (const s of S.filter(s => s.k !== 'hafiz')) {
      const kat = ['risale'].includes(s.k) ? 'yazi' : s.k, ad = 'Deneme ' + s.k;
      try {
        await o.e(`go(a[0]);await new Promise(r=>setTimeout(r,150))`, s.k); // adres değişimi açık formu kapatır, önce o bitsin
        let id;
        if (FORMLU(s)) {
          await o.e('editItem(null,a[0])', s.k); await o.p.fill('#f_t', ad); await o.p.click('#frm button[type=submit].p');
          id = await o.bekle(() => o.e('return items(a[0]).find(i=>i.t===a[1])?.id', kat, ad), 'ekle');
          await o.p.waitForSelector('#frm', { state: 'detached' });
        } else { id = 'd-' + s.k; await o.e(`await saveItem({id:a[0],s:a[1],t:a[2],f:{},${s.k === 'eylem' ? '' : 'note:"",'}c:Date.now()})`, id, kat, ad) }
        // düzenle
        if (FORMLU(s)) { await o.e('editItem(S.items.get(a[0]))', id); await o.e(`$('#x_note').value=a[0]`, 'not ' + s.k); await o.p.fill('#f_t', ad + ' 2'); await o.p.click('#frm button[type=submit].p') }
        else await o.e(`await saveItem({...S.items.get(a[0]),t:a[1],note:a[2]})`, id, ad + ' 2', 'not ' + s.k);
        await o.bekle(() => o.e('const i=S.items.get(a[0]);return i.t===a[1]&&i.note===a[2]', id, ad + ' 2', 'not ' + s.k), 'düzenle');
        // taşı
        const cat = await o.e(`const c=await ensureCat(a[0],'Deneme klasörü',null);await moveItems([a[1]],c);return c`, kat, id);
        iste(await o.e('return S.items.get(a[0]).cat===a[1]', id, cat), 'taşı');
        // sil, geri al
        await o.e('await copaAt([a[0]])', id); iste(await o.e('return !S.items.has(a[0])', id), 'sil');
        await o.e('await geriAl()'); iste(await o.e('const i=S.items.get(a[0]);return i&&i.t===a[1]&&i.cat===a[2]', id, ad + ' 2', cat), 'geri al');
        const id2 = 's-' + s.k; await o.e(`await saveItem({id:a[0],s:a[1],t:'Silinecek',f:{},c:Date.now()});await copaAt([a[0]])`, id2, kat); sil.push(id2);
        kal[id] = ad + ' 2';
        iste(await o.e('go(a[0]);await new Promise(r=>setTimeout(r,120));return M.textContent.trim().length>0', s.k), 'sayfa boş');
      } catch (e) { throw new Error(s.k + ': ' + e.message.split('\n').slice(0, 3).join(' ')) }
    }
    await o.yaz(); const F = await o.json(V + 'items.json');
    for (const id in kal) iste(F[id]?.t === kal[id], 'dosyada yok: ' + id); for (const id of sil) iste(F[id]?._d, 'silindiği dosyada yok: ' + id);
    await o.kapat(); await o.ac();
    const E = await o.e('return Object.fromEntries([...S.items].map(([k,i])=>[k,i.t]))'); for (const id in kal) iste(E[id] === kal[id], 'yeniden açınca yok: ' + id); for (const id of sil) iste(!E[id], 'silinen geri geldi: ' + id);
    for (const s of S) await o.e('go(a[0]);await new Promise(r=>setTimeout(r,80))', s.k);
    iste(await o.e('return a[0].every(k=>S.items.has(k))', Object.keys(ornek().items)), 'eski kayıtlar eksildi');
  },
};
