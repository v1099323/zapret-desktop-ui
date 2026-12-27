const { app, Menu, Tray } = require('electron')

const { appIconPath } = require('./constants.cjs')
const { getUiText } = require('./i18n.cjs')
const store = require('./store.cjs')
const { createTrayIcon } = require('./trayIcon.cjs')
const { appIcon, showWindow } = require('./window.cjs')

function buildTrayMenu() {
	return Menu.buildFromTemplate([
		{ label: getUiText().trayShow, click: showWindow },
		{ type: 'separator' },
		{ label: getUiText().trayQuit, click: () => app.quit() }
	])
}

function createTray() {
	if (store.tray) return
	if (appIcon.isEmpty()) throw new Error(`Не удалось загрузить иконку приложения: ${appIconPath}`)
	store.tray = new Tray(createTrayIcon(store.activeTheme))
	store.tray.setToolTip('Zapret')
	store.tray.setContextMenu(buildTrayMenu())
	store.tray.on('click', showWindow)
	store.tray.on('double-click', showWindow)
}

module.exports = { buildTrayMenu, createTray }
