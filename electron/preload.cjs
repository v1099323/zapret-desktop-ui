const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('zapret', {
	minimizeWindow: () => ipcRenderer.invoke('app-window:minimize'),
	closeWindow: () => ipcRenderer.send('app-window:close'),
	setTheme: theme => ipcRenderer.invoke('app-window:set-theme', theme),
	setLanguage: language => ipcRenderer.send('app-window:set-language', language),
	getAppSettings: () => ipcRenderer.invoke('app-settings:get'),
	checkAppUpdate: () => ipcRenderer.invoke('app-updates:check'),
	downloadAppUpdate: () => ipcRenderer.invoke('app-updates:download'),
	installAppUpdate: () => ipcRenderer.invoke('app-updates:install'),
	onAppUpdateEvent: callback => {
		const listener = (_event, update) => callback(update)
		ipcRenderer.on('app-updates:event', listener)
		return () => ipcRenderer.removeListener('app-updates:event', listener)
	},
	chooseZapretFolder: () => ipcRenderer.invoke('app-settings:choose-root'),
	setZapretSource: source => ipcRenderer.invoke('app-settings:set-source', source),
	checkGithubUpdate: () => ipcRenderer.invoke('app-settings:check-github-update'),
	installGithubZapret: () => ipcRenderer.invoke('app-settings:install-github'),
	listGithubInstalls: () => ipcRenderer.invoke('app-settings:list-github-installs'),
	selectGithubInstall: installPath =>
		ipcRenderer.invoke('app-settings:select-github-install', installPath),
	deleteGithubInstall: installPath =>
		ipcRenderer.invoke('app-settings:delete-github-install', installPath),
	setRunAtStartup: enabled => ipcRenderer.invoke('app-settings:set-autostart', enabled),
	getState: () => ipcRenderer.invoke('zapret:get-state'),
	start: strategy => ipcRenderer.invoke('zapret:start', strategy),
	switchStrategy: strategy => ipcRenderer.invoke('zapret:switch-strategy', strategy),
	stop: () => ipcRenderer.invoke('zapret:stop'),
	stopService: () => ipcRenderer.invoke('zapret:stop-service'),
	setGameMode: mode => ipcRenderer.invoke('zapret:set-game-mode', mode),
	setYoutubeMode: mode => ipcRenderer.invoke('zapret:set-youtube-mode', mode),
	saveUserList: (name, content) => ipcRenderer.invoke('zapret:save-user-list', name, content),
	diagnoseSite: url => ipcRenderer.invoke('zapret:diagnose-site', url),
	diagnoseEndpoint: endpoint => ipcRenderer.invoke('zapret:diagnose-endpoint', endpoint)
})
