const { app } = require('electron')
const fs = require('node:fs/promises')
const path = require('node:path')

const { validateZapretFolder } = require('./folders.cjs')
const { getAppSettingsSnapshot, persistAppSettings } = require('./settings.cjs')
const { getState } = require('./state.cjs')
const store = require('./store.cjs')

async function getLatestZapretRelease() {
	const response = await fetch(
		'https://api.github.com/repos/Flowseal/zapret-discord-youtube/releases/latest',
		{
			headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'Zapret-Desktop' },
			signal: AbortSignal.timeout(15000)
		}
	)
	if (!response.ok) throw new Error(`GitHub вернул HTTP ${response.status}.`)
	const release = await response.json()
	if (!release.tag_name || !release.zipball_url)
		throw new Error('GitHub не вернул архив последнего релиза.')
	return release
}

function getManagedDirectory() {
	return path.resolve(app.getPath('userData'), 'zapret-downloads')
}

function resolveInstallPath(installPath) {
	const selectedPath = path.resolve(String(installPath || ''))
	const relativePath = path.relative(getManagedDirectory(), selectedPath)
	if (!relativePath || relativePath.startsWith('..') || path.isAbsolute(relativePath)) {
		throw new Error('Некорректная папка релиза.')
	}
	return selectedPath
}

async function readReleaseVersion(installPath, fallback) {
	try {
		const metadata = JSON.parse(
			await fs.readFile(path.join(installPath, '.zapret-desktop-release.json'), 'utf8')
		)
		if (typeof metadata.version === 'string') return metadata.version
	} catch {}
	return fallback
}

async function listGithubInstallations() {
	let entries
	try {
		entries = await fs.readdir(getManagedDirectory(), { withFileTypes: true })
	} catch (error) {
		if (error.code === 'ENOENT') return []
		throw error
	}
	const installs = []
	for (const entry of entries) {
		if (!entry.isDirectory() || entry.name.startsWith('.download-')) continue
		const installPath = path.join(getManagedDirectory(), entry.name)
		try {
			await validateZapretFolder(installPath)
		} catch {
			continue
		}
		const version = await readReleaseVersion(installPath, entry.name)
		installs.push({
			path: installPath,
			version,
			current: Boolean(
				store.zapretRoot && path.resolve(store.zapretRoot) === path.resolve(installPath)
			)
		})
	}
	return installs.sort(
		(left, right) =>
			Number(right.current) - Number(left.current) ||
			right.version.localeCompare(left.version, undefined, { numeric: true, sensitivity: 'base' })
	)
}

async function selectGithubInstallation(installPath) {
	const selectedPath = resolveInstallPath(installPath)
	const state = store.zapretRoot ? await getState() : null
	if (state?.process.running || state?.service.running)
		throw new Error('Остановите стратегию перед сменой версии Zapret.')
	const validatedRoot = await validateZapretFolder(selectedPath)
	const version = await readReleaseVersion(validatedRoot, path.basename(selectedPath))
	const previous = {
		root: store.zapretRoot,
		saved: store.savedZapretRoot,
		source: store.zapretSource,
		version: store.githubVersion,
		installRoot: store.githubInstallRoot
	}
	store.zapretRoot = validatedRoot
	store.savedZapretRoot = validatedRoot
	store.zapretSource = 'github'
	store.githubVersion = version
	store.githubInstallRoot = validatedRoot
	try {
		await persistAppSettings()
	} catch (error) {
		store.zapretRoot = previous.root
		store.savedZapretRoot = previous.saved
		store.zapretSource = previous.source
		store.githubVersion = previous.version
		store.githubInstallRoot = previous.installRoot
		throw error
	}
	return getAppSettingsSnapshot()
}

async function deleteGithubInstallation(installPath) {
	const selectedPath = resolveInstallPath(installPath)
	if (store.zapretRoot && path.resolve(store.zapretRoot) === selectedPath)
		throw new Error(
			'Нельзя удалить активную версию. Сначала выберите другую версию или локальную папку.'
		)
	const state = store.zapretRoot ? await getState() : null
	if (state?.process.running || state?.service.running)
		throw new Error('Остановите стратегию перед удалением версии.')
	await validateZapretFolder(selectedPath)
	await fs.rm(selectedPath, { recursive: true, force: false })
	return listGithubInstallations()
}

async function checkGithubUpdate() {
	const release = await getLatestZapretRelease()
	const installs = await listGithubInstallations()
	const latestDownloaded =
		installs.find(installation => installation.version === release.tag_name) || null
	return {
		latestVersion: release.tag_name,
		installedVersion: store.githubVersion,
		updateAvailable: store.zapretSource !== 'github' || store.githubVersion !== release.tag_name,
		latestDownloaded
	}
}

module.exports = {
	getLatestZapretRelease,
	getManagedDirectory,
	listGithubInstallations,
	selectGithubInstallation,
	deleteGithubInstallation,
	checkGithubUpdate
}
