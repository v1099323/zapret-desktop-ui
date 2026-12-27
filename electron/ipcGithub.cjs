const { ipcMain } = require('electron')

const {
	checkGithubUpdate,
	deleteGithubInstallation,
	listGithubInstallations,
	selectGithubInstallation
} = require('./github.cjs')
const { installGithubZapret } = require('./githubInstall.cjs')

ipcMain.handle('app-settings:list-github-installs', () => listGithubInstallations())
ipcMain.handle('app-settings:select-github-install', (_event, installPath) =>
	selectGithubInstallation(installPath)
)
ipcMain.handle('app-settings:delete-github-install', (_event, installPath) =>
	deleteGithubInstallation(installPath)
)
ipcMain.handle('app-settings:check-github-update', () => checkGithubUpdate())
ipcMain.handle('app-settings:install-github', () => installGithubZapret())
