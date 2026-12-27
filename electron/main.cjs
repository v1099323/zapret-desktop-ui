const { app, BrowserWindow, Menu, dialog } = require('electron')

const { startInTrayFlag } = require('./constants.cjs')
const { ensureAdministratorApp } = require('./elevation.cjs')
require('./ipc.cjs')
const { loadAppSettings } = require('./settings.cjs')
const store = require('./store.cjs')
const { createTray } = require('./tray.cjs')
const { createWindow, showWindow } = require('./window.cjs')

app
	.whenReady()
	.then(async () => {
		if (!(await ensureAdministratorApp())) return
		await loadAppSettings()
		const startInTray = process.argv.includes(startInTrayFlag)
		Menu.setApplicationMenu(null)
		createTray()
		createWindow(startInTray)
		app.on('activate', () => {
			if (store.mainWindow) showWindow()
			else if (BrowserWindow.getAllWindows().length === 0) createWindow()
		})
	})
	.catch(error => {
		console.error(error)
		dialog.showErrorBox('Zapret', error.message)
		app.quit()
	})

app.on('before-quit', () => {
	if (store.tray) {
		store.tray.destroy()
		store.tray = null
	}
})

app.on('window-all-closed', () => {
	if (process.platform !== 'darwin') app.quit()
})
