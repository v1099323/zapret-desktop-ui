import { createMessageMap } from './messageMap'

export function localizeMessage(message, text) {
	const exactMessages = createMessageMap(text)
	if (exactMessages[message]) return exactMessages[message]
	if (message.startsWith('Служба zapret уже запущена.')) return text.errorServiceActive
	if (message.startsWith('Служба zapret активна;')) return text.errorServiceStop
	const domainLine = message.match(/^Строка (\d+): укажите домен/)
	if (domainLine) return text.errorDomainLine.replace('{line}', domainLine[1])
	const ipLine = message.match(/^Строка (\d+): укажите корректный IPv4\/IPv6/)
	if (ipLine) return text.errorIpLine.replace('{line}', ipLine[1])
	const savedList = message.match(/^(list-[\w-]+\.txt|ipset-exclude-user\.txt) сохранён\.$/)
	if (savedList) return text.listSaved.replace('{file}', savedList[1])
	const powerShellTimeout = message.match(/^PowerShell не завершился вовремя(?: \(([^)]+)\))?/)
	if (powerShellTimeout) {
		const reason = powerShellTimeout[1]
			? powerShellTimeout[1] === 'тайм-аут'
				? text.powerShellTimeoutValue
				: powerShellTimeout[1]
			: ''
		return `${text.errorPowerShellTimeout}${reason ? ` (${reason})` : ''}.`
	}
	const powerShellExitCode = message.match(/^PowerShell завершился с кодом (.+)\.$/)
	if (powerShellExitCode)
		return text.errorPowerShellExitCode.replace('{code}', powerShellExitCode[1])
	const githubHttp = message.match(/^GitHub вернул HTTP (\d+)\.$/)
	if (githubHttp) return text.errorGithubHttp.replace('{status}', githubHttp[1])
	const downloadHttp = message.match(/^Не удалось скачать релиз: HTTP (\d+)\.$/)
	if (downloadHttp) return text.errorDownloadRelease.replace('{status}', downloadHttp[1])
	const iconLoad = message.match(/^Не удалось загрузить иконку приложения: (.+)$/)
	if (iconLoad) return text.errorIconLoad.replace('{path}', iconLoad[1])
	if (message.includes('Операция с повышенными правами завершилась с ошибкой.'))
		return text.errorElevatedFailed
	return message
}

export function localizeSettingsError(message, text) {
	const exactMessages = {
		'Выбранная папка Zapret недоступна.': text.errorFolderUnavailable,
		'В выбранной папке не найдены сценарии general*.bat.': text.errorNoStrategies,
		'Остановите стратегию или службу перед сменой папки Zapret.': text.errorFolderBusy,
		'Файл настроек приложения имеет неверный формат.': text.errorSettingsFormat,
		'Некорректное значение автозапуска.': text.errorAutostartValue,
		'В выбранной папке bin не найден winws.exe или winws2.exe.': text.errorMissingZapretBinary,
		'GitHub не вернул информацию о последнем релизе приложения.': text.errorAppReleaseInfo
	}
	if (exactMessages[message]) return exactMessages[message]
	const missingPath = message.match(/^В выбранной папке не найден обязательный путь: (.+)$/)
	if (missingPath) return text.errorMissingZapretPath.replace('{path}', missingPath[1])
	const wrongPath = message.match(/^В выбранной папке неверный обязательный путь: (.+)$/)
	if (wrongPath) return text.errorWrongZapretPath.replace('{path}', wrongPath[1])
	return localizeMessage(message, text)
}
