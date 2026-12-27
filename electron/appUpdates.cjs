const { app } = require('electron')
const { autoUpdater } = require('electron-updater')

const store = require('./store.cjs')

autoUpdater.autoDownload = false
autoUpdater.autoInstallOnAppQuit = true

function sendUpdateEvent(status, details = {}) {
	if (store.mainWindow && !store.mainWindow.isDestroyed()) {
		store.mainWindow.webContents.send('app-updates:event', { status, ...details })
	}
}

function toUpdateResult(info) {
	return {
		currentVersion: app.getVersion(),
		latestVersion: info.version,
		updateAvailable: info.version !== app.getVersion(),
		downloaded: false
	}
}

autoUpdater.on('update-available', info => {
	sendUpdateEvent('available', toUpdateResult(info))
})
autoUpdater.on('update-not-available', info => {
	sendUpdateEvent('not-available', toUpdateResult(info))
})
autoUpdater.on('download-progress', progress => {
	sendUpdateEvent('downloading', { percent: Math.round(progress.percent) })
})
autoUpdater.on('update-downloaded', info => {
	sendUpdateEvent('downloaded', { ...toUpdateResult(info), downloaded: true })
})

async function checkAppUpdate() {
	if (!app.isPackaged) {
		return {
			currentVersion: app.getVersion(),
			latestVersion: app.getVersion(),
			updateAvailable: false,
			downloaded: false
		}
	}
	const result = await autoUpdater.checkForUpdates()
	return toUpdateResult(result.updateInfo)
}

async function downloadAppUpdate() {
	await autoUpdater.downloadUpdate()
}

function installAppUpdate() {
	autoUpdater.quitAndInstall(false, true)
}

module.exports = { checkAppUpdate, downloadAppUpdate, installAppUpdate }
