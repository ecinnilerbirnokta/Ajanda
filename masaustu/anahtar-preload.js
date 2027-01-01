const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('anahtar', {
  durum: () => ipcRenderer.invoke('anahtar-durum'),
  kaydet: t => ipcRenderer.invoke('anahtar-kaydet', String(t)),
  github: () => ipcRenderer.send('anahtar-github'),
  kapat: () => ipcRenderer.send('anahtar-kapat'),
});
