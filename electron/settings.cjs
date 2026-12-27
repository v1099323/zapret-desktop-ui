const { app } = require('electron')
const fs = require('node:fs/promises')
const path = require('node:path')

const { startInTrayFlag } = require('./constants.cjs')
const { validateZapretFolder } = require('./folders.cjs')
const store = require('./store.cjs')

function getSettingsFilePath() {
	return path.join(app.getPath('userData'), 'app-settings.json')
}

async function persistAppSettings(root = store.zapretRoot, runAtStartup = store.autoStartEnabled) {
	const settingsPath = getSettingsFilePath()
	await fs.mkdir(path.dirname(settingsPath), { recursive: true })
	await fs.writeFile(
		settingsPath,
		JSON.stringify(
			{
				root,
				runAtStartup,
				zapretSource: store.zapretSource,
				githubVersion: store.githubVersion,
				localRoot: store.savedLocalRoot,
				githubInstallRoot: store.githubInstallRoot
			},
			null,
			2
		),
		'utf8'
	)
}

function getAppSettingsSnapshot() {
	return {
		root: store.zapretRoot,
		rootError: store.rootValidationError,
		runAtStartup: store.autoStartEnabled,
		source: store.zapretSource,
		githubVersion: store.githubVersion,
		localRoot: store.savedLocalRoot,
		githubInstallRoot: store.githubInstallRoot
	}
}

async function loadAppSettings() {
	let content
	try {
		content = await fs.readFile(getSettingsFilePath(), 'utf8')
	} catch (error) {
		if (error.code === 'ENOENT') return
		throw error
	}
	const savedSettings = JSON.parse(content)
	if (!savedSettings || typeof savedSettings !== 'object' || Array.isArray(savedSettings)) {
		throw new Error('Файл настроек приложения имеет неверный формат.')
	}
	store.autoStartEnabled = savedSettings.runAtStartup === true
	store.zapretSource = savedSettings.zapretSource === 'github' ? 'github' : 'local'
	store.githubVersion =
		typeof savedSettings.githubVersion === 'string' ? savedSettings.githubVersion : ''
	store.savedLocalRoot =
		typeof savedSettings.localRoot === 'string' ? savedSettings.localRoot : null
	store.githubInstallRoot =
		typeof savedSettings.githubInstallRoot === 'string' ? savedSettings.githubInstallRoot : null
	applyAutoStart(store.autoStartEnabled)
	if (typeof savedSettings.root !== 'string' || !savedSettings.root) return
	if (!store.savedLocalRoot && store.zapretSource === 'local')
		store.savedLocalRoot = savedSettings.root

	store.savedZapretRoot = savedSettings.root
	try {
		store.zapretRoot = await validateZapretFolder(store.savedZapretRoot)
		store.savedZapretRoot = store.zapretRoot
	} catch (error) {
		store.rootValidationError = error.message
	}
}

function applyAutoStart(enabled) {
	const loginSettings = { openAtLogin: enabled, args: enabled ? [startInTrayFlag] : [] }
	if (process.platform === 'win32' && !app.isPackaged) {
		loginSettings.path = process.execPath
		loginSettings.args = [path.resolve(__dirname, '..'), ...(enabled ? [startInTrayFlag] : [])]
	}
	app.setLoginItemSettings(loginSettings)
}

module.exports = {
	persistAppSettings,
	getAppSettingsSnapshot,
	loadAppSettings,
	applyAutoStart
}
