const path = require('node:path')

const defaultZapretDirectory = path.resolve(__dirname, '../..')
const userListNames = ['general', 'exclude', 'ipset']
const appIconPath = path.join(__dirname, '../src/source/icon.png')
const trayThemeColors = {
	green: [167, 242, 118],
	purple: [195, 161, 255],
	ocean: [112, 204, 255],
	amber: [255, 195, 107],
	rose: [255, 145, 181]
}
const gameModes = new Set(['disabled', 'all', 'tcp', 'udp'])
const youtubeModes = new Set(['disabled', 'ws-fake', 'ws-disorder', 'ws-disorder2'])
const uiTranslations = {
	ru: {
		trayShow: 'Показать Zapret',
		trayQuit: 'Выход',
		chooseFolderTitle: 'Выберите папку Zapret',
		windowTitle: 'Zapret — управление'
	},
	en: {
		trayShow: 'Show Zapret',
		trayQuit: 'Quit',
		chooseFolderTitle: 'Choose Zapret folder',
		windowTitle: 'Zapret — control'
	},
	ja: {
		trayShow: 'Zapret を表示',
		trayQuit: '終了',
		chooseFolderTitle: 'Zapret フォルダーを選択',
		windowTitle: 'Zapret — 管理'
	}
}
const domainEntryPattern =
	/^(?:\*\.)?(?:[\p{L}\p{N}_](?:[\p{L}\p{N}_-]{0,61}[\p{L}\p{N}_])?)(?:\.(?:[\p{L}\p{N}_](?:[\p{L}\p{N}_-]{0,61}[\p{L}\p{N}_])?))*\.?$/u
const elevatedLaunchFlag = '--zapret-elevated'
const startInTrayFlag = '--start-in-tray'

module.exports = {
	defaultZapretDirectory,
	userListNames,
	appIconPath,
	trayThemeColors,
	gameModes,
	youtubeModes,
	uiTranslations,
	domainEntryPattern,
	elevatedLaunchFlag,
	startInTrayFlag
}
