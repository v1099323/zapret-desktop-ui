const fs = require('node:fs/promises')
const path = require('node:path')

const store = require('./store.cjs')

function getZapretRoot() {
	if (!store.zapretRoot) throw new Error('Сначала выберите папку Zapret.')
	return store.zapretRoot
}

function getUserListPaths(root = getZapretRoot()) {
	return {
		general: path.join(root, 'lists', 'list-general-user.txt'),
		exclude: path.join(root, 'lists', 'list-exclude-user.txt'),
		ipset: path.join(root, 'lists', 'ipset-exclude-user.txt')
	}
}

async function validateZapretFolder(folderPath) {
	const root = path.resolve(folderPath)
	let entries
	try {
		entries = await fs.readdir(root, { withFileTypes: true })
	} catch (error) {
		if (error.code === 'ENOENT' || error.code === 'ENOTDIR') {
			throw new Error('Выбранная папка Zapret недоступна.')
		}
		throw error
	}
	if (!entries.some(entry => entry.isFile() && /^general.*\.bat$/i.test(entry.name))) {
		throw new Error('В выбранной папке не найдены сценарии general*.bat.')
	}
	const requiredPaths = [
		{ parts: ['bin'], directory: true },
		{ parts: ['lists'], directory: true },
		{ parts: ['utils'], directory: true }
	]
	for (const requiredPath of requiredPaths) {
		const fullPath = path.join(root, ...requiredPath.parts)
		try {
			const stats = await fs.stat(fullPath)
			if (requiredPath.directory ? !stats.isDirectory() : !stats.isFile()) {
				throw new Error(
					`В выбранной папке неверный обязательный путь: ${path.join(...requiredPath.parts)}`
				)
			}
		} catch (error) {
			if (error.code === 'ENOENT' || error.code === 'ENOTDIR') {
				throw new Error(
					`В выбранной папке не найден обязательный путь: ${path.join(...requiredPath.parts)}`
				)
			}
			throw error
		}
	}
	const executableChecks = await Promise.all(
		['winws.exe', 'winws2.exe'].map(async name => {
			try {
				return (await fs.stat(path.join(root, 'bin', name))).isFile()
			} catch (error) {
				if (error.code === 'ENOENT' || error.code === 'ENOTDIR') return false
				throw error
			}
		})
	)
	if (!executableChecks.some(Boolean)) {
		throw new Error('В выбранной папке bin не найден winws.exe или winws2.exe.')
	}
	return root
}

module.exports = { getZapretRoot, getUserListPaths, validateZapretFolder }
