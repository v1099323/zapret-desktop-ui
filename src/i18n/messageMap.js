export function createMessageMap(text) {
	return {
		'Стратегия запущена.': text.actionStarted,
		'Стратегия сменена.': text.actionSwitched,
		'Запущенный сценарий остановлен.': text.actionStopped,
		'Служба zapret остановлена.': text.serviceStopped,
		'Настройка игрового фильтра сохранена. Перезапустите сценарий, чтобы применить её.':
			text.gameSaved,
		'Настройка YouTube WS сохранена. Перезапустите сценарий, чтобы применить её.':
			text.youtubeSaved,
		'Выберите один из доступных сценариев.': text.errorStrategy,
		'Сценарий уже запущен.': text.errorAlreadyRunning,
		'winws.exe или winws2.exe не появились после запуска. Проверьте права администратора и сообщения стратегии.':
			text.errorLaunchMissing,
		'Запущенных сценариев не найдено.': text.errorNoProcess,
		'Служба zapret не запущена.': text.errorServiceNotRunning,
		'Неизвестный пользовательский список.': text.errorUnknownList,
		'Список слишком большой (максимум 256 КБ).': text.errorListTooLarge,
		'В list-general-user.txt оставьте хотя бы один домен; комментарии не считаются.':
			text.errorGeneralEmpty,
		'Запуск с правами администратора отменён в запросе UAC.': text.errorUacCancelled,
		'Не удалось остановить текущую стратегию.': text.errorStopStrategy,
		'Сначала выберите папку Zapret.': text.errorNoZapretFolder,
		'PowerShell завершился с ошибкой без подробностей.': text.errorPowerShellNoDetails,
		'Операция с повышенными правами завершилась с ошибкой.': text.errorElevatedFailed,
		'Zapret Desktop запущен без прав администратора после запроса UAC.':
			text.errorNotElevatedAfterUac,
		'Выберите источник Zapret.': text.errorChooseSource,
		'Выберите локальную папку Zapret.': text.errorChooseLocalFolder,
		'GitHub не вернул архив последнего релиза.': text.errorGithubNoArchive,
		'Некорректная папка релиза.': text.errorBadReleaseFolder,
		'Остановите стратегию перед сменой версии Zapret.': text.errorStopBeforeVersionChange,
		'Нельзя удалить активную версию. Сначала выберите другую версию или локальную папку.':
			text.errorDeleteActiveVersion,
		'Остановите стратегию перед удалением версии.': text.errorStopBeforeVersionDelete,
		'Остановите стратегию перед установкой или обновлением Zapret.': text.errorStopBeforeInstall,
		'В загруженном архиве нет папки Zapret с нужными файлами.': text.errorArchiveNoZapret,
		'Недопустимый режим игрового фильтра.': text.errorGameMode,
		'Недопустимый режим YouTube WS.': text.errorYoutubeMode,
		'Сначала запустите стратегию или службу Zapret.': text.errorStartBeforeDiagnose,
		'Укажите корректный адрес сайта.': text.errorInvalidSiteUrl,
		'Для проверки укажите адрес сайта с HTTP или HTTPS.': text.errorSiteUrlProtocol,
		'Некорректный адрес для теста.': text.errorInvalidTestAddress,
		'Окно приложения недоступно.': text.errorWindowUnavailable,
		'Неизвестная тема оформления.': text.errorUnknownTheme
	}
}
