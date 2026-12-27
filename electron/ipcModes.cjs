const { ipcMain } = require('electron')
const fs = require('node:fs/promises')
const path = require('node:path')

const { gameModes, youtubeModes } = require('./constants.cjs')
const { getUserListPaths, getZapretRoot } = require('./folders.cjs')
const { getGameSettings } = require('./modes.cjs')
const { validateUserList } = require('./userLists.cjs')

ipcMain.handle('zapret:set-game-mode', async (_event, mode) => {
	if (!gameModes.has(mode)) throw new Error('Недопустимый режим игрового фильтра.')
	const current = await getGameSettings()
	const gameSettingsPath = path.join(getZapretRoot(), 'utils', 'game_filter.enabled')
	await fs.writeFile(
		gameSettingsPath,
		`mode=${mode}\ntcp=${current.tcp}\nudp=${current.udp}\n`,
		'utf8'
	)
	return {
		message: 'Настройка игрового фильтра сохранена. Перезапустите сценарий, чтобы применить её.'
	}
})

ipcMain.handle('zapret:set-youtube-mode', async (_event, mode) => {
	if (!youtubeModes.has(mode)) throw new Error('Недопустимый режим YouTube WS.')
	const youtubeSettingsPath = path.join(getZapretRoot(), 'utils', 'youtube_ws.enabled')
	await fs.writeFile(youtubeSettingsPath, `mode=${mode}\n`, 'utf8')
	return { message: 'Настройка YouTube WS сохранена. Перезапустите сценарий, чтобы применить её.' }
})

ipcMain.handle('zapret:save-user-list', async (_event, name, content) => {
	const normalized = validateUserList(name, content)
	const userListPaths = getUserListPaths()
	await fs.writeFile(userListPaths[name], normalized, 'utf8')
	const fileName = path.basename(userListPaths[name])
	return { message: `${fileName} сохранён.` }
})
