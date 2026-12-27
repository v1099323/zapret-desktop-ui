export const gameOptions = [
	['disabled', 'gameDisabled'],
	['all', 'gameAll'],
	['tcp', 'gameTcp'],
	['udp', 'gameUdp']
]

export const youtubeOptions = [
	['disabled', 'youtubeDisabled'],
	['ws-fake', 'youtubeFake'],
	['ws-disorder', 'youtubeDisorder'],
	['ws-disorder2', 'youtubeDisorder2']
]

export const userListDefinitions = [
	{
		key: 'general',
		title: 'listGeneralTitle',
		fileName: 'list-general-user.txt',
		description: 'listGeneralDescription'
	},
	{
		key: 'exclude',
		title: 'listExcludeTitle',
		fileName: 'list-exclude-user.txt',
		description: 'listExcludeDescription'
	},
	{
		key: 'ipset',
		title: 'listIpsetTitle',
		fileName: 'ipset-exclude-user.txt',
		description: 'listIpsetDescription'
	}
]

export const themeOptions = [
	['green', 'themeGreen'],
	['purple', 'themePurple'],
	['ocean', 'themeOcean'],
	['amber', 'themeAmber'],
	['rose', 'themeRose']
]
