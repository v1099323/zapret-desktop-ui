const { app } = require('electron')
const path = require('node:path')

const { elevatedLaunchFlag } = require('./constants.cjs')
const { quoteWindowsArgument, runPowerShell } = require('./powershell.cjs')
const store = require('./store.cjs')

async function ensureAdministratorApp() {
	if (process.platform !== 'win32') {
		store.appIsElevated = true
		return true
	}
	if (!app.isPackaged) return true

	const isAdministrator =
		(
			await runPowerShell(
				'([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)'
			)
		).toLowerCase() === 'true'
	if (isAdministrator) {
		store.appIsElevated = true
		return true
	}

	if (process.argv.includes(elevatedLaunchFlag)) {
		throw new Error('Zapret Desktop запущен без прав администратора после запроса UAC.')
	}

	const executablePath = process.execPath.replace(/'/g, "''")
	const relaunchArguments = process.argv
		.slice(1)
		.filter(argument => argument !== elevatedLaunchFlag)
	relaunchArguments.push(elevatedLaunchFlag)
	const argumentLine = relaunchArguments.map(quoteWindowsArgument).join(' ').replace(/'/g, "''")
	await runPowerShell(
		`Start-Process -FilePath '${executablePath}' -ArgumentList '${argumentLine}' -Verb RunAs -WindowStyle Hidden -ErrorAction Stop`
	)
	app.quit()
	return false
}

module.exports = { ensureAdministratorApp }
