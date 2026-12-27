const { ipcMain } = require('electron')

const { hideZapretConsoleScript, zapretConsoleNativeTypeScript } = require('./consoleScripts.cjs')
const { getZapretRoot } = require('./folders.cjs')
const { runElevated } = require('./powershell.cjs')
const { getProcessIds, getState, validateStrategy } = require('./state.cjs')

ipcMain.handle('zapret:get-state', () => getState())

ipcMain.handle('zapret:start', async (_event, strategy) => {
	const root = getZapretRoot()
	const scriptPath = validateStrategy(strategy)
	const state = await getState()
	if (state.service.running)
		throw new Error(
			'Служба zapret уже запущена. Остановите её через менеджер службы перед запуском сценария.'
		)
	if (state.process.running) throw new Error('Сценарий уже запущен.')
	const escapedPath = scriptPath.replace(/'/g, "''")
	const escapedRoot = root.replace(/'/g, "''")
	await runElevated(
		`$env:ZAPRET_UI = '1'; ` +
			`$command = '/d /s /c ""' + '${escapedPath}' + '""'; ` +
			`$launcher = Start-Process -FilePath $env:ComSpec -ArgumentList $command -WorkingDirectory '${escapedRoot}' -WindowStyle Hidden -PassThru; ` +
			hideZapretConsoleScript(escapedRoot),
		false
	)
	const deadline = Date.now() + 20000
	while (Date.now() < deadline) {
		const nextState = await getState()
		if (nextState.process.running) return { message: 'Стратегия запущена.' }
		await new Promise(resolve => setTimeout(resolve, 750))
	}
	throw new Error(
		'winws.exe или winws2.exe не появились после запуска. Проверьте права администратора и сообщения стратегии.'
	)
})

ipcMain.handle('zapret:switch-strategy', async (_event, strategy) => {
	const scriptPath = validateStrategy(strategy)
	const state = await getState()
	if (state.service.running)
		throw new Error(
			'Служба zapret уже запущена. Остановите её через менеджер службы перед запуском сценария.'
		)
	if (!state.process.running) throw new Error('Запущенных сценариев не найдено.')
	const previousProcessIds = new Set(getProcessIds(state.process))
	const escapedPath = scriptPath.replace(/'/g, "''")
	const root = getZapretRoot().replace(/'/g, "''")
	await runElevated(
		`$root = [IO.Path]::GetFullPath('${root}').TrimEnd('\\') + '\\'; ` +
			"$targets = @(Get-CimInstance Win32_Process -Filter \"Name='winws2.exe' OR Name='winws.exe'\" | " +
			'Where-Object { $_.ExecutablePath -and [IO.Path]::GetFullPath($_.ExecutablePath).StartsWith($root, [StringComparison]::OrdinalIgnoreCase) }); ' +
			"if ($targets.Count -eq 0) { throw 'Запущенный процесс не найден.' }; " +
			`$serviceKey = 'HKLM:\\System\\CurrentControlSet\\Services\\zapret'; ` +
			`$serviceConfig = Get-ItemProperty -Path $serviceKey -Name 'zapret-discord-youtube' -ErrorAction SilentlyContinue; ` +
			`if ($null -ne $serviceConfig) { Set-ItemProperty -Path $serviceKey -Name 'zapret-discord-youtube' -Value '${escapedPath}' -ErrorAction Stop }; ` +
			zapretConsoleNativeTypeScript() +
			'; ' +
			'$targets | ForEach-Object { [void][ZapretConsoleNative]::FreeConsole(); ' +
			'if ([ZapretConsoleNative]::AttachConsole([uint32]$_.ProcessId)) { ' +
			'$consoleHandle = [ZapretConsoleNative]::GetConsoleWindow(); ' +
			'if ($consoleHandle -ne [IntPtr]::Zero) { [void][ZapretConsoleNative]::ShowWindow($consoleHandle, 0) }; ' +
			'[void][ZapretConsoleNative]::FreeConsole() } }; ' +
			'$oldProcessIds = @($targets | ForEach-Object { $_.ProcessId }); ' +
			'$targets | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction Stop }; ' +
			'Wait-Process -Id $oldProcessIds -Timeout 10 -ErrorAction SilentlyContinue; ' +
			"$remainingTargets = @(Get-CimInstance Win32_Process -Filter \"Name='winws2.exe' OR Name='winws.exe'\" | " +
			'Where-Object { $_.ExecutablePath -and [IO.Path]::GetFullPath($_.ExecutablePath).StartsWith($root, [StringComparison]::OrdinalIgnoreCase) -and ($oldProcessIds -contains $_.ProcessId) }); ' +
			"if ($remainingTargets.Count -gt 0) { throw 'Не удалось остановить текущую стратегию.' }; " +
			"$env:ZAPRET_UI = '1'; " +
			`$command = '/d /s /c ""' + '${escapedPath}' + '""'; ` +
			`$launcher = Start-Process -FilePath $env:ComSpec -ArgumentList $command -WorkingDirectory '${root}' -WindowStyle Hidden -PassThru; ` +
			hideZapretConsoleScript(root),
		false
	)
	const deadline = Date.now() + 20000
	while (Date.now() < deadline) {
		const nextState = await getState()
		const newProcessStarted = getProcessIds(nextState.process).some(
			processId => !previousProcessIds.has(processId)
		)
		if (newProcessStarted) return { message: 'Стратегия сменена.' }
		await new Promise(resolve => setTimeout(resolve, 500))
	}
	throw new Error(
		'winws.exe или winws2.exe не появились после запуска. Проверьте права администратора и сообщения стратегии.'
	)
})

ipcMain.handle('zapret:stop', async () => {
	const state = await getState()
	if (state.service.running)
		throw new Error('Служба zapret активна; остановите её через менеджер службы.')
	if (!state.process.running) throw new Error('Запущенных сценариев не найдено.')
	const root = getZapretRoot().replace(/'/g, "''")
	await runElevated(
		`$root = [IO.Path]::GetFullPath('${root}').TrimEnd('\\') + '\\'; ` +
			"$targets = @(Get-CimInstance Win32_Process -Filter \"Name='winws2.exe' OR Name='winws.exe'\" | " +
			'Where-Object { $_.ExecutablePath -and [IO.Path]::GetFullPath($_.ExecutablePath).StartsWith($root, [StringComparison]::OrdinalIgnoreCase) }); ' +
			"if ($targets.Count -eq 0) { throw 'Запущенный процесс не найден.' }; " +
			'$targets | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction Stop }'
	)
	return { message: 'Запущенный сценарий остановлен.' }
})

ipcMain.handle('zapret:stop-service', async () => {
	const state = await getState()
	if (!state.service.installed || !state.service.running)
		throw new Error('Служба zapret не запущена.')
	await runElevated("Stop-Service -Name 'zapret' -ErrorAction Stop")
	return { message: 'Служба zapret остановлена.' }
})
