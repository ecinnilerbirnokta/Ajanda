const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('ajandaMasaustu', {
  fs: (op, a, b) => ipcRenderer.invoke('fs', op, a, b),
  rootName: () => ipcRenderer.invoke('rootName'),
  pickRoot: () => ipcRenderer.invoke('pickRoot'),
  pasif: () => ipcRenderer.send('pasif'),
  aktif: () => ipcRenderer.send('aktifIste'),
  fare: ac => ipcRenderer.send('fare', !!ac),
  ac: a => ipcRenderer.invoke('disAc', a, 'ac'),
  birlikte: a => ipcRenderer.invoke('disAc', a, 'birlikte'),
  goster: a => ipcRenderer.invoke('disAc', a, 'goster'),
  pdf: o => ipcRenderer.invoke('pdf', o),
  pdfHtml: t => ipcRenderer.invoke('pdfHtml', String(t)),
  onizle: u => ipcRenderer.invoke('onizle', String(u)),
  sayfa: u => ipcRenderer.invoke('sayfa', String(u)),
  denetle: u => ipcRenderer.invoke('denetle', String(u)),
  sayfaPdf: u => ipcRenderer.invoke('sayfaPdf', String(u)),
  medyaAc: (u, ad) => ipcRenderer.invoke('medyaAc', String(u), String(ad || '')),
});
ipcRenderer.on('mod', (e, m) => { try { document.documentElement.dataset.masaustu = m } catch { } });
