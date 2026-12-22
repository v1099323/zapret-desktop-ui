const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('zapret', {
  minimizeWindow: () => ipcRenderer.invoke('app-window:minimize'),
  closeWindow: () => ipcRenderer.send('app-window:close'),
  setTheme: (theme) => ipcRenderer.invoke('app-window:set-theme', theme),
  getAppSettings: () => ipcRenderer.invoke('app-settings:get'),
  chooseZapretFolder: () => ipcRenderer.invoke('app-settings:choose-root'),
  setRunAtStartup: (enabled) => ipcRenderer.invoke('app-settings:set-autostart', enabled),
  getState: () => ipcRenderer.invoke('zapret:get-state'),
  start: (strategy) => ipcRenderer.invoke('zapret:start', strategy),
  switchStrategy: (strategy) => ipcRenderer.invoke('zapret:switch-strategy', strategy),
  stop: () => ipcRenderer.invoke('zapret:stop'),
  stopService: () => ipcRenderer.invoke('zapret:stop-service'),
  setGameMode: (mode) => ipcRenderer.invoke('zapret:set-game-mode', mode),
  setYoutubeMode: (mode) => ipcRenderer.invoke('zapret:set-youtube-mode', mode),
  saveUserList: (name, content) => ipcRenderer.invoke('zapret:save-user-list', name, content),
});
