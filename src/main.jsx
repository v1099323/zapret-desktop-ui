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
  { key: 'general', title: 'listGeneralTitle', fileName: 'list-general-user.txt', description: 'listGeneralDescription' },
  { key: 'exclude', title: 'listExcludeTitle', fileName: 'list-exclude-user.txt', description: 'listExcludeDescription' },
  { key: 'ipset', title: 'listIpsetTitle', fileName: 'ipset-exclude-user.txt', description: 'listIpsetDescription' },
];

const themeOptions = [
  ['green', 'themeGreen'],
  ['purple', 'themePurple'],
  ['ocean', 'themeOcean'],
  ['amber', 'themeAmber'],
  ['rose', 'themeRose'],
];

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
    errorMissingZapretPath: 'В выбранной папке не найден обязательный путь: {path}',
    errorWrongZapretPath: 'В выбранной папке неверный обязательный путь: {path}',
    errorFolderBusy: 'Остановите стратегию или службу перед сменой папки Zapret.',
    errorSettingsFormat: 'Файл настроек приложения имеет неверный формат.',
    errorAutostartValue: 'Некорректное значение автозапуска.',
    errorMissingZapretBinary: 'В выбранной папке bin не найден winws.exe или winws2.exe.',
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
    listIpsetDescription: 'IPv4/IPv6 адреса и подсети CIDR, исключаемые из обработки.',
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
    gameSaved: 'Настройка игрового фильтра сохранена. Перезапустите сценарий, чтобы применить её.',
    youtubeSaved: 'Настройка YouTube WS сохранена. Перезапустите сценарий, чтобы применить её.',
    errorStrategy: 'Выберите один из доступных сценариев.',
    errorServiceActive: 'Служба zapret уже запущена. Сначала остановите её кнопкой «Остановить».',
    errorAlreadyRunning: 'Сценарий уже запущен.',
    errorLaunchMissing: 'winws.exe или winws2.exe не появились после запуска. Проверьте права администратора и сообщения стратегии.',
    errorServiceStop: 'Служба zapret активна; остановите её кнопкой «Остановить».',
    errorNoProcess: 'Запущенных сценариев не найдено.',
    errorServiceNotRunning: 'Служба zapret не запущена.',
    errorUnknownList: 'Неизвестный пользовательский список.',
    errorListTooLarge: 'Список слишком большой (максимум 256 КБ).',
    errorDomainLine: 'Строка {line}: укажите домен без пробелов (например, example.com).',
    errorIpLine: 'Строка {line}: укажите корректный IPv4/IPv6 адрес или CIDR.',
    errorGeneralEmpty: 'В list-general-user.txt оставьте хотя бы один домен; комментарии не считаются.',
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
    errorNoStrategies: 'No general*.bat strategies were found in the selected folder.',
    errorMissingZapretPath: 'The required path is missing from the selected folder: {path}',
    errorWrongZapretPath: 'A required path has the wrong type in the selected folder: {path}',
    errorFolderBusy: 'Stop the strategy or service before changing the Zapret folder.',
    errorSettingsFormat: 'The application settings file has an invalid format.',
    errorAutostartValue: 'Invalid auto-start value.',
    errorMissingZapretBinary: 'Neither winws.exe nor winws2.exe was found in the selected bin folder.',
    windowMinimize: 'Minimize',
    windowClose: 'Close',
    connectionService: 'Service is running',
    connectionProcess: 'Strategy is running',
    connectionInactive: 'Stopped',
    heroEyebrow: 'STRATEGY CONTROL',
    heroRunning: 'All systems go.',
    heroReady: 'Ready to start.',
    heroDescription: 'Choose a strategy and control it without the command line.',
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
    listIpsetDescription: 'IPv4/IPv6 addresses and CIDR subnets excluded from processing.',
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
    errorServiceActive: 'The zapret service is already running. Stop it first using the Stop button.',
    errorAlreadyRunning: 'A strategy is already running.',
    errorLaunchMissing: 'Neither winws.exe nor winws2.exe appeared after launch. Check administrator permissions and strategy output.',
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
    errorWrongZapretPath: '選択したフォルダーの必須パスの種類が正しくありません: {path}',
    errorFolderBusy: 'フォルダーを変更する前にストラテジーまたはサービスを停止してください。',
    errorSettingsFormat: 'アプリ設定ファイルの形式が正しくありません。',
    errorAutostartValue: '自動起動の値が正しくありません。',
    errorMissingZapretBinary: '選択した bin フォルダーに winws.exe または winws2.exe がありません。',
    windowMinimize: '最小化',
    windowClose: '閉じる',
    connectionService: 'サービス実行中',
    connectionProcess: 'ストラテジー実行中',
    connectionInactive: '停止中',
    heroEyebrow: 'ストラテジー管理',
    heroRunning: '正常に動作しています。',
    heroReady: '起動準備完了。',
    heroDescription: 'コマンドラインを使わずにストラテジーを選択・管理できます。',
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
    listIpsetDescription: '処理から除外する IPv4/IPv6 アドレスと CIDR サブネット。',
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
    gameSaved: 'ゲームフィルターを保存しました。適用するには再起動してください。',
    youtubeSaved: 'YouTube WS 設定を保存しました。適用するには再起動してください。',
    errorStrategy: '利用可能なストラテジーを選択してください。',
    errorServiceActive: 'zapret サービスはすでに実行中です。停止ボタンで停止してください。',
    errorAlreadyRunning: 'ストラテジーはすでに実行中です。',
    errorLaunchMissing: '起動後に winws.exe / winws2.exe が見つかりません。管理者権限とストラテジーの出力を確認してください。',
    errorServiceStop: 'zapret サービスが実行中です。停止ボタンで停止してください。',
    errorNoProcess: '実行中のストラテジーが見つかりません。',
    errorServiceNotRunning: 'zapret サービスは実行されていません。',
    errorUnknownList: '不明なユーザーリストです。',
    errorListTooLarge: 'リストが大きすぎます（最大 256 KB）。',
    errorDomainLine: '行 {line}: 空白を含まないドメインを入力してください（例: example.com）。',
    errorIpLine: '行 {line}: 有効な IPv4/IPv6 アドレスまたは CIDR を入力してください。',
    errorGeneralEmpty: 'list-general-user.txt にはコメント以外のドメインを 1 件以上残してください。',
    errorUacCancelled: 'UAC で管理者としての起動がキャンセルされました。',
    errorPowerShellTimeout: 'PowerShell が時間内に終了しませんでした',
    errorStopStrategy: '現在のストラテジーを停止できませんでした。',
    listSaved: '{file} を保存しました。',
    switchStrategy: 'ストラテジーを切り替える',
  },
};

function getSystemLanguage() {
  const systemLanguage = navigator.language || Intl.DateTimeFormat().resolvedOptions().locale || 'ru';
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
    'Настройка игрового фильтра сохранена. Перезапустите сценарий, чтобы применить её.': text.gameSaved,
    'Настройка YouTube WS сохранена. Перезапустите сценарий, чтобы применить её.': text.youtubeSaved,
    'Выберите один из доступных сценариев.': text.errorStrategy,
    'Сценарий уже запущен.': text.errorAlreadyRunning,
    'winws.exe или winws2.exe не появились после запуска. Проверьте права администратора и сообщения стратегии.': text.errorLaunchMissing,
    'Запущенных сценариев не найдено.': text.errorNoProcess,
    'Служба zapret не запущена.': text.errorServiceNotRunning,
    'Неизвестный пользовательский список.': text.errorUnknownList,
    'Список слишком большой (максимум 256 КБ).': text.errorListTooLarge,
    'В list-general-user.txt оставьте хотя бы один домен; комментарии не считаются.': text.errorGeneralEmpty,
    'Запуск с правами администратора отменён в запросе UAC.': text.errorUacCancelled,
    'Не удалось остановить текущую стратегию.': text.errorStopStrategy,
  };
  if (exactMessages[message]) return exactMessages[message];
  if (message.startsWith('Служба zapret уже запущена.')) return text.errorServiceActive;
  if (message.startsWith('Служба zapret активна;')) return text.errorServiceStop;
  const domainLine = message.match(/^Строка (\d+): укажите домен/);
  if (domainLine) return text.errorDomainLine.replace('{line}', domainLine[1]);
  const ipLine = message.match(/^Строка (\d+): укажите корректный IPv4\/IPv6/);
  if (ipLine) return text.errorIpLine.replace('{line}', ipLine[1]);
  const savedList = message.match(/^(list-[\w-]+\.txt|ipset-exclude-user\.txt) сохранён\.$/);
  if (savedList) return text.listSaved.replace('{file}', savedList[1]);
  const powerShellTimeout = message.match(/^PowerShell не завершился вовремя(?: \(([^)]+)\))?/);
  if (powerShellTimeout) {
    return `${text.errorPowerShellTimeout}${powerShellTimeout[1] ? ` (${powerShellTimeout[1]})` : ''}.`;
  }
  return message;
}

function localizeSettingsError(message, text) {
  const exactMessages = {
    'Выбранная папка Zapret недоступна.': text.errorFolderUnavailable,
    'В выбранной папке не найдены сценарии general*.bat.': text.errorNoStrategies,
    'Остановите стратегию или службу перед сменой папки Zapret.': text.errorFolderBusy,
    'Файл настроек приложения имеет неверный формат.': text.errorSettingsFormat,
    'Некорректное значение автозапуска.': text.errorAutostartValue,
    'В выбранной папке bin не найден winws.exe или winws2.exe.': text.errorMissingZapretBinary,
  };
  if (exactMessages[message]) return exactMessages[message];
  const missingPath = message.match(/^В выбранной папке не найден обязательный путь: (.+)$/);
  if (missingPath) return text.errorMissingZapretPath.replace('{path}', missingPath[1]);
  const wrongPath = message.match(/^В выбранной папке неверный обязательный путь: (.+)$/);
  if (wrongPath) return text.errorWrongZapretPath.replace('{path}', wrongPath[1]);
  return message;
}

function App() {
  const [state, setState] = useState(null);
  const [appSettings, setAppSettings] = useState(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsBusy, setSettingsBusy] = useState(false);
  const [settingsError, setSettingsError] = useState('');
  const [theme, setTheme] = useState(() => localStorage.getItem('zapret-theme') || 'green');
  const [language, setLanguage] = useState(() => {
    const savedLanguage = localStorage.getItem('zapret-language');
    return ['system', 'en', 'ja'].includes(savedLanguage) ? savedLanguage : 'system';
  });
  const [selectedStrategy, setSelectedStrategy] = useState('');
  const [activeStrategy, setActiveStrategy] = useState(() => localStorage.getItem('zapret-active-strategy') || '');
  const [userLists, setUserLists] = useState({ general: '', exclude: '', ipset: '' });
  const [dirtyLists, setDirtyLists] = useState({ general: false, exclude: false, ipset: false });
  const [busy, setBusy] = useState(false);
  const [switchingStrategy, setSwitchingStrategy] = useState(false);
  const [notice, setNotice] = useState(null);
  const [activeList, setActiveList] = useState('general');
  const busyRef = useRef(false);
  const dirtyListsRef = useRef({ general: false, exclude: false, ipset: false });
  const languageCode = language === 'system' ? getSystemLanguage() : language;
  const text = translations[languageCode];

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('zapret-theme', theme);
    window.zapret.setTheme(theme).catch((error) => {
      setNotice({ type: 'error', text: error.message });
    });
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('zapret-language', language);
  }, [language]);

  useEffect(() => {
    window.zapret.getAppSettings()
      .then(setAppSettings)
      .catch((error) => {
        setSettingsError(error.message);
        setAppSettings({ root: null, rootError: '', runAtStartup: false });
      });
  }, []);

  const refresh = useCallback(async () => {
    try {
      const nextState = await window.zapret.getState();
      setState(nextState);
      setSelectedStrategy((current) => {
        if (current) return current;
        const rememberedStrategy = localStorage.getItem('zapret-active-strategy');
        if (nextState.process.running && nextState.strategies.includes(rememberedStrategy)) {
          return rememberedStrategy;
        }
        return nextState.strategies[0] || '';
      });
      setUserLists((current) => ({
        general: dirtyListsRef.current.general ? current.general : nextState.userLists.general,
        exclude: dirtyListsRef.current.exclude ? current.exclude : nextState.userLists.exclude,
        ipset: dirtyListsRef.current.ipset ? current.ipset : nextState.userLists.ipset,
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
      setNotice({ type: 'success', text: localizeMessage(result.message, text) });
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
    setUserLists((current) => ({ ...current, [name]: content }));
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
    state?.process.running && selectedStrategy && selectedStrategy !== activeStrategy,
  );
  const activeStrategyName = state?.process.running && activeStrategy
    ? activeStrategy.replace(/\.bat$/i, '')
    : '';
  const strategySummary = state?.service.running
    ? text.windowsService
    : activeStrategyName || (state?.process.running ? 'winws' : selectedStrategy.replace(/\.bat$/i, ''));
  const strategySummaryLabel = state?.service.running
    ? text.activeService
    : state?.process.running
      ? activeStrategyName ? text.activeStrategy : text.activeProcess
      : text.selectedForLaunch;
  const activeListDefinition = userListDefinitions.find(({ key }) => key === activeList) || userListDefinitions[0];
  const { key: activeListKey, title: activeListTitle, fileName: activeListFileName, description: activeListDescription } = activeListDefinition;
  const windowControls = (
    <div className="window-controls">
      <button
        className="window-control"
        type="button"
        onClick={() => window.zapret.minimizeWindow()}
        aria-label={text.windowMinimize}
        title={text.windowMinimize}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14" /></svg>
      </button>
      <button
        className="window-control close-control"
        type="button"
        onClick={() => window.zapret.closeWindow()}
        aria-label={text.windowClose}
        title={text.windowClose}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 7 10 10M17 7 7 17" /></svg>
      </button>
    </div>
  );

  if (!appSettings) {
    return (
      <main className="setup-shell">
        {windowControls}
        <span className="setup-loading">{text.loadingSettings}</span>
      </main>
    );
  }

  if (!appSettings.root) {
    return (
      <main className="setup-shell">
        {windowControls}
        <div className="setup-content">
          <button
            className="button primary setup-folder-button"
            type="button"
            onClick={chooseZapretFolder}
            disabled={settingsBusy}
          >
            {settingsBusy ? text.loadingSettings : text.chooseZapretFolder}
          </button>
          {(appSettings.rootError || settingsError) && (
            <p className="setup-error">{localizeSettingsError(appSettings.rootError || settingsError, text)}</p>
          )}
        </div>
      </main>
    );
  }

  return (
    <main className="shell">
      {windowControls}
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">Z</div>
          <div>
            <p className="eyebrow">{text.brandTag}</p>
            <h1>Zapret</h1>
          </div>
        </div>
        <div className="header-actions">
          <select
            className="header-select"
            value={theme}
            onChange={(event) => setTheme(event.target.value)}
            aria-label={text.themeLabel}
            title={text.themeLabel}
          >
            {themeOptions.map(([value, labelKey]) => (
              <option value={value} key={value}>{text[labelKey]}</option>
            ))}
          </select>
          <select
            className="header-select language-select"
            value={language}
            onChange={(event) => setLanguage(event.target.value)}
            aria-label={text.languageLabel}
            title={text.languageLabel}
          >
            <option value="system">{text.systemLanguage}</option>
            <option value="en">English</option>
            <option value="ja">日本語</option>
          </select>
          <div className="connection">
            <span className={`pulse ${isRunning ? 'active' : ''}`} />
            {state?.service.running ? text.connectionService : state?.process.running ? text.connectionProcess : text.connectionInactive}
          </div>
          <button
            className="header-settings"
            type="button"
            onClick={() => {
              setSettingsError('');
              setSettingsOpen(true);
            }}
            aria-label={text.settingsButton}
            title={text.settingsButton}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z" />
              <path d="m19.4 15 .1.1a1.7 1.7 0 1 1-2.4 2.4l-.1-.1a1.7 1.7 0 0 0-2.9 1.2v.2a1.7 1.7 0 1 1-3.4 0v-.2a1.7 1.7 0 0 0-2.9-1.2l-.1.1a1.7 1.7 0 1 1-2.4-2.4l.1-.1a1.7 1.7 0 0 0-1.2-2.9H4a1.7 1.7 0 1 1 0-3.4h.2a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a1.7 1.7 0 1 1 2.4-2.4l.1.1a1.7 1.7 0 0 0 2.9-1.2V2a1.7 1.7 0 1 1 3.4 0v.2a1.7 1.7 0 0 0 2.9 1.2l.1-.1a1.7 1.7 0 1 1 2.4 2.4l-.1.1a1.7 1.7 0 0 0 1.2 2.9h.2a1.7 1.7 0 1 1 0 3.4h-.2a1.7 1.7 0 0 0-1.2 2.9Z" />
            </svg>
          </button>
        </div>
      </header>

      <section className="hero">
        <div>
          <p className="eyebrow">{text.heroEyebrow}</p>
          <h2>{isRunning ? text.heroRunning : text.heroReady}</h2>
          <p className="hero-copy">
            {text.heroDescription}
          </p>
        </div>
        <div className={`status-visual ${isRunning ? 'running' : ''}`}>
          <span className="status-ring ring-one" />
          <span className="status-ring ring-two" />
          <span className="status-dot" />
        </div>
      </section>

      {notice && (
        <div className={`notice ${notice.type}`} role="status">
          <span>{notice.type === 'error' ? '!' : '✓'}</span>
          <p>{notice.text}</p>
          <button className="notice-close" onClick={() => setNotice(null)} aria-label={text.closeNotice}>×</button>
        </div>
      )}

      <div className="content-grid">
        <section className="panel runner">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">{text.runnerEyebrow}</p>
              <h3>{text.strategyTitle}</h3>
            </div>
            <span className="step">01</span>
          </div>
          <div className={`strategy-summary ${activeStrategyName ? 'running' : ''}`}>
            <div>
              <p className="eyebrow">{strategySummaryLabel}</p>
              <strong>{strategySummary || text.noStrategy}</strong>
            </div>
            <span>{isRunning ? text.running : text.ready}</span>
          </div>
          <div className="selector-header">
            <label className="field-label" htmlFor="strategy">{text.fileLabel}</label>
            <button className="refresh" onClick={refresh} disabled={busy}>{text.refreshStatus}</button>
          </div>
          <select
            id="strategy"
            value={selectedStrategy}
            onChange={(event) => setSelectedStrategy(event.target.value)}
            disabled={busy || state?.service.running || !state?.strategies.length}
          >
            {state?.strategies.map((strategy) => (
              <option key={strategy} value={strategy}>{strategy.replace(/\.bat$/i, '')}</option>
            ))}
          </select>
          <div className="action-row">
            <button
              className="button primary"
              onClick={() => perform(async () => {
                if (state?.process.running) {
                  const result = await window.zapret.switchStrategy(selectedStrategy);
                  setActiveStrategy(selectedStrategy);
                  localStorage.setItem('zapret-active-strategy', selectedStrategy);
                  return result;
                }
                setActiveStrategy(selectedStrategy);
                localStorage.setItem('zapret-active-strategy', selectedStrategy);
                return window.zapret.start(selectedStrategy);
              }, canSwitchStrategy)}
              disabled={
                busy ||
                state?.service.running ||
                !selectedStrategy ||
                (state?.process.running && !canSwitchStrategy)
              }
            >
              <span className="button-icon">{switchingStrategy ? '…' : canSwitchStrategy ? '↻' : '▶'}</span>
              {switchingStrategy ? text.switchingStrategy : canSwitchStrategy ? text.switchStrategy : text.start}
            </button>
            <button
              className="button secondary"
              onClick={() => perform(() => state.service.running ? window.zapret.stopService() : window.zapret.stop())}
              disabled={busy || !isRunning}
            >
              <span className="button-icon">■</span>
              {text.stop}
            </button>
          </div>
          <p className="hint">
            {state?.elevated
              ? text.adminHint
              : text.uacHint}
          </p>
        </section>

        <section className="panel settings">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">{text.settingsEyebrow}</p>
              <h3>{text.settingsTitle}</h3>
            </div>
            <span className="step">02</span>
          </div>
          <label className="field-label" htmlFor="game-filter">{text.gameFilter}</label>
          <select
            id="game-filter"
            value={state?.settings.game.mode || 'disabled'}
            onChange={(event) => perform(() => window.zapret.setGameMode(event.target.value))}
            disabled={busy || !state}
          >
            {gameOptions.map(([value, labelKey]) => <option value={value} key={value}>{text[labelKey]}</option>)}
          </select>
          <label className="field-label second-label" htmlFor="youtube-ws">{text.youtubeWs}</label>
          <select
            id="youtube-ws"
            value={state?.settings.youtubeMode || 'ws-disorder'}
            onChange={(event) => perform(() => window.zapret.setYoutubeMode(event.target.value))}
            disabled={busy || !state}
          >
            {youtubeOptions.map(([value, labelKey]) => <option value={value} key={value}>{text[labelKey]}</option>)}
          </select>
          <p className="hint">{text.restartHint}</p>
        </section>
      </div>

      <section className="list-browser" aria-label={text.userLists}>
        <div className="list-tabs" role="tablist" aria-label={text.chooseUserList}>
          {userListDefinitions.map(({ key, title, fileName }) => (
            <button
              className={`list-tab ${activeList === key ? 'selected' : ''}`}
              id={`tab-${key}`}
              type="button"
              role="tab"
              aria-selected={activeList === key}
              aria-controls="user-list-panel"
              key={key}
              onClick={() => setActiveList(key)}
            >
              {text[title]}
              {dirtyLists[key] && <span className="tab-dirty" aria-label={text.unsaved}>•</span>}
              <small>{fileName}</small>
            </button>
          ))}
        </div>
        <section
          className="panel list-panel"
          id="user-list-panel"
          role="tabpanel"
          aria-labelledby={`tab-${activeListKey}`}
        >
            <div className="list-heading">
              <div>
                <p className="eyebrow">{activeListFileName}</p>
                <h3>{text[activeListTitle]}</h3>
              </div>
              <span className={`list-dirty ${dirtyLists[activeListKey] ? 'unsaved' : ''}`}>
                {dirtyLists[activeListKey] ? text.unsaved : text.saved}
              </span>
            </div>
            <p className="list-description">
              {text[activeListDescription]} {text.listFormat} {text.applyNextRun}
            </p>
            <textarea
              className="list-editor"
              value={userLists[activeListKey]}
              onChange={(event) => updateUserList(activeListKey, event.target.value)}
              spellCheck="false"
              aria-label={activeListFileName}
              disabled={!state || busy}
            />
            <div className="list-actions">
              <button
                className="button primary save-button"
                onClick={() => saveUserList(activeListKey)}
                disabled={!dirtyLists[activeListKey] || busy}
              >
                {text.save}
              </button>
            </div>
          </section>
      </section>

      <footer>
        <span>{text.localControl.replace('{count}', state?.strategies.length ?? '—')}</span>
      </footer>

      {settingsOpen && (
        <div
          className="settings-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSettingsOpen(false);
              setSettingsError('');
            }
          }}
        >
          <section className="settings-dialog" role="dialog" aria-modal="true" aria-labelledby="app-settings-title">
            <div className="settings-dialog-heading">
              <div>
                <p className="eyebrow">{text.settingsEyebrow}</p>
                <h2 id="app-settings-title">{text.appSettingsTitle}</h2>
              </div>
              <button
                className="settings-dialog-close"
                type="button"
                onClick={() => {
                  setSettingsOpen(false);
                  setSettingsError('');
                }}
                aria-label={text.closeNotice}
              >
                ×
              </button>
            </div>

            <label className="settings-toggle-row" htmlFor="launch-at-login">
              <span>
                <strong>{text.autoStart}</strong>
                <small>{text.autoStartDescription}</small>
              </span>
              <input
                id="launch-at-login"
                type="checkbox"
                checked={appSettings.runAtStartup}
                onChange={(event) => updateAutoStart(event.target.checked)}
                disabled={settingsBusy}
              />
            </label>

            <div className="settings-folder">
              <span className="field-label">{text.zapretFolder}</span>
              <code className="settings-folder-path">{appSettings.root}</code>
              <button
                className="button secondary settings-folder-button"
                type="button"
                onClick={chooseZapretFolder}
                disabled={settingsBusy || isRunning}
              >
                {text.changeZapretFolder}
              </button>
            </div>

            {settingsError && (
              <p className="settings-error" role="alert">{localizeSettingsError(settingsError, text)}</p>
            )}
          </section>
        </div>
      )}
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
