const fs = require('node:fs/promises')
const path = require('node:path')

const { gameModes, youtubeModes } = require('./constants.cjs')
const { getZapretRoot } = require('./folders.cjs')

function parsePortRange(value, fallback) {
	if (!value || !/^\d+(?:-\d+)?(?:,\d+(?:-\d+)?)*$/.test(value)) return fallback
	const isValid = value.split(',').every(part => {
		const [start, end = start] = part.split('-').map(Number)
		return start > 0 && end <= 65535 && start <= end
	})
	return isValid ? value : fallback
}

async function getGameSettings() {
	const gameSettingsPath = path.join(getZapretRoot(), 'utils', 'game_filter.enabled')
	let content = ''
	try {
		content = await fs.readFile(gameSettingsPath, 'utf8')
	} catch (error) {
		if (error.code !== 'ENOENT') throw error
	}
	const entries = Object.fromEntries(
		content.split(/\r?\n/).map(line => {
			const separator = line.indexOf('=')
			return separator < 0
				? ['', '']
				: [line.slice(0, separator).trim().toLowerCase(), line.slice(separator + 1).trim()]
		})
	)
	return {
		mode: gameModes.has(entries.mode) ? entries.mode : 'disabled',
		tcp: parsePortRange(entries.tcp, '1024-65535'),
		udp: parsePortRange(entries.udp, '1024-65535')
	}
}

async function getYoutubeMode() {
	const youtubeSettingsPath = path.join(getZapretRoot(), 'utils', 'youtube_ws.enabled')
	let content = ''
	try {
		content = await fs.readFile(youtubeSettingsPath, 'utf8')
	} catch (error) {
		if (error.code !== 'ENOENT') throw error
	}
	const mode = content.match(/^mode=([a-z0-9-]+)\s*$/im)?.[1]
	return mode && youtubeModes.has(mode) ? mode : 'ws-disorder'
}

module.exports = { getGameSettings, getYoutubeMode }
