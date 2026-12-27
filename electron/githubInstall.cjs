const fs = require('node:fs/promises')
const path = require('node:path')

const { validateZapretFolder } = require('./folders.cjs')
const { getLatestZapretRelease, getManagedDirectory } = require('./github.cjs')
const { runPowerShell } = require('./powershell.cjs')
const { getAppSettingsSnapshot, persistAppSettings } = require('./settings.cjs')
const { getState } = require('./state.cjs')
const store = require('./store.cjs')

async function downloadRelease(release, targetRoot) {
	const temporaryDirectory = await fs.mkdtemp(path.join(getManagedDirectory(), '.download-'))
	try {
		const archive = await fetch(release.zipball_url, {
			headers: { 'User-Agent': 'Zapret-Desktop' },
			signal: AbortSignal.timeout(120000)
		})
		if (!archive.ok) throw new Error(`Не удалось скачать релиз: HTTP ${archive.status}.`)
		const archivePath = path.join(temporaryDirectory, 'release.zip')
		await fs.writeFile(archivePath, Buffer.from(await archive.arrayBuffer()))
		const extractPath = path.join(temporaryDirectory, 'extract')
		await fs.mkdir(extractPath)
		const quote = value => `'${value.replace(/'/g, "''")}'`
		await runPowerShell(
			`Expand-Archive -LiteralPath ${quote(archivePath)} -DestinationPath ${quote(extractPath)} -Force`,
			120000
		)
		const entries = await fs.readdir(extractPath, { withFileTypes: true })
		let extractedRoot
		for (const entry of entries) {
			if (!entry.isDirectory()) continue
			try {
				extractedRoot = await validateZapretFolder(path.join(extractPath, entry.name))
				break
			} catch {}
		}
		if (!extractedRoot) throw new Error('В загруженном архиве нет папки Zapret с нужными файлами.')
		if (store.zapretRoot) {
			for (const relativePath of [
				'lists/list-general-user.txt',
				'lists/list-exclude-user.txt',
				'lists/ipset-exclude-user.txt',
				'utils/game_filter.enabled',
				'utils/youtube_ws.enabled'
			]) {
				try {
					await fs.copyFile(
						path.join(store.zapretRoot, relativePath),
						path.join(extractedRoot, relativePath)
					)
				} catch (error) {
					if (error.code !== 'ENOENT') throw error
				}
			}
		}
		await fs.rename(extractedRoot, targetRoot)
		await fs.writeFile(
			path.join(targetRoot, '.zapret-desktop-release.json'),
			JSON.stringify({ version: release.tag_name }, null, 2),
			'utf8'
		)
	} finally {
		await fs.rm(temporaryDirectory, { recursive: true, force: true })
	}
}

async function installGithubZapret() {
	if (store.zapretRoot) {
		const state = await getState()
		if (state.process.running || state.service.running)
			throw new Error('Остановите стратегию перед установкой или обновлением Zapret.')
	}
	const release = await getLatestZapretRelease()
	const version = release.tag_name.replace(/[^\w.-]/g, '_')
	await fs.mkdir(getManagedDirectory(), { recursive: true })
	let targetRoot = path.join(getManagedDirectory(), version)
	let alreadyInstalled = false
	try {
		await validateZapretFolder(targetRoot)
		alreadyInstalled = true
	} catch {}
	if (!alreadyInstalled) {
		try {
			await fs.access(targetRoot)
			targetRoot = path.join(getManagedDirectory(), `${version}-${Date.now()}`)
		} catch {}
	}
	if (!alreadyInstalled) await downloadRelease(release, targetRoot)

	const previous = {
		root: store.zapretRoot,
		saved: store.savedZapretRoot,
		source: store.zapretSource,
		version: store.githubVersion,
		installRoot: store.githubInstallRoot
	}
	store.zapretRoot = await validateZapretFolder(targetRoot)
	store.savedZapretRoot = store.zapretRoot
	store.zapretSource = 'github'
	store.githubVersion = release.tag_name
	store.githubInstallRoot = targetRoot
	store.rootValidationError = ''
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

module.exports = { installGithubZapret }
