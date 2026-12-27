const { execFile } = require('node:child_process')

const store = require('./store.cjs')

function formatPowerShellError(stderr, stdout, fallback) {
	const output = [stderr, stdout].filter(Boolean).join('\n').trim()
	const messages = [...output.matchAll(/<S S="Error">([\s\S]*?)<\/S>/g)]
		.map(match =>
			match[1]
				.replace(/&lt;/g, '<')
				.replace(/&gt;/g, '>')
				.replace(/&quot;/g, '"')
				.replace(/&apos;/g, "'")
				.replace(/&amp;/g, '&')
				.replace(/&#xA;/gi, '\n')
				.replace(/&#xD;/gi, '\r')
				.replace(/_x000D_/gi, '\r')
				.replace(/_x000A_/gi, '\n')
				.replace(/_x005F_/gi, '_')
				.trim()
		)
		.filter(message => message && !/^At line \d+ char:\d+/i.test(message))
	const detail = messages[0] || output.replace(/^#< CLIXML\s*/i, '').trim()
	if (/operation was cancel(?:ed|led) by the user|отмен\w*\s+пользовател/i.test(detail)) {
		return 'Запуск с правами администратора отменён в запросе UAC.'
	}
	if (detail && !/^<Objs(?:\s|>)/i.test(detail)) return detail
	return fallback || 'PowerShell завершился с ошибкой без подробностей.'
}

function runPowerShell(script, timeout = 15000) {
	const encoded = Buffer.from(script, 'utf16le').toString('base64')
	return new Promise((resolve, reject) => {
		execFile(
			'powershell.exe',
			['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-EncodedCommand', encoded],
			{ windowsHide: true, timeout, maxBuffer: 1024 * 1024 },
			(error, stdout, stderr) => {
				if (error) {
					const fallback = error.killed
						? `PowerShell не завершился вовремя (${error.signal || 'тайм-аут'}).`
						: `PowerShell завершился с кодом ${error.code}.`
					reject(new Error(formatPowerShellError(stderr, stdout, fallback)))
					return
				}
				resolve(stdout.trim())
			}
		)
	})
}

function runElevated(script, waitForExit = true) {
	const elevatedScript = `try { $ErrorActionPreference = 'Stop'; ${script} } catch { [Console]::Error.WriteLine($_.Exception.Message); exit 1 }`
	const encoded = Buffer.from(elevatedScript, 'utf16le').toString('base64')
	const command =
		"try { $ErrorActionPreference = 'Stop'; " +
		`$process = Start-Process -FilePath 'powershell.exe' ${store.appIsElevated ? '' : '-Verb RunAs '} -WindowStyle Hidden ` +
		`${waitForExit ? '-Wait -PassThru ' : ''}` +
		`-ArgumentList @('-NoProfile','-NonInteractive','-ExecutionPolicy','Bypass','-EncodedCommand','${encoded}') -ErrorAction Stop; ` +
		`${waitForExit ? "if ($process.ExitCode -ne 0) { throw 'Операция с повышенными правами завершилась с ошибкой.' } " : ''}` +
		'} catch { [Console]::Error.WriteLine($_.Exception.Message); exit 1 }'
	return runPowerShell(command, 120000)
}

function quoteWindowsArgument(value) {
	const escaped = String(value)
		.replace(/(\\*)"/g, '$1$1\\"')
		.replace(/(\\+)$/g, '$1$1')
	return `"${escaped}"`
}

module.exports = { runPowerShell, runElevated, quoteWindowsArgument }
