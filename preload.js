'use strict';
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('genesis', {
  getInfo: () => ipcRenderer.invoke('genesis:info'),
  play: () => ipcRenderer.invoke('genesis:play'),
  checkUpdates: () => ipcRenderer.invoke('genesis:check'),
  downloadUpdate: () => ipcRenderer.invoke('genesis:download'),
  installUpdate: () => ipcRenderer.invoke('genesis:install'),
  onUpdate: callback => {
    if (typeof callback !== 'function') return;
    const listener = (_event, state) => callback(state);
    ipcRenderer.on('genesis:update-state', listener);
    return () => ipcRenderer.removeListener('genesis:update-state', listener);
  }
});
