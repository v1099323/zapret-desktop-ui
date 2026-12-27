const fs = require('node:fs/promises')
const path = require('node:path')

const { getZapretRoot } = require('./folders.cjs')
const { getGameSettings, getYoutubeMode } = require('./modes.cjs')
const { runPowerShell } = require('./powershell.cjs')
const { getUserLists } = require('./userLists.cjs')

async function getState() {
	const root = getZapretRoot()
	const entries = await fs.readdir(root, { withFileTypes: true })
	const strategies = entries
		.filter(entry => entry.isFile() && /^general.*\.bat$/i.test(entry.name))
		.map(entry => entry.name)
		.sort((left, right) => left.localeCompare(right, 'ru', { numeric: true, sensitivity: 'base' }))

	const systemJson = await runPowerShell(
		"$zapretProcesses = @(Get-CimInstance Win32_Process -Filter \"Name='winws2.exe' OR Name='winws.exe'\"); " +
			'$service = Get-CimInstance Win32_Service -Filter "Name=\'zapret\'" -ErrorAction SilentlyContinue; ' +
			"$serviceState = if ($service) { $service.State } else { 'NotInstalled' }; " +
			'$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator); ' +
			'[pscustomobject]@{ process=[pscustomobject]@{ running=($zapretProcesses.Count -gt 0); count=$zapretProcesses.Count; ids=@($zapretProcesses | ForEach-Object { [int]$_.ProcessId }); roots=@($zapretProcesses | Where-Object { $_.ExecutablePath } | ForEach-Object { [IO.Path]::GetDirectoryName([IO.Path]::GetDirectoryName($_.ExecutablePath)) } | Sort-Object -Unique) }; ' +
			"service=[pscustomobject]@{ installed=($null -ne $service); running=($serviceState -ne 'Stopped' -and $serviceState -ne 'NotInstalled') }; " +
			'elevated=$isAdmin } | ConvertTo-Json -Compress'
	)
	const system = JSON.parse(systemJson)
	return {
		configured: true,
		root,
		strategies,
		process: system.process,
		service: system.service,
		settings: { game: await getGameSettings(), youtubeMode: await getYoutubeMode() },
		userLists: await getUserLists(),
		elevated: system.elevated
	}
}

function validateStrategy(strategy) {
	if (
		typeof strategy !== 'string' ||
		!/^general.*\.bat$/i.test(strategy) ||
		path.basename(strategy) !== strategy
	) {
		throw new Error('Выберите один из доступных сценариев.')
	}
	return path.join(getZapretRoot(), strategy)
}

function getProcessIds(processState) {
	const processIds = processState.ids
	if (Array.isArray(processIds)) return processIds.map(Number)
	return processIds == null ? [] : [Number(processIds)]
}

module.exports = { getState, validateStrategy, getProcessIds }
