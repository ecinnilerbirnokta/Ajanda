const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('kilit', {
  durum: () => ipcRenderer.invoke('kilit-durum'),
  dene: pw => ipcRenderer.invoke('kilit-dene', pw),
  kur: pw => ipcRenderer.invoke('kilit-kur', pw),
  guncelle: () => ipcRenderer.send('kilit-guncelle'),
  guncellemeGelince: f => ipcRenderer.on('guncelleme', () => f()),
  kapat: () => ipcRenderer.send('kilit-kapat'),
});
