const fs = require('node:fs/promises')
const { isIP } = require('node:net')

const { domainEntryPattern, userListNames } = require('./constants.cjs')
const { getUserListPaths } = require('./folders.cjs')

async function getUserLists() {
	const userListPaths = getUserListPaths()
	const entries = await Promise.all(
		Object.entries(userListPaths).map(async ([name, filePath]) => {
			try {
				return [name, await fs.readFile(filePath, 'utf8')]
			} catch (error) {
				if (error.code !== 'ENOENT') throw error
				return [name, '']
			}
		})
	)
	return Object.fromEntries(entries)
}

function validateUserList(name, content) {
	if (!userListNames.includes(name) || typeof content !== 'string') {
		throw new Error('Неизвестный пользовательский список.')
	}
	if (Buffer.byteLength(content, 'utf8') > 256 * 1024)
		throw new Error('Список слишком большой (максимум 256 КБ).')

	const lines = content.replace(/\r\n?/g, '\n').split('\n')
	let entryCount = 0
	for (let index = 0; index < lines.length; index += 1) {
		const entry = lines[index].trim()
		if (!entry || entry.startsWith('#')) continue
		const validEntry = name === 'ipset' ? isValidIpSetEntry(entry) : domainEntryPattern.test(entry)
		if (entry !== lines[index] || entry.length > 253 || !validEntry) {
			const expected =
				name === 'ipset'
					? 'укажите корректный IPv4/IPv6 адрес или CIDR.'
					: 'укажите домен без пробелов (например, example.com).'
			throw new Error(`Строка ${index + 1}: ${expected}`)
		}
		entryCount += 1
	}
	if (name === 'general' && entryCount === 0) {
		throw new Error(
			'В list-general-user.txt оставьте хотя бы один домен; комментарии не считаются.'
		)
	}
	return `${lines.join('\n').replace(/\n*$/, '')}\n`
}

function isValidIpSetEntry(entry) {
	const parts = entry.split('/')
	if (parts.length > 2) return false
	const version = isIP(parts[0])
	if (!version) return false
	if (parts.length === 1) return true
	if (!/^\d+$/.test(parts[1])) return false
	const prefix = Number(parts[1])
	return prefix <= (version === 4 ? 32 : 128)
}

module.exports = { getUserLists, validateUserList }
