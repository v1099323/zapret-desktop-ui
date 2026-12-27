const { BrowserWindow, ipcMain } = require('electron')

const { trayThemeColors, uiTranslations } = require('./constants.cjs')
const { getUiText } = require('./i18n.cjs')
const store = require('./store.cjs')
const { buildTrayMenu } = require('./tray.cjs')
const { createTrayIcon } = require('./trayIcon.cjs')
const { getWindowFromEvent, hideWindowToTray } = require('./window.cjs')

ipcMain.handle('app-window:minimize', event => {
	hideWindowToTray(getWindowFromEvent(event))
})

ipcMain.on('app-window:close', event => {
	const window = BrowserWindow.fromWebContents(event.sender)
	if (window && !window.isDestroyed()) window.close()
})

ipcMain.handle('app-window:set-theme', (_event, theme) => {
	if (!Object.prototype.hasOwnProperty.call(trayThemeColors, theme)) {
		throw new Error('Неизвестная тема оформления.')
	}
	store.activeTheme = theme
	if (store.tray) store.tray.setImage(createTrayIcon(store.activeTheme))
})

ipcMain.on('app-window:set-language', (_event, language) => {
	if (!Object.prototype.hasOwnProperty.call(uiTranslations, language)) return
	store.activeLanguage = language
	if (store.tray) store.tray.setContextMenu(buildTrayMenu())
	if (store.mainWindow && !store.mainWindow.isDestroyed()) {
		store.mainWindow.setTitle(getUiText().windowTitle)
	}
})
