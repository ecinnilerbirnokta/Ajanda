const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('ajandaMasaustu', {
  fs: (op, a, b) => ipcRenderer.invoke('fs', op, a, b),
  rootName: () => ipcRenderer.invoke('rootName'),
  pickRoot: () => ipcRenderer.invoke('pickRoot'),
  pasif: () => ipcRenderer.send('pasif'),
  aktif: () => ipcRenderer.send('aktifIste'),
  fare: ac => ipcRenderer.send('fare', !!ac),
  onizle: u => ipcRenderer.invoke('onizle', String(u)),
});
ipcRenderer.on('mod', (e, m) => { try { document.documentElement.dataset.masaustu = m } catch { } });
