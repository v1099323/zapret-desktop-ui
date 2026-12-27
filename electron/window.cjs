const { BrowserWindow, nativeImage } = require('electron')
const path = require('node:path')

const { appIconPath } = require('./constants.cjs')
const { getUiText } = require('./i18n.cjs')
const store = require('./store.cjs')

const appIcon = nativeImage.createFromPath(appIconPath)

function getWindowFromEvent(event) {
	const window = BrowserWindow.fromWebContents(event.sender)
	if (!window || window.isDestroyed()) throw new Error('Окно приложения недоступно.')
	return window
}

function showWindow() {
	if (!store.mainWindow || store.mainWindow.isDestroyed()) {
		createWindow()
		return
	}
	if (store.mainWindow.isMinimized()) store.mainWindow.restore()
	if (store.lastWindowBounds) store.mainWindow.setBounds(store.lastWindowBounds)
	store.mainWindow.show()
	store.mainWindow.focus()
}

function hideWindowToTray(window) {
	store.lastWindowBounds = window.getBounds()
	window.hide()
}

function createWindow(startInTray = false) {
	const window = new BrowserWindow({
		width: 800,
		height: 760,
		minWidth: 800,
		minHeight: 640,
		maxWidth: 800,
		maxHeight: 800,
		frame: false,
		resizable: true,
		maximizable: false,
		minimizable: true,
		autoHideMenuBar: true,
		show: !startInTray,
		icon: appIcon,
		backgroundColor: '#101311',
		title: getUiText().windowTitle,
		webPreferences: {
			preload: path.join(__dirname, 'preload.cjs'),
			contextIsolation: true,
			nodeIntegration: false,
			sandbox: true
		}
	})
	store.mainWindow = window
	window.on('minimize', event => {
		event.preventDefault()
		hideWindowToTray(window)
	})
	window.on('closed', () => {
		if (store.mainWindow === window) store.mainWindow = null
	})
	window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
	window.webContents.on('will-navigate', (event, url) => {
		const target = new URL(url)
		if (target.protocol !== 'file:' && target.origin !== 'http://127.0.0.1:5173') {
			event.preventDefault()
		}
	})

	if (process.argv.includes('--dev')) {
		window.loadURL('http://127.0.0.1:5173')
	} else {
		window.loadFile(path.join(__dirname, '../dist/index.html'))
	}
}

module.exports = { appIcon, getWindowFromEvent, showWindow, hideWindowToTray, createWindow }
