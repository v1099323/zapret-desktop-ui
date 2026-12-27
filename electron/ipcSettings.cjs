const { app, dialog, ipcMain } = require('electron')
const path = require('node:path')

const { defaultZapretDirectory } = require('./constants.cjs')
const { validateZapretFolder } = require('./folders.cjs')
const { getUiText } = require('./i18n.cjs')
const { applyAutoStart, getAppSettingsSnapshot, persistAppSettings } = require('./settings.cjs')
const { getState } = require('./state.cjs')
const store = require('./store.cjs')

ipcMain.handle('app-settings:get', () => getAppSettingsSnapshot())

ipcMain.handle('app-settings:choose-root', async () => {
	if (store.zapretRoot) {
		const state = await getState()
		if (state.process.running || state.service.running) {
			throw new Error('Остановите стратегию или службу перед сменой папки Zapret.')
		}
	}
	const result = await dialog.showOpenDialog(store.mainWindow, {
		title: getUiText().chooseFolderTitle,
		defaultPath: store.savedLocalRoot || store.savedZapretRoot || defaultZapretDirectory,
		properties: ['openDirectory']
	})
	if (result.canceled) return { canceled: true, settings: getAppSettingsSnapshot() }

	const selectedRoot = await validateZapretFolder(result.filePaths[0])
	const previousRoot = store.zapretRoot
	const previousSavedRoot = store.savedZapretRoot
	const previousError = store.rootValidationError
	const previousSource = store.zapretSource
	const previousLocalRoot = store.savedLocalRoot
	store.zapretRoot = selectedRoot
	store.savedZapretRoot = selectedRoot
	store.savedLocalRoot = selectedRoot
	store.zapretSource = 'local'
	store.rootValidationError = ''
	try {
		await persistAppSettings()
	} catch (error) {
		store.zapretRoot = previousRoot
		store.savedZapretRoot = previousSavedRoot
		store.rootValidationError = previousError
		store.zapretSource = previousSource
		store.savedLocalRoot = previousLocalRoot
		throw error
	}
	return { canceled: false, settings: getAppSettingsSnapshot() }
})

ipcMain.handle('app-settings:set-source', async (_event, source) => {
	if (!['local', 'github'].includes(source)) throw new Error('Выберите источник Zapret.')
	if (source === 'local') {
		if (!store.savedLocalRoot) throw new Error('Выберите локальную папку Zapret.')
		store.zapretRoot = await validateZapretFolder(store.savedLocalRoot)
		store.savedZapretRoot = store.zapretRoot
	} else if (store.githubVersion) {
		const managedRoot =
			store.githubInstallRoot ||
			path.join(
				app.getPath('userData'),
				'zapret-downloads',
				store.githubVersion.replace(/[^\w.-]/g, '_')
			)
		store.zapretRoot = await validateZapretFolder(managedRoot)
		store.savedZapretRoot = store.zapretRoot
	}
	store.zapretSource = source
	await persistAppSettings()
	return getAppSettingsSnapshot()
})

ipcMain.handle('app-settings:set-autostart', async (_event, enabled) => {
	if (typeof enabled !== 'boolean') throw new Error('Некорректное значение автозапуска.')
	await persistAppSettings(store.zapretRoot, enabled)
	try {
		applyAutoStart(enabled)
	} catch (error) {
		await persistAppSettings(store.zapretRoot, store.autoStartEnabled)
		throw error
	}
	store.autoStartEnabled = enabled
	return getAppSettingsSnapshot()
})
