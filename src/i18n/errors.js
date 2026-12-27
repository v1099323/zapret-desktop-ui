export const errors = {
	ru: {
		errorFolderUnavailable: 'Выбранная папка Zapret недоступна.',
		errorNoStrategies: 'В выбранной папке не найдены сценарии general*.bat.',
		errorMissingZapretPath: 'В выбранной папке не найден обязательный путь: {path}',
		errorWrongZapretPath: 'В выбранной папке неверный обязательный путь: {path}',
		errorFolderBusy: 'Остановите стратегию или службу перед сменой папки Zapret.',
		errorSettingsFormat: 'Файл настроек приложения имеет неверный формат.',
		errorAutostartValue: 'Некорректное значение автозапуска.',
		errorMissingZapretBinary: 'В выбранной папке bin не найден winws.exe или winws2.exe.',
		errorStrategy: 'Выберите один из доступных сценариев.',
		errorServiceActive: 'Служба zapret уже запущена. Сначала остановите её кнопкой «Остановить».',
		errorAlreadyRunning: 'Сценарий уже запущен.',
		errorLaunchMissing:
			'winws.exe или winws2.exe не появились после запуска. Проверьте права администратора и сообщения стратегии.',
		errorServiceStop: 'Служба zapret активна; остановите её кнопкой «Остановить».',
		errorNoProcess: 'Запущенных сценариев не найдено.',
		errorServiceNotRunning: 'Служба zapret не запущена.',
		errorUnknownList: 'Неизвестный пользовательский список.',
		errorListTooLarge: 'Список слишком большой (максимум 256 КБ).',
		errorDomainLine: 'Строка {line}: укажите домен без пробелов (например, example.com).',
		errorIpLine: 'Строка {line}: укажите корректный IPv4/IPv6 адрес или CIDR.',
		errorGeneralEmpty:
			'В list-general-user.txt оставьте хотя бы один домен; комментарии не считаются.',
		errorUacCancelled: 'Запуск с правами администратора отменён в запросе UAC.',
		errorPowerShellTimeout: 'PowerShell не завершился вовремя',
		errorStopStrategy: 'Не удалось остановить текущую стратегию.',
		errorAppReleaseInfo: 'GitHub не вернул информацию о последнем релизе приложения.'
	},
	en: {
		errorFolderUnavailable: 'The selected Zapret folder is unavailable.',
		errorNoStrategies: 'No general*.bat strategies were found in the selected folder.',
		errorMissingZapretPath: 'The required path is missing from the selected folder: {path}',
		errorWrongZapretPath: 'A required path has the wrong type in the selected folder: {path}',
		errorFolderBusy: 'Stop the strategy or service before changing the Zapret folder.',
		errorSettingsFormat: 'The application settings file has an invalid format.',
		errorAutostartValue: 'Invalid auto-start value.',
		errorMissingZapretBinary:
			'Neither winws.exe nor winws2.exe was found in the selected bin folder.',
		errorStrategy: 'Select an available strategy.',
		errorServiceActive:
			'The zapret service is already running. Stop it first using the Stop button.',
		errorAlreadyRunning: 'A strategy is already running.',
		errorLaunchMissing:
			'Neither winws.exe nor winws2.exe appeared after launch. Check administrator permissions and strategy output.',
		errorServiceStop: 'The zapret service is active; stop it using the Stop button.',
		errorNoProcess: 'No running strategy was found.',
		errorServiceNotRunning: 'The zapret service is not running.',
		errorUnknownList: 'Unknown user list.',
		errorListTooLarge: 'The list is too large (maximum 256 KB).',
		errorDomainLine: 'Line {line}: enter a domain without spaces (for example, example.com).',
		errorIpLine: 'Line {line}: enter a valid IPv4/IPv6 address or CIDR.',
		errorGeneralEmpty: 'Keep at least one domain in list-general-user.txt; comments do not count.',
		errorUacCancelled: 'Administrator launch was cancelled in the UAC prompt.',
		errorPowerShellTimeout: 'PowerShell did not finish in time',
		errorStopStrategy: 'Could not stop the current strategy.',
		errorAppReleaseInfo: 'GitHub did not return information about the latest app release.'
	},
	ja: {
		errorFolderUnavailable: '選択した Zapret フォルダーを利用できません。',
		errorNoStrategies: '選択したフォルダーに general*.bat が見つかりません。',
		errorMissingZapretPath: '選択したフォルダーに必須パスがありません: {path}',
		errorWrongZapretPath: '選択したフォルダーの必須パスの種類が正しくありません: {path}',
		errorFolderBusy: 'フォルダーを変更する前にストラテジーまたはサービスを停止してください。',
		errorSettingsFormat: 'アプリ設定ファイルの形式が正しくありません。',
		errorAutostartValue: '自動起動の値が正しくありません。',
		errorMissingZapretBinary:
			'選択した bin フォルダーに winws.exe または winws2.exe がありません。',
		errorStrategy: '利用可能なストラテジーを選択してください。',
		errorServiceActive: 'zapret サービスはすでに実行中です。停止ボタンで停止してください。',
		errorAlreadyRunning: 'ストラテジーはすでに実行中です。',
		errorLaunchMissing:
			'起動後に winws.exe / winws2.exe が見つかりません。管理者権限とストラテジーの出力を確認してください。',
		errorServiceStop: 'zapret サービスが実行中です。停止ボタンで停止してください。',
		errorNoProcess: '実行中のストラテジーが見つかりません。',
		errorServiceNotRunning: 'zapret サービスは実行されていません。',
		errorUnknownList: '不明なユーザーリストです。',
		errorListTooLarge: 'リストが大きすぎます（最大 256 KB）。',
		errorDomainLine: '行 {line}: 空白を含まないドメインを入力してください（例: example.com）。',
		errorIpLine: '行 {line}: 有効な IPv4/IPv6 アドレスまたは CIDR を入力してください。',
		errorGeneralEmpty:
			'list-general-user.txt にはコメント以外のドメインを 1 件以上残してください。',
		errorUacCancelled: 'UAC で管理者としての起動がキャンセルされました。',
		errorPowerShellTimeout: 'PowerShell が時間内に終了しませんでした',
		errorStopStrategy: '現在のストラテジーを停止できませんでした。',
		errorAppReleaseInfo: 'GitHub からアプリの最新リリース情報を取得できませんでした。'
	}
}
