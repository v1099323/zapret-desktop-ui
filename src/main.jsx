import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const gameOptions = [
	['disabled', 'gameDisabled'],
	['all', 'gameAll'],
	['tcp', 'gameTcp'],
	['udp', 'gameUdp'],
];

const youtubeOptions = [
	['disabled', 'youtubeDisabled'],
	['ws-fake', 'youtubeFake'],
	['ws-disorder', 'youtubeDisorder'],
	['ws-disorder2', 'youtubeDisorder2'],
];

const userListDefinitions = [
	{
		key: 'general',
		title: 'listGeneralTitle',
		fileName: 'list-general-user.txt',
		description: 'listGeneralDescription',
	},
	{
		key: 'exclude',
		title: 'listExcludeTitle',
		fileName: 'list-exclude-user.txt',
		description: 'listExcludeDescription',
	},
	{
		key: 'ipset',
		title: 'listIpsetTitle',
		fileName: 'ipset-exclude-user.txt',
		description: 'listIpsetDescription',
	},
];

const themeOptions = [
	['green', 'themeGreen'],
	['purple', 'themePurple'],
	['ocean', 'themeOcean'],
	['amber', 'themeAmber'],
	['rose', 'themeRose'],
];

const strategyTestEndpoints = [
	['DiscordMain', 'discord.com', 'https://discord.com'],
	['DiscordGateway', 'gateway.discord.gg', 'https://gateway.discord.gg'],
	['DiscordCDN', 'cdn.discordapp.com', 'https://cdn.discordapp.com'],
	['DiscordUpdates', 'updates.discord.com', 'https://updates.discord.com'],
	['YouTubeWeb', 'youtube.com', 'https://youtube.com'],
	['YouTubeShort', 'youtu.be', 'https://youtu.be'],
	['YouTubeImage', 'i.ytimg.com', 'https://i.ytimg.com'],
	['YouTubeVideoRedirect', 'googlevideo.com', null],
	['GoogleMain', 'google.com', 'https://google.com'],
	['GoogleGstatic', 'fonts.gstatic.com', 'https://fonts.gstatic.com'],
	['CloudflareWeb', 'cloudflare.com', 'https://cloudflare.com'],
	['CloudflareCDN', 'cdnjs.cloudflare.com', 'https://cdnjs.cloudflare.com'],
	['CloudflareDNS1111', '1.1.1.1', null, false],
	['CloudflareDNS1001', '1.0.0.1', null, false],
	['GoogleDNS8888', '8.8.8.8', null, false],
	['GoogleDNS8844', '8.8.4.4', null, false],
].map(([name, host, httpUrl, tlsSupported = true]) => ({
	name,
	host,
	httpUrl,
	tlsSupported,
}));

function getTestTone(result) {
	const checks = [result.http, result.tls12, result.tls13].filter(
		value => value !== 'UNSUP',
	);
	if (checks.length && checks.every(value => value === 'ERROR')) return 'red';
	const ping = Number.parseInt(result.ping, 10);
	if (
		checks.some(value => value === 'ERROR') ||
		!Number.isFinite(ping) ||
		ping > 150
	)
		return 'yellow';
	return 'green';
}

function getSiteTone(check) {
	if (!check.ok) return 'red';
	return check.latency > 150 ? 'yellow' : 'green';
}

const translations = {
	ru: {
		brandTag: 'УПРАВЛЕНИЕ',
		themeLabel: 'Тема оформления',
		languageLabel: 'Язык интерфейса',
		systemLanguage: 'Системный',
		themeGreen: 'Зелёная',
		themePurple: 'Фиолетовая',
		themeOcean: 'Океанская',
		themeAmber: 'Янтарная',
		themeRose: 'Розовая',
		settingsButton: 'Настройки приложения',
		appSettingsTitle: 'Настройки приложения',
		autoStart: 'Запускать вместе с Windows',
		autoStartDescription: 'Открывать Zapret автоматически при входе в систему.',
		zapretFolder: 'Папка Zapret',
		chooseZapretFolder: 'Выбрать папку с Zapret',
		changeZapretFolder: 'Сменить папку',
		loadingSettings: 'Загрузка…',
		errorFolderUnavailable: 'Выбранная папка Zapret недоступна.',
		errorNoStrategies: 'В выбранной папке не найдены сценарии general*.bat.',
		errorMissingZapretPath:
			'В выбранной папке не найден обязательный путь: {path}',
		errorWrongZapretPath:
			'В выбранной папке неверный обязательный путь: {path}',
		errorFolderBusy:
			'Остановите стратегию или службу перед сменой папки Zapret.',
		errorSettingsFormat: 'Файл настроек приложения имеет неверный формат.',
		errorAutostartValue: 'Некорректное значение автозапуска.',
		errorMissingZapretBinary:
			'В выбранной папке bin не найден winws.exe или winws2.exe.',
		windowMinimize: 'Свернуть',
		windowClose: 'Закрыть',
		connectionService: 'Служба работает',
		connectionProcess: 'Сценарий работает',
		connectionInactive: 'Не запущен',
		heroEyebrow: 'УПРАВЛЕНИЕ СЦЕНАРИЕМ',
		heroRunning: 'Всё под контролем.',
		heroReady: 'Готов к запуску.',
		heroDescription: 'Выберите сценарий и управляйте им без командной строки.',
		closeNotice: 'Закрыть',
		runnerEyebrow: 'ЗАПУСК',
		strategyTitle: 'Стратегия',
		activeService: 'СЛУЖБА WINDOWS',
		activeStrategy: 'АКТИВНАЯ СТРАТЕГИЯ',
		activeProcess: 'АКТИВНЫЙ ПРОЦЕСС',
		selectedForLaunch: 'ВЫБРАНА ДЛЯ ЗАПУСКА',
		windowsService: 'Служба Windows',
		running: 'РАБОТАЕТ',
		ready: 'ГОТОВА',
		noStrategy: 'Не выбрана',
		fileLabel: 'Файл сценария',
		refreshStatus: 'Обновить статус ↻',
		start: 'Запустить',
		stop: 'Остановить',
		adminHint: 'Приложение запущено с правами администратора.',
		uacHint: 'При запуске или остановке Windows запросит подтверждение UAC.',
		settingsEyebrow: 'ПАРАМЕТРЫ',
		settingsTitle: 'Настройки',
		gameFilter: 'Игровой фильтр',
		gameDisabled: 'Выключен',
		gameAll: 'TCP + UDP',
		gameTcp: 'Только TCP',
		gameUdp: 'Только UDP',
		youtubeWs: 'YouTube WS',
		youtubeDisabled: 'Выключен',
		youtubeFake: 'Fake',
		youtubeDisorder: 'Disorder',
		youtubeDisorder2: 'Disorder 2',
		restartHint: 'Изменения вступят в силу после перезапуска сценария.',
		userLists: 'Пользовательские списки',
		chooseUserList: 'Выбор пользовательского списка',
		listGeneralTitle: 'Общий список',
		listGeneralDescription: 'Домены для обработки выбранной стратегией.',
		listExcludeTitle: 'Исключения',
		listExcludeDescription: 'Домены, которые нужно исключить из обработки.',
		listIpsetTitle: 'IP-исключения',
		listIpsetDescription:
			'IPv4/IPv6 адреса и подсети CIDR, исключаемые из обработки.',
		unsaved: 'НЕ СОХРАНЕНО',
		saved: 'СОХРАНЕНО',
		listFormat: 'По одной записи на строку; строки с # — комментарии.',
		applyNextRun: 'Изменения применятся при следующем запуске.',
		save: 'Сохранить',
		localControl: 'Локальное управление · {count} сценариев',
		actionStarted: 'Стратегия запущена.',
		actionSwitched: 'Стратегия сменена.',
		switchingStrategy: 'Смена стратегии…',
		actionStopped: 'Запущенный сценарий остановлен.',
		serviceStopped: 'Служба zapret остановлена.',
		gameSaved:
			'Настройка игрового фильтра сохранена. Перезапустите сценарий, чтобы применить её.',
		youtubeSaved:
			'Настройка YouTube WS сохранена. Перезапустите сценарий, чтобы применить её.',
		errorStrategy: 'Выберите один из доступных сценариев.',
		errorServiceActive:
			'Служба zapret уже запущена. Сначала остановите её кнопкой «Остановить».',
		errorAlreadyRunning: 'Сценарий уже запущен.',
		errorLaunchMissing:
			'winws.exe или winws2.exe не появились после запуска. Проверьте права администратора и сообщения стратегии.',
		errorServiceStop:
			'Служба zapret активна; остановите её кнопкой «Остановить».',
		errorNoProcess: 'Запущенных сценариев не найдено.',
		errorServiceNotRunning: 'Служба zapret не запущена.',
		errorUnknownList: 'Неизвестный пользовательский список.',
		errorListTooLarge: 'Список слишком большой (максимум 256 КБ).',
		errorDomainLine:
			'Строка {line}: укажите домен без пробелов (например, example.com).',
		errorIpLine: 'Строка {line}: укажите корректный IPv4/IPv6 адрес или CIDR.',
		errorGeneralEmpty:
			'В list-general-user.txt оставьте хотя бы один домен; комментарии не считаются.',
		errorUacCancelled: 'Запуск с правами администратора отменён в запросе UAC.',
		errorPowerShellTimeout: 'PowerShell не завершился вовремя',
		errorStopStrategy: 'Не удалось остановить текущую стратегию.',
		listSaved: 'Список {file} сохранён.',
		switchStrategy: 'Сменить стратегию',
	},
	en: {
		brandTag: 'DESKTOP CONTROL',
		themeLabel: 'Theme',
		languageLabel: 'Language',
		systemLanguage: 'System default',
		themeGreen: 'Green',
		themePurple: 'Violet',
		themeOcean: 'Ocean blue',
		themeAmber: 'Amber',
		themeRose: 'Rose',
		settingsButton: 'Application settings',
		appSettingsTitle: 'Application settings',
		autoStart: 'Launch when Windows starts',
		autoStartDescription: 'Open Zapret automatically when you sign in.',
		zapretFolder: 'Zapret folder',
		chooseZapretFolder: 'Choose Zapret folder',
		changeZapretFolder: 'Change folder',
		loadingSettings: 'Loading…',
		errorFolderUnavailable: 'The selected Zapret folder is unavailable.',
		errorNoStrategies:
			'No general*.bat strategies were found in the selected folder.',
		errorMissingZapretPath:
			'The required path is missing from the selected folder: {path}',
		errorWrongZapretPath:
			'A required path has the wrong type in the selected folder: {path}',
		errorFolderBusy:
			'Stop the strategy or service before changing the Zapret folder.',
		errorSettingsFormat: 'The application settings file has an invalid format.',
		errorAutostartValue: 'Invalid auto-start value.',
		errorMissingZapretBinary:
			'Neither winws.exe nor winws2.exe was found in the selected bin folder.',
		windowMinimize: 'Minimize',
		windowClose: 'Close',
		connectionService: 'Service is running',
		connectionProcess: 'Strategy is running',
		connectionInactive: 'Stopped',
		heroEyebrow: 'STRATEGY CONTROL',
		heroRunning: 'All systems go.',
		heroReady: 'Ready to start.',
		heroDescription:
			'Choose a strategy and control it without the command line.',
		closeNotice: 'Close',
		runnerEyebrow: 'LAUNCH',
		strategyTitle: 'Strategy',
		activeService: 'WINDOWS SERVICE',
		activeStrategy: 'ACTIVE STRATEGY',
		activeProcess: 'ACTIVE PROCESS',
		selectedForLaunch: 'SELECTED TO LAUNCH',
		windowsService: 'Windows service',
		running: 'RUNNING',
		ready: 'READY',
		noStrategy: 'None selected',
		fileLabel: 'Strategy file',
		refreshStatus: 'Refresh status ↻',
		start: 'Start',
		stop: 'Stop',
		adminHint: 'The app is running as administrator.',
		uacHint: 'Windows will ask for UAC approval when starting or stopping.',
		settingsEyebrow: 'OPTIONS',
		settingsTitle: 'Settings',
		gameFilter: 'Game filter',
		gameDisabled: 'Disabled',
		gameAll: 'TCP + UDP',
		gameTcp: 'TCP only',
		gameUdp: 'UDP only',
		youtubeWs: 'YouTube WS',
		youtubeDisabled: 'Disabled',
		youtubeFake: 'Fake',
		youtubeDisorder: 'Disorder',
		youtubeDisorder2: 'Disorder 2',
		restartHint: 'Changes take effect after restarting the strategy.',
		userLists: 'User lists',
		chooseUserList: 'Choose a user list',
		listGeneralTitle: 'General list',
		listGeneralDescription: 'Domains processed by the selected strategy.',
		listExcludeTitle: 'Exclusions',
		listExcludeDescription: 'Domains to exclude from processing.',
		listIpsetTitle: 'IP exclusions',
		listIpsetDescription:
			'IPv4/IPv6 addresses and CIDR subnets excluded from processing.',
		unsaved: 'UNSAVED',
		saved: 'SAVED',
		listFormat: 'One entry per line; lines starting with # are comments.',
		applyNextRun: 'Changes apply the next time you start a strategy.',
		save: 'Save',
		localControl: 'Local control · {count} strategies',
		actionStarted: 'Strategy started.',
		actionSwitched: 'Strategy switched.',
		switchingStrategy: 'Switching strategy…',
		actionStopped: 'Strategy stopped.',
		serviceStopped: 'Zapret service stopped.',
		gameSaved: 'Game filter saved. Restart the strategy to apply it.',
		youtubeSaved: 'YouTube WS setting saved. Restart the strategy to apply it.',
		errorStrategy: 'Select an available strategy.',
		errorServiceActive:
			'The zapret service is already running. Stop it first using the Stop button.',
		errorAlreadyRunning: 'A strategy is already running.',
		errorLaunchMissing:
			'Neither winws.exe nor winws2.exe appeared after launch. Check administrator permissions and strategy output.',
		errorServiceStop:
			'The zapret service is active; stop it using the Stop button.',
		errorNoProcess: 'No running strategy was found.',
		errorServiceNotRunning: 'The zapret service is not running.',
		errorUnknownList: 'Unknown user list.',
		errorListTooLarge: 'The list is too large (maximum 256 KB).',
		errorDomainLine:
			'Line {line}: enter a domain without spaces (for example, example.com).',
		errorIpLine: 'Line {line}: enter a valid IPv4/IPv6 address or CIDR.',
		errorGeneralEmpty:
			'Keep at least one domain in list-general-user.txt; comments do not count.',
		errorUacCancelled: 'Administrator launch was cancelled in the UAC prompt.',
		errorPowerShellTimeout: 'PowerShell did not finish in time',
		errorStopStrategy: 'Could not stop the current strategy.',
		listSaved: 'Saved {file}.',
		switchStrategy: 'Switch strategy',
	},
	ja: {
		brandTag: 'デスクトップ管理',
		themeLabel: 'テーマ',
		languageLabel: '言語',
		systemLanguage: 'システム設定',
		themeGreen: 'グリーン',
		themePurple: 'パープル',
		themeOcean: 'オーシャンブルー',
		themeAmber: 'アンバー',
		themeRose: 'ローズ',
		settingsButton: 'アプリ設定',
		appSettingsTitle: 'アプリ設定',
		autoStart: 'Windows 起動時に実行',
		autoStartDescription: 'サインイン時に Zapret を自動で開きます。',
		zapretFolder: 'Zapret フォルダー',
		chooseZapretFolder: 'Zapret フォルダーを選択',
		changeZapretFolder: 'フォルダーを変更',
		loadingSettings: '読み込み中…',
		errorFolderUnavailable: '選択した Zapret フォルダーを利用できません。',
		errorNoStrategies: '選択したフォルダーに general*.bat が見つかりません。',
		errorMissingZapretPath: '選択したフォルダーに必須パスがありません: {path}',
		errorWrongZapretPath:
			'選択したフォルダーの必須パスの種類が正しくありません: {path}',
		errorFolderBusy:
			'フォルダーを変更する前にストラテジーまたはサービスを停止してください。',
		errorSettingsFormat: 'アプリ設定ファイルの形式が正しくありません。',
		errorAutostartValue: '自動起動の値が正しくありません。',
		errorMissingZapretBinary:
			'選択した bin フォルダーに winws.exe または winws2.exe がありません。',
		windowMinimize: '最小化',
		windowClose: '閉じる',
		connectionService: 'サービス実行中',
		connectionProcess: 'ストラテジー実行中',
		connectionInactive: '停止中',
		heroEyebrow: 'ストラテジー管理',
		heroRunning: '正常に動作しています。',
		heroReady: '起動準備完了。',
		heroDescription:
			'コマンドラインを使わずにストラテジーを選択・管理できます。',
		closeNotice: '閉じる',
		runnerEyebrow: '起動',
		strategyTitle: 'ストラテジー',
		activeService: 'WINDOWS サービス',
		activeStrategy: '実行中のストラテジー',
		activeProcess: '実行中のプロセス',
		selectedForLaunch: '起動するストラテジー',
		windowsService: 'Windows サービス',
		running: '実行中',
		ready: '準備完了',
		noStrategy: '未選択',
		fileLabel: 'ストラテジーファイル',
		refreshStatus: '状態を更新 ↻',
		start: '起動',
		stop: '停止',
		adminHint: '管理者として実行中です。',
		uacHint: '起動または停止時に Windows の UAC 確認が表示されます。',
		settingsEyebrow: 'オプション',
		settingsTitle: '設定',
		gameFilter: 'ゲームフィルター',
		gameDisabled: '無効',
		gameAll: 'TCP + UDP',
		gameTcp: 'TCP のみ',
		gameUdp: 'UDP のみ',
		youtubeWs: 'YouTube WS',
		youtubeDisabled: '無効',
		youtubeFake: 'Fake',
		youtubeDisorder: 'Disorder',
		youtubeDisorder2: 'Disorder 2',
		restartHint: '変更はストラテジーの再起動後に適用されます。',
		userLists: 'ユーザーリスト',
		chooseUserList: 'ユーザーリストを選択',
		listGeneralTitle: '一般リスト',
		listGeneralDescription: '選択したストラテジーで処理するドメイン。',
		listExcludeTitle: '除外リスト',
		listExcludeDescription: '処理から除外するドメイン。',
		listIpsetTitle: 'IP 除外',
		listIpsetDescription:
			'処理から除外する IPv4/IPv6 アドレスと CIDR サブネット。',
		unsaved: '未保存',
		saved: '保存済み',
		listFormat: '1 行に 1 件入力してください。# で始まる行はコメントです。',
		applyNextRun: '変更は次回の起動時に適用されます。',
		save: '保存',
		localControl: 'ローカル管理 · ストラテジー {count} 件',
		actionStarted: 'ストラテジーを起動しました。',
		actionSwitched: 'ストラテジーを切り替えました。',
		switchingStrategy: 'ストラテジーを切り替え中…',
		actionStopped: 'ストラテジーを停止しました。',
		serviceStopped: 'zapret サービスを停止しました。',
		gameSaved:
			'ゲームフィルターを保存しました。適用するには再起動してください。',
		youtubeSaved:
			'YouTube WS 設定を保存しました。適用するには再起動してください。',
		errorStrategy: '利用可能なストラテジーを選択してください。',
		errorServiceActive:
			'zapret サービスはすでに実行中です。停止ボタンで停止してください。',
		errorAlreadyRunning: 'ストラテジーはすでに実行中です。',
		errorLaunchMissing:
			'起動後に winws.exe / winws2.exe が見つかりません。管理者権限とストラテジーの出力を確認してください。',
		errorServiceStop:
			'zapret サービスが実行中です。停止ボタンで停止してください。',
		errorNoProcess: '実行中のストラテジーが見つかりません。',
		errorServiceNotRunning: 'zapret サービスは実行されていません。',
		errorUnknownList: '不明なユーザーリストです。',
		errorListTooLarge: 'リストが大きすぎます（最大 256 KB）。',
		errorDomainLine:
			'行 {line}: 空白を含まないドメインを入力してください（例: example.com）。',
		errorIpLine:
			'行 {line}: 有効な IPv4/IPv6 アドレスまたは CIDR を入力してください。',
		errorGeneralEmpty:
			'list-general-user.txt にはコメント以外のドメインを 1 件以上残してください。',
		errorUacCancelled: 'UAC で管理者としての起動がキャンセルされました。',
		errorPowerShellTimeout: 'PowerShell が時間内に終了しませんでした',
		errorStopStrategy: '現在のストラテジーを停止できませんでした。',
		listSaved: '{file} を保存しました。',
		switchStrategy: 'ストラテジーを切り替える',
	},
};

function getSystemLanguage() {
	const systemLanguage =
		navigator.language ||
		Intl.DateTimeFormat().resolvedOptions().locale ||
		'ru';
	if (systemLanguage.toLowerCase().startsWith('ja')) return 'ja';
	if (systemLanguage.toLowerCase().startsWith('en')) return 'en';
	return 'ru';
}

function localizeMessage(message, text) {
	const exactMessages = {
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
		'Запуск с правами администратора отменён в запросе UAC.':
			text.errorUacCancelled,
		'Не удалось остановить текущую стратегию.': text.errorStopStrategy,
	};
	if (exactMessages[message]) return exactMessages[message];
	if (message.startsWith('Служба zapret уже запущена.'))
		return text.errorServiceActive;
	if (message.startsWith('Служба zapret активна;'))
		return text.errorServiceStop;
	const domainLine = message.match(/^Строка (\d+): укажите домен/);
	if (domainLine) return text.errorDomainLine.replace('{line}', domainLine[1]);
	const ipLine = message.match(/^Строка (\d+): укажите корректный IPv4\/IPv6/);
	if (ipLine) return text.errorIpLine.replace('{line}', ipLine[1]);
	const savedList = message.match(
		/^(list-[\w-]+\.txt|ipset-exclude-user\.txt) сохранён\.$/,
	);
	if (savedList) return text.listSaved.replace('{file}', savedList[1]);
	const powerShellTimeout = message.match(
		/^PowerShell не завершился вовремя(?: \(([^)]+)\))?/,
	);
	if (powerShellTimeout) {
		return `${text.errorPowerShellTimeout}${powerShellTimeout[1] ? ` (${powerShellTimeout[1]})` : ''}.`;
	}
	return message;
}

function localizeSettingsError(message, text) {
	const exactMessages = {
		'Выбранная папка Zapret недоступна.': text.errorFolderUnavailable,
		'В выбранной папке не найдены сценарии general*.bat.':
			text.errorNoStrategies,
		'Остановите стратегию или службу перед сменой папки Zapret.':
			text.errorFolderBusy,
		'Файл настроек приложения имеет неверный формат.': text.errorSettingsFormat,
		'Некорректное значение автозапуска.': text.errorAutostartValue,
		'В выбранной папке bin не найден winws.exe или winws2.exe.':
			text.errorMissingZapretBinary,
	};
	if (exactMessages[message]) return exactMessages[message];
	const missingPath = message.match(
		/^В выбранной папке не найден обязательный путь: (.+)$/,
	);
	if (missingPath)
		return text.errorMissingZapretPath.replace('{path}', missingPath[1]);
	const wrongPath = message.match(
		/^В выбранной папке неверный обязательный путь: (.+)$/,
	);
	if (wrongPath)
		return text.errorWrongZapretPath.replace('{path}', wrongPath[1]);
	return message;
}

function App() {
	const [state, setState] = useState(null);
	const [appSettings, setAppSettings] = useState(null);
	const [settingsOpen, setSettingsOpen] = useState(false);
	const [settingsBusy, setSettingsBusy] = useState(false);
	const [settingsError, setSettingsError] = useState('');
	const [githubUpdate, setGithubUpdate] = useState(null);
	const [githubInstallations, setGithubInstallations] = useState([]);
	const [theme, setTheme] = useState(
		() => localStorage.getItem('zapret-theme') || 'green',
	);
	const [language, setLanguage] = useState(() => {
		const savedLanguage = localStorage.getItem('zapret-language');
		return ['system', 'en', 'ja'].includes(savedLanguage)
			? savedLanguage
			: 'system';
	});
	const [selectedStrategy, setSelectedStrategy] = useState('');
	const [activeStrategy, setActiveStrategy] = useState(
		() => localStorage.getItem('zapret-active-strategy') || '',
	);
	const [userLists, setUserLists] = useState({
		general: '',
		exclude: '',
		ipset: '',
	});
	const [dirtyLists, setDirtyLists] = useState({
		general: false,
		exclude: false,
		ipset: false,
	});
	const [busy, setBusy] = useState(false);
	const [switchingStrategy, setSwitchingStrategy] = useState(false);
	const [notice, setNotice] = useState(null);
	const [activeList, setActiveList] = useState('general');
	const [diagnosticSite, setDiagnosticSite] = useState('discord.com');
	const [diagnosticSites, setDiagnosticSites] = useState(
		'discord.com\nyoutube.com',
	);
	const [diagnosticBusy, setDiagnosticBusy] = useState(false);
	const [siteDiagnostic, setSiteDiagnostic] = useState(null);
	const [strategyDiagnostics, setStrategyDiagnostics] = useState([]);
	const [comparisonTop, setComparisonTop] = useState([]);
	const [comparisonActive, setComparisonActive] = useState(false);
	const [comparisonStopRequested, setComparisonStopRequested] = useState(false);
	const [diagnosticTab, setDiagnosticTab] = useState(0);
	const [strategyTestOutput, setStrategyTestOutput] = useState([]);
	const [strategyTestResults, setStrategyTestResults] = useState([]);
	const [strategyTestTop, setStrategyTestTop] = useState([]);
	const [strategyTestCompleted, setStrategyTestCompleted] = useState(false);
	const [strategyTestActive, setStrategyTestActive] = useState(false);
	const [strategyTestStopRequested, setStrategyTestStopRequested] =
		useState(false);
	const busyRef = useRef(false);
	const strategyTestAbortRef = useRef(false);
	const comparisonAbortRef = useRef(false);
	const dirtyListsRef = useRef({
		general: false,
		exclude: false,
		ipset: false,
	});
	const languageCode = language === 'system' ? getSystemLanguage() : language;
	const text = translations[languageCode];
	const selectedZapretSource = appSettings?.source === 'github' ? 'github' : 'local';
	const activeSourceHint = state?.service.running
		? 'Работает служба Windows; источник определяет её установленная конфигурация.'
		: state?.process.roots?.length
			? `Активная стратегия запущена из: ${state.process.roots.join(', ')}`
			: activeStrategy
				? `Стратегия ${activeStrategy.replace(/\.bat$/i, '')} запущена приложением из ${selectedZapretSource === 'github' ? `GitHub Flowseal ${appSettings?.githubVersion || ''}` : 'выбранной локальной папки'}.`
				: 'Стратегия запущена вне приложения; Windows не предоставила путь к её папке.';

	useEffect(() => {
		document.documentElement.dataset.theme = theme;
		localStorage.setItem('zapret-theme', theme);
		window.zapret.setTheme(theme).catch(error => {
			setNotice({ type: 'error', text: error.message });
		});
	}, [theme]);

	useEffect(() => {
		if (notice?.type !== 'success') return undefined;
		const timer = window.setTimeout(() => setNotice(null), 3000);
		return () => window.clearTimeout(timer);
	}, [notice]);

	useEffect(() => {
		localStorage.setItem('zapret-language', language);
	}, [language]);

	useEffect(() => {
		if (!settingsOpen) return undefined;
		const handleKeyDown = event => {
			if (event.key === 'Escape') {
				setSettingsOpen(false);
				setSettingsError('');
			}
		};
		document.addEventListener('keydown', handleKeyDown);
		return () => document.removeEventListener('keydown', handleKeyDown);
	}, [settingsOpen, settingsBusy]);

	useEffect(() => {
		window.zapret
			.getAppSettings()
			.then(setAppSettings)
			.catch(error => {
				setSettingsError(error.message);
				setAppSettings({ root: null, rootError: '', runAtStartup: false });
			});
	}, []);

	const refresh = useCallback(async () => {
		try {
			const nextState = await window.zapret.getState();
			setState(nextState);
			setSelectedStrategy(current => {
				if (current) return current;
				const rememberedStrategy = localStorage.getItem(
					'zapret-active-strategy',
				);
				if (
					nextState.process.running &&
					nextState.strategies.includes(rememberedStrategy)
				) {
					return rememberedStrategy;
				}
				return nextState.strategies[0] || '';
			});
			setUserLists(current => ({
				general: dirtyListsRef.current.general
					? current.general
					: nextState.userLists.general,
				exclude: dirtyListsRef.current.exclude
					? current.exclude
					: nextState.userLists.exclude,
				ipset: dirtyListsRef.current.ipset
					? current.ipset
					: nextState.userLists.ipset,
			}));
			if (!nextState.process.running && !busyRef.current) {
				setActiveStrategy('');
				localStorage.removeItem('zapret-active-strategy');
			}
			return nextState;
		} catch (error) {
			setNotice({ type: 'error', text: localizeMessage(error.message, text) });
			return null;
		}
	}, [text]);

	useEffect(() => {
		if (!appSettings?.root) return undefined;
		refresh();
		const timer = window.setInterval(refresh, 3000);
		return () => window.clearInterval(timer);
	}, [refresh, appSettings?.root]);

	async function perform(action, isSwitchingStrategy = false) {
		busyRef.current = true;
		setBusy(true);
		setSwitchingStrategy(isSwitchingStrategy);
		setNotice(null);
		try {
			const result = await action();
			setNotice({
				type: 'success',
				text: localizeMessage(result.message, text),
			});
		} catch (error) {
			setNotice({ type: 'error', text: localizeMessage(error.message, text) });
			const latestState = await refresh();
			if (!latestState?.process.running) {
				setActiveStrategy('');
				localStorage.removeItem('zapret-active-strategy');
			}
		} finally {
			busyRef.current = false;
			setBusy(false);
			setSwitchingStrategy(false);
			await refresh();
		}
	}

	function updateUserList(name, content) {
		setUserLists(current => ({ ...current, [name]: content }));
		const nextDirty = { ...dirtyListsRef.current, [name]: true };
		dirtyListsRef.current = nextDirty;
		setDirtyLists(nextDirty);
	}

	async function saveUserList(name) {
		await perform(async () => {
			const result = await window.zapret.saveUserList(name, userLists[name]);
			const nextDirty = { ...dirtyListsRef.current, [name]: false };
			dirtyListsRef.current = nextDirty;
			setDirtyLists(nextDirty);
			return result;
		});
	}

	async function diagnoseSite() {
		setDiagnosticBusy(true);
		setSiteDiagnostic(null);
		try {
			setSiteDiagnostic(await window.zapret.diagnoseSite(diagnosticSite));
		} catch (error) {
			setSiteDiagnostic({ ok: false, error: error.message });
		} finally {
			setDiagnosticBusy(false);
		}
	}

	async function compareStrategies() {
		if (!state?.process.running || state.service.running) {
			setNotice({
				type: 'error',
				text: 'Для сравнения запустите стратегию из приложения и остановите службу Windows.',
			});
			return;
		}
		const sites = [
			...new Set(
				diagnosticSites
					.split(/\r?\n/)
					.map(site => site.trim())
					.filter(Boolean),
			),
		].slice(0, 8);
		if (!sites.length) return;
		const originalStrategy = activeStrategy || selectedStrategy;
		let currentStrategy = originalStrategy;
		setDiagnosticBusy(true);
		setStrategyDiagnostics([]);
		setComparisonTop([]);
		setComparisonActive(true);
		setComparisonStopRequested(false);
		comparisonAbortRef.current = false;
		try {
			const results = [];
			for (const strategy of state.strategies) {
				if (comparisonAbortRef.current) break;
				if (strategy !== originalStrategy)
					await window.zapret.switchStrategy(strategy);
				currentStrategy = strategy;
				if (comparisonAbortRef.current) break;
				await new Promise(resolve => window.setTimeout(resolve, 1200));
				const checks = await Promise.all(
					sites.map(site => window.zapret.diagnoseSite(site)),
				);
				results.push({
					strategy,
					checks,
					score: checks.filter(check => check.ok).length,
				});
				setStrategyDiagnostics([...results]);
			}
			if (!comparisonAbortRef.current) {
				const bestThree = [...results]
					.sort((a, b) => b.score - a.score)
					.slice(0, 3);
				setComparisonTop(bestThree);
				const best = bestThree[0];
				if (best)
					setNotice({
						type: 'success',
						text: `Лучший результат: ${best.strategy.replace(/\.bat$/i, '')} (${best.score}/${sites.length} сайтов доступны).`,
					});
			} else {
				setNotice({
					type: 'success',
					text: 'Проверка остановлена. Исходная стратегия восстановлена.',
				});
			}
		} catch (error) {
			setNotice({ type: 'error', text: error.message });
		} finally {
			if (originalStrategy && originalStrategy !== currentStrategy) {
				try {
					await window.zapret.switchStrategy(originalStrategy);
				} catch (error) {
					setNotice({
						type: 'error',
						text: `Не удалось вернуть стратегию ${originalStrategy}: ${error.message}`,
					});
				}
			}
			setActiveStrategy(originalStrategy);
			localStorage.setItem('zapret-active-strategy', originalStrategy);
			setDiagnosticBusy(false);
			setComparisonActive(false);
			setComparisonStopRequested(false);
			await refresh();
		}
	}

	async function runStrategyTests() {
		if (!state?.process.running || state.service.running) {
			setNotice({
				type: 'error',
				text: 'Запусти стратегию в приложении и останови службу Windows перед тестом.',
			});
			return;
		}
		const originalStrategy = activeStrategy || selectedStrategy;
		if (!originalStrategy) return;
		let currentStrategy = originalStrategy;
		setDiagnosticBusy(true);
		setStrategyTestActive(true);
		setStrategyTestStopRequested(false);
		strategyTestAbortRef.current = false;
		busyRef.current = true;
		setBusy(true);
		setStrategyTestOutput(['Запуск тестов стратегий…']);
		setStrategyTestResults([]);
		setStrategyTestTop([]);
		setStrategyTestCompleted(false);
		const collected = [];
		let completed = false;
		try {
			for (let index = 0; index < state.strategies.length; index += 1) {
				if (strategyTestAbortRef.current) break;
				const strategy = state.strategies[index];
				if (strategy !== currentStrategy)
					await window.zapret.switchStrategy(strategy);
				currentStrategy = strategy;
				if (strategyTestAbortRef.current) break;
				setStrategyTestOutput(lines => [
					...lines,
					`[${index + 1}/${state.strategies.length}] ${strategy}`,
					'------------------------------------------------------------',
					'> Starting config...',
					'> Running tests...',
				]);
				const rows = (
					await Promise.all(
						strategyTestEndpoints.map(endpoint =>
							window.zapret.diagnoseEndpoint(endpoint),
						),
					)
				).map(row => ({ ...row, strategy, tone: getTestTone(row) }));
				collected.push(...rows);
				setStrategyTestResults([...collected]);
				setStrategyTestOutput(lines => [
					...lines,
					...rows.map(
						row =>
							`${row.name.padEnd(24)} HTTP:${row.http.padEnd(5)} TLS1.2:${row.tls12.padEnd(5)} TLS1.3:${row.tls13.padEnd(5)} | Ping: ${row.ping}`,
					),
					'------------------------------------------------------------',
				]);
				if (strategyTestAbortRef.current) break;
			}
			completed = !strategyTestAbortRef.current;
			if (completed) {
				const ranks = state.strategies
					.map(strategy => {
						const strategyRows = collected.filter(
							row => row.strategy === strategy,
						);
						return {
							strategy,
							score: strategyRows.reduce(
								(total, row) =>
									total +
									(row.tone === 'green' ? 2 : row.tone === 'yellow' ? 1 : 0),
								0,
							),
						};
					})
					.sort((a, b) => b.score - a.score)
					.slice(0, 3);
				setStrategyTestTop(ranks);
				setStrategyTestCompleted(true);
			}
			if (strategyTestAbortRef.current)
				setStrategyTestOutput(lines => [
					...lines,
					'Тестирование остановлено пользователем.',
				]);
		} catch (error) {
			setStrategyTestOutput(lines => [...lines, `ERROR: ${error.message}`]);
		} finally {
			if (currentStrategy !== originalStrategy) {
				try {
					await window.zapret.switchStrategy(originalStrategy);
				} catch (error) {
					setStrategyTestOutput(lines => [
						...lines,
						`Не удалось вернуть ${originalStrategy}: ${error.message}`,
					]);
				}
			}
			setActiveStrategy(originalStrategy);
			localStorage.setItem('zapret-active-strategy', originalStrategy);
			setBusy(false);
			busyRef.current = false;
			setDiagnosticBusy(false);
			setStrategyTestActive(false);
			setStrategyTestStopRequested(false);
			await refresh();
		}
	}

	async function launchDiagnosticStrategy(strategy) {
		setDiagnosticBusy(true);
		try {
			await window.zapret.switchStrategy(strategy);
			setSelectedStrategy(strategy);
			setActiveStrategy(strategy);
			localStorage.setItem('zapret-active-strategy', strategy);
			setNotice({
				type: 'success',
				text: `Запущена стратегия ${strategy.replace(/\.bat$/i, '')}.`,
			});
			await refresh();
		} catch (error) {
			setNotice({ type: 'error', text: error.message });
		} finally {
			setDiagnosticBusy(false);
		}
	}

	async function chooseZapretFolder() {
		setSettingsBusy(true);
		setSettingsError('');
		try {
			const result = await window.zapret.chooseZapretFolder();
			if (result.canceled) return;
			if (appSettings?.root !== result.settings.root) {
				setState(null);
				setSelectedStrategy('');
				setActiveStrategy('');
				localStorage.removeItem('zapret-active-strategy');
				setUserLists({ general: '', exclude: '', ipset: '' });
				const cleanLists = { general: false, exclude: false, ipset: false };
				dirtyListsRef.current = cleanLists;
				setDirtyLists(cleanLists);
			}
			setAppSettings(result.settings);
			setSettingsOpen(false);
		} catch (error) {
			setSettingsError(error.message);
		} finally {
			setSettingsBusy(false);
		}
	}

	async function selectZapretSource(source) {
		setSettingsBusy(true);
		setSettingsError('');
		try {
			if (source === 'local' && !appSettings?.localRoot) {
				await chooseZapretFolder();
				return;
			}
			const settings = await window.zapret.setZapretSource(source);
			setAppSettings(settings);
			setState(null);
			await refresh();
		} catch (error) {
			setSettingsError(error.message);
		} finally {
			setSettingsBusy(false);
		}
	}

	async function downloadLatestZapret() {
		setSettingsBusy(true);
		setSettingsError('');
		try {
			const settings = await window.zapret.installGithubZapret();
			setAppSettings(settings);
			setGithubInstallations(await window.zapret.listGithubInstalls());
			setState(null);
			await refresh();
			const update = await window.zapret.checkGithubUpdate();
			setGithubUpdate(update);
		} catch (error) {
			setSettingsError(error.message);
		} finally {
			setSettingsBusy(false);
		}
	}

	async function checkGithubZapretUpdate() {
		setSettingsBusy(true);
		setSettingsError('');
		try {
			setGithubUpdate(await window.zapret.checkGithubUpdate());
		} catch (error) {
			setSettingsError(error.message);
		} finally {
			setSettingsBusy(false);
		}
	}

	async function openSettings() {
		setSettingsError('');
		setSettingsOpen(true);
		try {
			setGithubInstallations(await window.zapret.listGithubInstalls());
		} catch (error) {
			setSettingsError(error.message);
		}
	}

	async function selectGithubInstallation(installation) {
		setSettingsBusy(true);
		setSettingsError('');
		try {
			const settings = await window.zapret.selectGithubInstall(
				installation.path,
			);
			setAppSettings(settings);
			setGithubInstallations(await window.zapret.listGithubInstalls());
			setState(null);
			await refresh();
		} catch (error) {
			setSettingsError(error.message);
		} finally {
			setSettingsBusy(false);
		}
	}

	async function deleteGithubInstallation(installation) {
		setSettingsBusy(true);
		setSettingsError('');
		try {
			setGithubInstallations(
				await window.zapret.deleteGithubInstall(installation.path),
			);
		} catch (error) {
			setSettingsError(error.message);
		} finally {
			setSettingsBusy(false);
		}
	}

	async function updateAutoStart(enabled) {
		setSettingsBusy(true);
		setSettingsError('');
		try {
			const nextSettings = await window.zapret.setRunAtStartup(enabled);
			setAppSettings(nextSettings);
		} catch (error) {
			setSettingsError(error.message);
		} finally {
			setSettingsBusy(false);
		}
	}

	const isRunning = Boolean(state?.process.running || state?.service.running);
	const canSwitchStrategy = Boolean(
		state?.process.running &&
		selectedStrategy &&
		selectedStrategy !== activeStrategy,
	);
	const activeStrategyName =
		state?.process.running && activeStrategy
			? activeStrategy.replace(/\.bat$/i, '')
			: '';
	const strategySummary = state?.service.running
		? text.windowsService
		: activeStrategyName ||
			(state?.process.running
				? 'winws'
				: selectedStrategy.replace(/\.bat$/i, ''));
	const strategySummaryLabel = state?.service.running
		? text.activeService
		: state?.process.running
			? activeStrategyName
				? text.activeStrategy
				: text.activeProcess
			: text.selectedForLaunch;
	const activeListDefinition =
		userListDefinitions.find(({ key }) => key === activeList) ||
		userListDefinitions[0];
	const {
		key: activeListKey,
		title: activeListTitle,
		fileName: activeListFileName,
		description: activeListDescription,
	} = activeListDefinition;
	const windowControls = (
		<div className='window-controls'>
			<button
				className='window-control'
				type='button'
				onClick={() => window.zapret.minimizeWindow()}
				aria-label={text.windowMinimize}
				title={text.windowMinimize}
			>
				<svg viewBox='0 0 24 24' aria-hidden='true'>
					<path d='M5 12h14' />
				</svg>
			</button>
			<button
				className='window-control close-control'
				type='button'
				onClick={() => window.zapret.closeWindow()}
				aria-label={text.windowClose}
				title={text.windowClose}
			>
				<svg viewBox='0 0 24 24' aria-hidden='true'>
					<path d='m7 7 10 10M17 7 7 17' />
				</svg>
			</button>
		</div>
	);

	if (!appSettings) {
		return (
			<main className='setup-shell'>
				{windowControls}
				<span className='setup-loading'>{text.loadingSettings}</span>
			</main>
		);
	}

	if (!appSettings.root) {
		return (
			<main className='setup-shell'>
				{windowControls}
				<div className='setup-content'>
					<button
						className='button primary setup-folder-button'
						type='button'
						onClick={chooseZapretFolder}
						disabled={settingsBusy}
					>
						{settingsBusy ? text.loadingSettings : text.chooseZapretFolder}
					</button>
					{(appSettings.rootError || settingsError) && (
						<p className='setup-error'>
							{localizeSettingsError(
								appSettings.rootError || settingsError,
								text,
							)}
						</p>
					)}
				</div>
			</main>
		);
	}

	return (
		<main className='shell'>
			{windowControls}
			<header className='topbar'>
				<div className='brand'>
					<div className='brand-mark'>Z</div>
					<div>
						<p className='eyebrow'>{text.brandTag}</p>
						<h1>Zapret</h1>
					</div>
				</div>
				<div className='header-actions'>
					<select
						className='header-select'
						value={theme}
						onChange={event => setTheme(event.target.value)}
						aria-label={text.themeLabel}
						title={text.themeLabel}
					>
						{themeOptions.map(([value, labelKey]) => (
							<option value={value} key={value}>
								{text[labelKey]}
							</option>
						))}
					</select>
					<select
						className='header-select language-select'
						value={language}
						onChange={event => setLanguage(event.target.value)}
						aria-label={text.languageLabel}
						title={text.languageLabel}
					>
						<option value='system'>{text.systemLanguage}</option>
						<option value='en'>English</option>
						<option value='ja'>日本語</option>
					</select>
					<div className='connection'>
						<span className={`pulse ${isRunning ? 'active' : ''}`} />
						{state?.service.running
							? text.connectionService
							: state?.process.running
								? text.connectionProcess
								: text.connectionInactive}
					</div>
					<button
						className='header-settings'
						type='button'
						onClick={openSettings}
						aria-label={text.settingsButton}
						title={text.settingsButton}
					>
						<svg viewBox='0 0 24 24' aria-hidden='true'>
							<circle cx='12' cy='12' r='3' />
							<path d='M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.1 15a1.65 1.65 0 0 0-1.51-1H2.5a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 8.42 4a1.65 1.65 0 0 0 1-1.51V2.4a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 8.4a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1.6Z' />
						</svg>
					</button>
				</div>
			</header>

			<section className='hero'>
				<div>
					<p className='eyebrow'>{text.heroEyebrow}</p>
					<h2>{isRunning ? text.heroRunning : text.heroReady}</h2>
					<p className='hero-copy'>{text.heroDescription}</p>
				</div>
				<div className={`status-visual ${isRunning ? 'running' : ''}`}>
					<span className='status-ring ring-one' />
					<span className='status-ring ring-two' />
					<span className='status-dot' />
				</div>
			</section>

			<div className='notice-slot'>
				{notice && (
					<div key={`${notice.type}:${notice.text}`} className={`notice ${notice.type}`} role='status'>
						<span>{notice.type === 'error' ? '!' : '✓'}</span>
						<p>{notice.text}</p>
						{notice.type === 'success' && <span className='notice-timer' aria-hidden='true' />}
						<button
							className='notice-close'
							onClick={() => setNotice(null)}
							aria-label={text.closeNotice}
						>
							×
						</button>
					</div>
				)}
			</div>

			<div className='content-grid '>
				<section className='panel runner'>
					<div className='panel-heading'>
						<div>
							<p className='eyebrow'>{text.runnerEyebrow}</p>
							<h3>{text.strategyTitle}</h3>
						</div>
						<span className='step'>01</span>
					</div>
					<div
						className={`strategy-summary ${activeStrategyName ? 'running' : ''}`}
					>
						<div>
							<p className='eyebrow'>{strategySummaryLabel}</p>
							<strong>{strategySummary || text.noStrategy}</strong>
						</div>
						<span>{isRunning ? text.running : text.ready}</span>
					</div>
					<div className='selector-header'>
						<label className='field-label' htmlFor='strategy'>
							{text.fileLabel}
						</label>
						<button className='refresh' onClick={refresh} disabled={busy}>
							{text.refreshStatus}
						</button>
					</div>
					<select
						id='strategy'
						value={selectedStrategy}
						onChange={event => setSelectedStrategy(event.target.value)}
						disabled={
							busy || state?.service.running || !state?.strategies.length
						}
					>
						{state?.strategies.map(strategy => (
							<option key={strategy} value={strategy}>
								{strategy.replace(/\.bat$/i, '')}
							</option>
						))}
					</select>
						{state?.service.running && <p className='control-hint'>Сначала остановите службу Windows, затем можно будет запустить стратегию.</p>}
						{state?.process.running && !canSwitchStrategy && <p className='control-hint'>Чтобы выбрать другую стратегию, выберите её в списке выше.</p>}
						{!state?.process.running && !state?.service.running && !selectedStrategy && <p className='control-hint'>Выберите стратегию в списке выше, чтобы включить кнопку запуска.</p>}
					<div className='action-row'>
						<button
							className='button primary'
							onClick={() =>
								perform(async () => {
									if (state?.process.running) {
										const result =
											await window.zapret.switchStrategy(selectedStrategy);
										setActiveStrategy(selectedStrategy);
										localStorage.setItem(
											'zapret-active-strategy',
											selectedStrategy,
										);
										return result;
									}
									setActiveStrategy(selectedStrategy);
									localStorage.setItem(
										'zapret-active-strategy',
										selectedStrategy,
									);
									return window.zapret.start(selectedStrategy);
								}, canSwitchStrategy)
							}
							disabled={
								busy ||
								state?.service.running ||
								!selectedStrategy ||
								(state?.process.running && !canSwitchStrategy)
							}
						>
							<span className='button-icon'>
								{switchingStrategy ? '…' : canSwitchStrategy ? '↻' : '▶'}
							</span>
							{switchingStrategy
								? text.switchingStrategy
								: canSwitchStrategy
									? text.switchStrategy
									: text.start}
						</button>
						<button
							className='button secondary'
							onClick={() =>
								perform(() =>
									state.service.running
										? window.zapret.stopService()
										: window.zapret.stop(),
								)
							}
							disabled={busy || !isRunning}
						>
							<span className='button-icon'>■</span>
							{text.stop}
						</button>
					</div>
					<p className='hint'>
						{state?.elevated ? text.adminHint : text.uacHint}
					</p>
				</section>

				<section className='panel settings'>
					<div className='panel-heading'>
						<div>
							<p className='eyebrow'>{text.settingsEyebrow}</p>
							<h3>{text.settingsTitle}</h3>
						</div>
						<span className='step'>02</span>
					</div>
					<label className='field-label' htmlFor='game-filter'>
						{text.gameFilter}
					</label>
					<select
						id='game-filter'
						value={state?.settings.game.mode || 'disabled'}
						onChange={event =>
							perform(() => window.zapret.setGameMode(event.target.value))
						}
						disabled={busy || !state}
					>
						{gameOptions.map(([value, labelKey]) => (
							<option value={value} key={value}>
								{text[labelKey]}
							</option>
						))}
					</select>
					<label className='field-label second-label' htmlFor='youtube-ws'>
						{text.youtubeWs}
					</label>
					<select
						id='youtube-ws'
						value={state?.settings.youtubeMode || 'ws-disorder'}
						onChange={event =>
							perform(() => window.zapret.setYoutubeMode(event.target.value))
						}
						disabled={busy || !state}
					>
						{youtubeOptions.map(([value, labelKey]) => (
							<option value={value} key={value}>
								{text[labelKey]}
							</option>
						))}
					</select>
					<p className='hint'>{text.restartHint}</p>
				</section>
			</div>

			<section className='diagnostics panel'>
				<div className='panel-heading'>
					<div>
						<p className='eyebrow'>ПРОВЕРКА СОЕДИНЕНИЯ</p>
						<h3>Диагностика</h3>
					</div>
					<span className='step'>03</span>
				</div>
				<div
					className='diagnostic-tabs'
					role='tablist'
					aria-label='Раздел диагностики'
				>
					{[
						'Проверить конкретный сайт',
						'Сравнить стратегии',
						'Тесты стратегий',
					].map((label, index) => (
						<button
							type='button'
							role='tab'
							aria-selected={diagnosticTab === index}
							className={diagnosticTab === index ? 'selected' : ''}
							key={label}
							onClick={() => setDiagnosticTab(index)}
						>
							{label}
						</button>
					))}
				</div>
				<div className='diagnostic-grid single'>
					{diagnosticTab === 0 && (
						<article className='diagnostic-card'>
							<h4>Проверить конкретный сайт</h4>
							<p>
								Проверка HTTPS-доступности сайта через текущую сеть и активную
								стратегию.
							</p>
							<input
								value={diagnosticSite}
								onChange={event => setDiagnosticSite(event.target.value)}
								placeholder='example.com'
							/>
							{!diagnosticSite.trim() && <p className='control-hint'>Введите адрес сайта, чтобы включить проверку.</p>}
							{!isRunning && <p className='control-hint'>Запустите стратегию или службу Zapret, чтобы проверить доступность через неё.</p>}
							<button
								className='button secondary'
								onClick={diagnoseSite}
								disabled={diagnosticBusy || !isRunning || !diagnosticSite.trim()}
							>
								{diagnosticBusy ? 'Проверяем…' : 'Проверить сайт'}
							</button>
							{siteDiagnostic && (
								<div
									className={`diagnostic-result ${siteDiagnostic.ok ? 'ok' : 'failed'}`}
								>
									{siteDiagnostic.ok
										? `Доступен · HTTP ${siteDiagnostic.status} · ${siteDiagnostic.latency} мс`
										: `Нет ответа${siteDiagnostic.error ? ` · ${siteDiagnostic.error}` : ''}`}
								</div>
							)}
						</article>
					)}
					{diagnosticTab === 1 && (
						<article className='diagnostic-card'>
							<h4>Сравнить стратегии</h4>
							<p>
								Приложение временно переключит стратегии, проверит сайты и
								вернёт исходную.
							</p>
							<textarea
								value={diagnosticSites}
								onChange={event => setDiagnosticSites(event.target.value)}
								rows='3'
								aria-label='Сайты для сравнения, по одному на строку'
							/>
							{!state?.process.running && <p className='control-hint'>Сначала запустите стратегию в приложении.</p>}
							{state?.service.running && <p className='control-hint'>Остановите службу Windows перед сравнением.</p>}
							{comparisonActive ? (
								<button
									className='button secondary'
									onClick={() => {
										comparisonAbortRef.current = true;
										setComparisonStopRequested(true);
									}}
									disabled={comparisonStopRequested}
								>
									{comparisonStopRequested
										? 'Останавливаем…'
										: 'Остановить проверку'}
								</button>
							) : (
								<button
									className='button primary'
									onClick={compareStrategies}
									disabled={
										diagnosticBusy ||
										!state?.process.running ||
										state?.service.running ||
										!state?.strategies.length
									}
								>
									{diagnosticBusy ? 'Идёт диагностика…' : 'Найти лучший конфиг'}
								</button>
							)}
							{strategyDiagnostics.length > 0 && (
								<pre className='diagnostic-console' aria-live='polite'>
									{strategyDiagnostics
										.flatMap((result, index) => [
											{
												text: `[${index + 1}/${state?.strategies.length || strategyDiagnostics.length}] ${result.strategy}`,
												tone: '',
											},
											{
												text: '------------------------------------------------------------',
												tone: '',
											},
											{ text: '> Starting config...', tone: '' },
											{ text: '> Running tests...', tone: '' },
											...result.checks.map(check => ({
												text: `${new URL(check.url).hostname.padEnd(24)} HTTP:${check.ok ? 'OK' : 'ERROR'} | Response: ${check.latency} ms`,
												tone: getSiteTone(check),
											})),
										])
										.map((line, index) => (
											<span
												className={
													line.tone
														? `diagnostic-console-line ${line.tone}`
														: ''
												}
												key={`${index}-${line.text}`}
											>
												{line.text}
												{'\n'}
											</span>
										))}
								</pre>
							)}
							{comparisonTop.length > 0 && (
								<div className='diagnostic-top'>
									<h4>Три лучших стратегии</h4>
									{comparisonTop.map((item, index) => (
										<div className='diagnostic-top-row' key={item.strategy}>
											<span>
												<b>#{index + 1}</b>{' '}
												{item.strategy.replace(/\.bat$/i, '')}
												<small>
													{item.score}/{item.checks.length} сайтов доступны
												</small>
											</span>
											<button
												className='button secondary'
												onClick={() => launchDiagnosticStrategy(item.strategy)}
												disabled={diagnosticBusy || !state?.process.running}
											>
												Запустить
											</button>
										</div>
									))}
								</div>
							)}
						</article>
					)}
					{diagnosticTab === 2 && (
						<article className='diagnostic-card diagnostic-suite'>
							<h4>Полная проверка стратегий</h4>
							<p>
								Проверяет Discord, YouTube, Google и Cloudflare по HTTP, TLS
								1.2/1.3 и ping. Стратегии будут временно переключаться; после
								теста восстановится исходная.
							</p>
							{!state?.process.running && <p className='control-hint'>Сначала запустите стратегию в приложении.</p>}
							{state?.service.running && <p className='control-hint'>Остановите службу Windows перед тестированием.</p>}
							{strategyTestActive ? (
								<button
									className='button secondary'
									onClick={() => {
										strategyTestAbortRef.current = true;
										setStrategyTestStopRequested(true);
									}}
									disabled={strategyTestStopRequested}
								>
									{strategyTestStopRequested
										? 'Останавливаем…'
										: 'Остановить тест'}
								</button>
							) : (
								<button
									className='button primary'
									onClick={runStrategyTests}
									disabled={
										diagnosticBusy ||
										!state?.process.running ||
										state?.service.running ||
										!state?.strategies.length
									}
								>
									{diagnosticBusy
										? 'Идёт тестирование…'
										: `Запустить тесты (${state?.strategies.length || 0} стратегий)`}
								</button>
							)}
							<pre className='diagnostic-console' aria-live='polite'>
								{strategyTestOutput.length
									? strategyTestOutput.map((line, index) => {
											const match = line.match(
												/HTTP:(\w+)\s+TLS1\.2:(\w+)\s+TLS1\.3:(\w+)\s+\|\s+Ping:\s+(.+)$/,
											);
											const tone = match
												? getTestTone({
														http: match[1],
														tls12: match[2],
														tls13: match[3],
														ping: match[4],
													})
												: '';
											return (
												<span
													className={
														tone ? `diagnostic-console-line ${tone}` : ''
													}
													key={`${index}-${line}`}
												>
													{line}
													{'\n'}
												</span>
											);
										})
									: 'Результаты тестов появятся здесь.'}
							</pre>
							{strategyTestCompleted && (
								<div className='diagnostic-top'>
									<h4>Три лучших стратегии</h4>
									{strategyTestTop.map((item, index) => (
										<div className='diagnostic-top-row' key={item.strategy}>
											<span>
												<b>#{index + 1}</b>{' '}
												{item.strategy.replace(/\.bat$/i, '')}
												<small>Оценка {item.score}</small>
											</span>
											<button
												className='button secondary'
												onClick={() => launchDiagnosticStrategy(item.strategy)}
												disabled={diagnosticBusy || !state?.process.running}
											>
												Запустить
											</button>
										</div>
									))}
								</div>
							)}
						</article>
					)}
				</div>
			</section>

			<section className='list-browser' aria-label={text.userLists}>
				<div
					className='list-tabs'
					role='tablist'
					aria-label={text.chooseUserList}
				>
					{userListDefinitions.map(({ key, title, fileName }) => (
						<button
							className={`list-tab ${activeList === key ? 'selected' : ''}`}
							id={`tab-${key}`}
							type='button'
							role='tab'
							aria-selected={activeList === key}
							aria-controls='user-list-panel'
							key={key}
							onClick={() => setActiveList(key)}
						>
							{text[title]}
							{dirtyLists[key] && (
								<span className='tab-dirty' aria-label={text.unsaved}>
									•
								</span>
							)}
							<small>{fileName}</small>
						</button>
					))}
				</div>
				<section
					className='panel list-panel'
					id='user-list-panel'
					role='tabpanel'
					aria-labelledby={`tab-${activeListKey}`}
				>
					<div className='list-heading'>
						<div>
							<p className='eyebrow'>{activeListFileName}</p>
							<h3>{text[activeListTitle]}</h3>
						</div>
						<span
							className={`list-dirty ${dirtyLists[activeListKey] ? 'unsaved' : ''}`}
						>
							{dirtyLists[activeListKey] ? text.unsaved : text.saved}
						</span>
					</div>
					<p className='list-description'>
						{text[activeListDescription]} {text.listFormat} {text.applyNextRun}
					</p>
					<textarea
						className='list-editor'
						value={userLists[activeListKey]}
						onChange={event =>
							updateUserList(activeListKey, event.target.value)
						}
						spellCheck='false'
						aria-label={activeListFileName}
						disabled={!state || busy}
					/>
					<div className='list-actions'>
						<button
							className='button primary save-button'
							onClick={() => saveUserList(activeListKey)}
							disabled={!dirtyLists[activeListKey] || busy}
						>
							{text.save}
						</button>
					</div>
				</section>
			</section>

			<footer>
				<span>
					{text.localControl.replace(
						'{count}',
						state?.strategies.length ?? '—',
					)}
				</span>
			</footer>

			{settingsOpen && (
				<div
					className='settings-backdrop'
					onMouseDown={event => {
						if (event.target === event.currentTarget) {
							setSettingsOpen(false);
							setSettingsError('');
						}
					}}
				>
					<section
						className='settings-dialog'
						role='dialog'
						aria-modal='true'
						aria-labelledby='app-settings-title'
					>
						<div className='settings-dialog-heading'>
							<div>
								<p className='eyebrow'>{text.settingsEyebrow}</p>
								<h2 id='app-settings-title'>{text.appSettingsTitle}</h2>
							</div>
							<button
								className='settings-dialog-close'
								type='button'
				onMouseDown={event => event.stopPropagation()}
								onClick={event => {
									event.preventDefault();
									event.stopPropagation();
									setSettingsOpen(false);
									setSettingsError('');
								}}
								aria-label={text.closeNotice}
							>
								<span>x</span>
							</button>
						</div>

						<div className='zapret-source-setting'>
							<span className='field-label'>Источник Zapret</span>
							<p className='source-current'>Выбрано: {selectedZapretSource === 'github' ? `GitHub Flowseal ${appSettings.githubVersion || ''}` : 'моя локальная папка'}</p>
							{(state?.process.running || state?.service.running) && (
								<p className='source-running-hint'>
									{activeSourceHint}
									Изменение источника доступно после остановки стратегии.
								</p>
							)}
							<label className={`source-option ${selectedZapretSource === 'local' ? 'selected' : ''}`}>
								<input
									type='radio'
									name='zapret-source'
									checked={selectedZapretSource === 'local'}
									onChange={() => selectZapretSource('local')}
									disabled={settingsBusy || isRunning}
								/>
								<span>
									<strong>Моя локальная папка</strong>
									<small>Использовать установленную вручную версию</small>
								</span>
							</label>
							<label className={`source-option ${selectedZapretSource === 'github' ? 'selected' : ''}`}>
								<input
									type='radio'
									name='zapret-source'
									checked={selectedZapretSource === 'github'}
									onChange={() => selectZapretSource('github')}
									disabled={settingsBusy || isRunning}
								/>
								<span>
									<strong>GitHub Flowseal</strong>
									<small>Скачать официальный последний релиз</small>
								</span>
							</label>
							{appSettings.source === 'github' && appSettings.githubVersion ? (
								<div className='github-install-state'>
									<p className='github-installed'>
										Установлено · {appSettings.githubVersion}
									</p>
									<button
										className='button secondary'
										type='button'
										onClick={checkGithubZapretUpdate}
										disabled={settingsBusy || isRunning}
									>
										Проверить обновления
									</button>
									{githubUpdate && (
										<p className='github-update-status'>
											{githubUpdate.updateAvailable
												? githubUpdate.latestDownloaded
													? `Последний релиз ${githubUpdate.latestVersion} уже скачан.`
													: `Доступно обновление: ${githubUpdate.latestVersion}`
												: `Установлена последняя версия: ${githubUpdate.installedVersion}`}
										</p>
									)}
									{githubUpdate?.updateAvailable &&
										githubUpdate.latestDownloaded && (
											<button
												className='button primary'
												type='button'
												onClick={() =>
													selectGithubInstallation(
														githubUpdate.latestDownloaded,
													)
												}
												disabled={settingsBusy || isRunning}
											>
												Выбрать скачанную последнюю версию
											</button>
										)}
									{githubUpdate?.updateAvailable &&
										!githubUpdate.latestDownloaded && (
											<button
												className='button primary'
												type='button'
												onClick={downloadLatestZapret}
												disabled={settingsBusy || isRunning}
											>
												Скачать последнюю версию
											</button>
										)}
								</div>
							) : appSettings.source === 'github' ? (
								<button
									className='button primary'
									type='button'
									onClick={downloadLatestZapret}
									disabled={settingsBusy || isRunning}
								>
									{settingsBusy
										? 'Загрузка…'
										: 'Скачать Zapret последней версии'}
								</button>
							) : null}
							{appSettings.source === 'github' && githubInstallations.length > 0 && (
								<div className='github-release-list'>
									<div className='github-release-heading'>
										<strong>Скачанные версии</strong>
										<span>{githubInstallations.length}</span>
									</div>
									{githubInstallations.map(installation => (
										<article
											className={`github-release-item ${installation.current ? 'current' : ''}`}
											key={installation.path}
										>
											<div>
												<strong>Zapret {installation.version}</strong>
												<small>
													{installation.current
														? 'Сейчас используется'
														: 'Сохранённая версия'}
												</small>
											</div>
											<div className='github-release-actions'>
												{!installation.current && (
													<button
														className='button secondary'
														type='button'
														onClick={() =>
															selectGithubInstallation(installation)
														}
														disabled={settingsBusy || isRunning}
													>
														Выбрать
													</button>
												)}
												{!installation.current && (
													<button
														className='release-delete'
														type='button'
														onClick={() =>
															deleteGithubInstallation(installation)
														}
														disabled={settingsBusy || isRunning}
														aria-label={`Удалить релиз ${installation.version}`}
														title='Удалить эту версию'
													>
														Удалить
													</button>
												)}
											</div>
										</article>
									))}
								</div>
							)}
						</div>

						<label className='settings-toggle-row' htmlFor='launch-at-login'>
							<span>
								<strong>{text.autoStart}</strong>
								<small>{text.autoStartDescription}</small>
							</span>
							<input
								id='launch-at-login'
								type='checkbox'
								checked={appSettings.runAtStartup}
								onChange={event => updateAutoStart(event.target.checked)}
								disabled={settingsBusy}
							/>
						</label>

						<div className='settings-folder'>
							<span className='field-label'>{text.zapretFolder}</span>
							<code className='settings-folder-path'>{appSettings.root}</code>
							<button
								className='button secondary settings-folder-button'
								type='button'
								onClick={chooseZapretFolder}
								disabled={settingsBusy || isRunning}
							>
								{text.changeZapretFolder}
							</button>
						</div>

						{settingsError && (
							<p className='settings-error' role='alert'>
								{localizeSettingsError(settingsError, text)}
							</p>
						)}
					</section>
				</div>
			)}
		</main>
	);
}

createRoot(document.getElementById('root')).render(<App />);
