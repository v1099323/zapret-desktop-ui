const { app, BrowserWindow, Menu, Tray, dialog, ipcMain, nativeImage } = require('electron');
const { execFile } = require('node:child_process');
const fs = require('node:fs/promises');
const { isIP } = require('node:net');
const path = require('node:path');
const { deflateSync } = require('node:zlib');

const defaultZapretDirectory = path.resolve(__dirname, '../..');
const userListNames = ['general', 'exclude', 'ipset'];
const appIconPath = path.join(__dirname, '../src/source/icon.png');
const appIcon = nativeImage.createFromPath(appIconPath);
const trayThemeColors = {
  green: [167, 242, 118],
  purple: [195, 161, 255],
  ocean: [112, 204, 255],
  amber: [255, 195, 107],
  rose: [255, 145, 181],
};
const gameModes = new Set(['disabled', 'all', 'tcp', 'udp']);
const youtubeModes = new Set(['disabled', 'ws-fake', 'ws-disorder', 'ws-disorder2']);
const domainEntryPattern = /^(?:\*\.)?(?:[\p{L}\p{N}_](?:[\p{L}\p{N}_-]{0,61}[\p{L}\p{N}_])?)(?:\.(?:[\p{L}\p{N}_](?:[\p{L}\p{N}_-]{0,61}[\p{L}\p{N}_])?))*\.?$/u;
let mainWindow = null;
let tray = null;
let lastWindowBounds = null;
let activeTheme = 'green';
let zapretRoot = null;
let savedZapretRoot = null;
let rootValidationError = '';
let autoStartEnabled = false;
let appIsElevated = false;
const elevatedLaunchFlag = '--zapret-elevated';
const startInTrayFlag = '--start-in-tray';

function getSettingsFilePath() {
  return path.join(app.getPath('userData'), 'app-settings.json');
}

function getZapretRoot() {
  if (!zapretRoot) throw new Error('Сначала выберите папку Zapret.');
  return zapretRoot;
}

function getUserListPaths(root = getZapretRoot()) {
  return {
    general: path.join(root, 'lists', 'list-general-user.txt'),
    exclude: path.join(root, 'lists', 'list-exclude-user.txt'),
    ipset: path.join(root, 'lists', 'ipset-exclude-user.txt'),
  };
}

async function validateZapretFolder(folderPath) {
  const root = path.resolve(folderPath);
  let entries;
  try {
    entries = await fs.readdir(root, { withFileTypes: true });
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'ENOTDIR') {
      throw new Error('Выбранная папка Zapret недоступна.');
    }
    throw error;
  }
  if (!entries.some((entry) => entry.isFile() && /^general.*\.bat$/i.test(entry.name))) {
    throw new Error('В выбранной папке не найдены сценарии general*.bat.');
  }
  const requiredPaths = [
    { parts: ['bin'], directory: true },
    { parts: ['lists'], directory: true },
    { parts: ['utils'], directory: true },
  ];
  for (const requiredPath of requiredPaths) {
    const fullPath = path.join(root, ...requiredPath.parts);
    try {
      const stats = await fs.stat(fullPath);
      if (requiredPath.directory ? !stats.isDirectory() : !stats.isFile()) {
        throw new Error(`В выбранной папке неверный обязательный путь: ${path.join(...requiredPath.parts)}`);
      }
    } catch (error) {
      if (error.code === 'ENOENT' || error.code === 'ENOTDIR') {
        throw new Error(`В выбранной папке не найден обязательный путь: ${path.join(...requiredPath.parts)}`);
      }
      throw error;
    }
  }
  const executableChecks = await Promise.all(['winws.exe', 'winws2.exe'].map(async (name) => {
    try {
      return (await fs.stat(path.join(root, 'bin', name))).isFile();
    } catch (error) {
      if (error.code === 'ENOENT' || error.code === 'ENOTDIR') return false;
      throw error;
    }
  }));
  if (!executableChecks.some(Boolean)) {
    throw new Error('В выбранной папке bin не найден winws.exe или winws2.exe.');
  }
  return root;
}

async function persistAppSettings(root = zapretRoot, runAtStartup = autoStartEnabled) {
  const settingsPath = getSettingsFilePath();
  await fs.mkdir(path.dirname(settingsPath), { recursive: true });
  await fs.writeFile(
    settingsPath,
    JSON.stringify({ root, runAtStartup }, null, 2),
    'utf8',
  );
}

function getAppSettingsSnapshot() {
  return {
    root: zapretRoot,
    rootError: rootValidationError,
    runAtStartup: autoStartEnabled,
  };
}

async function loadAppSettings() {
  let content;
  try {
    content = await fs.readFile(getSettingsFilePath(), 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') return;
    throw error;
  }
  const savedSettings = JSON.parse(content);
  if (!savedSettings || typeof savedSettings !== 'object' || Array.isArray(savedSettings)) {
    throw new Error('Файл настроек приложения имеет неверный формат.');
  }
  autoStartEnabled = savedSettings.runAtStartup === true;
  applyAutoStart(autoStartEnabled);
  if (typeof savedSettings.root !== 'string' || !savedSettings.root) return;

  savedZapretRoot = savedSettings.root;
  try {
    zapretRoot = await validateZapretFolder(savedZapretRoot);
    savedZapretRoot = zapretRoot;
  } catch (error) {
    rootValidationError = error.message;
  }
}

function applyAutoStart(enabled) {
  const loginSettings = { openAtLogin: enabled, args: enabled ? [startInTrayFlag] : [] };
  if (process.platform === 'win32' && !app.isPackaged) {
    loginSettings.path = process.execPath;
    loginSettings.args = [path.resolve(__dirname, '..'), ...(enabled ? [startInTrayFlag] : [])];
  }
  app.setLoginItemSettings(loginSettings);
}

function formatPowerShellError(stderr, stdout, fallback) {
  const output = [stderr, stdout].filter(Boolean).join('\n').trim();
  const messages = [...output.matchAll(/<S S="Error">([\s\S]*?)<\/S>/g)]
    .map((match) =>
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
        .trim(),
    )
    .filter((message) => message && !/^At line \d+ char:\d+/i.test(message));
  const detail = messages[0] || output.replace(/^#< CLIXML\s*/i, '').trim();
  if (/operation was cancel(?:ed|led) by the user|отмен\w*\s+пользовател/i.test(detail)) {
    return 'Запуск с правами администратора отменён в запросе UAC.';
  }
  if (detail && !/^<Objs(?:\s|>)/i.test(detail)) return detail;
  return fallback || 'PowerShell завершился с ошибкой без подробностей.';
}

function runPowerShell(script, timeout = 15000) {
  const encoded = Buffer.from(script, 'utf16le').toString('base64');
  return new Promise((resolve, reject) => {
    execFile(
      'powershell.exe',
      ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-EncodedCommand', encoded],
      { windowsHide: true, timeout, maxBuffer: 1024 * 1024 },
      (error, stdout, stderr) => {
        if (error) {
          const fallback = error.killed
            ? `PowerShell не завершился вовремя (${error.signal || 'тайм-аут'}).`
            : `PowerShell завершился с кодом ${error.code}.`;
          reject(new Error(formatPowerShellError(stderr, stdout, fallback)));
          return;
        }
        resolve(stdout.trim());
      },
    );
  });
}

function runElevated(script, waitForExit = true) {
  const elevatedScript = `try { $ErrorActionPreference = 'Stop'; ${script} } catch { [Console]::Error.WriteLine($_.Exception.Message); exit 1 }`;
  const encoded = Buffer.from(elevatedScript, 'utf16le').toString('base64');
  const command =
    "try { $ErrorActionPreference = 'Stop'; " +
    `$process = Start-Process -FilePath 'powershell.exe' ${appIsElevated ? '' : '-Verb RunAs '} -WindowStyle Hidden ` +
    `${waitForExit ? '-Wait -PassThru ' : ''}` +
    `-ArgumentList @('-NoProfile','-NonInteractive','-ExecutionPolicy','Bypass','-EncodedCommand','${encoded}') -ErrorAction Stop; ` +
    `${waitForExit ? "if ($process.ExitCode -ne 0) { throw 'Операция с повышенными правами завершилась с ошибкой.' } " : ''}` +
    "} catch { [Console]::Error.WriteLine($_.Exception.Message); exit 1 }";
  return runPowerShell(command, 120000);
}

function quoteWindowsArgument(value) {
  const escaped = String(value)
    .replace(/(\\*)"/g, '$1$1\\"')
    .replace(/(\\+)$/g, '$1$1');
  return `"${escaped}"`;
}

async function ensureAdministratorApp() {
  if (process.platform !== 'win32') {
    appIsElevated = true;
    return true;
  }

  const isAdministrator = (await runPowerShell(
    "([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)",
  )).toLowerCase() === 'true';
  if (isAdministrator) {
    appIsElevated = true;
    return true;
  }

  if (process.argv.includes(elevatedLaunchFlag)) {
    throw new Error('Zapret Desktop запущен без прав администратора после запроса UAC.');
  }

  const executablePath = process.execPath.replace(/'/g, "''");
  const relaunchArguments = process.argv.slice(1).filter((argument) => argument !== elevatedLaunchFlag);
  relaunchArguments.push(elevatedLaunchFlag);
  const argumentLine = relaunchArguments.map(quoteWindowsArgument).join(' ').replace(/'/g, "''");
  await runPowerShell(
    `Start-Process -FilePath '${executablePath}' -ArgumentList '${argumentLine}' -Verb RunAs -WindowStyle Hidden -ErrorAction Stop`,
  );
  app.quit();
  return false;
}

function zapretConsoleNativeTypeScript() {
  return (
    `if (-not ('ZapretConsoleNative' -as [type])) { ` +
    `Add-Type -TypeDefinition 'using System; using System.Runtime.InteropServices; public static class ZapretConsoleNative { [DllImport("kernel32.dll")] public static extern bool FreeConsole(); [DllImport("kernel32.dll")] public static extern bool AttachConsole(uint processId); [DllImport("kernel32.dll")] public static extern IntPtr GetConsoleWindow(); [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr hWnd, int nCmdShow); }' }`
  );
}

function hideZapretConsoleScript(root) {
  return (
    `${zapretConsoleNativeTypeScript()}; ` +
    `$consoleRoot = [IO.Path]::GetFullPath('${root}').TrimEnd('\\') + '\\'; ` +
    `$consoleDeadline = (Get-Date).AddSeconds(15); ` +
    `while ((Get-Date) -lt $consoleDeadline) { ` +
      `$consoleTarget = Get-CimInstance Win32_Process -Filter "Name='winws2.exe' OR Name='winws.exe'" | ` +
      `Where-Object { $_.ExecutablePath -and [IO.Path]::GetFullPath($_.ExecutablePath).StartsWith($consoleRoot, [StringComparison]::OrdinalIgnoreCase) } | ` +
      `Select-Object -First 1; ` +
      `if ($consoleTarget) { [void][ZapretConsoleNative]::FreeConsole(); ` +
      `if ([ZapretConsoleNative]::AttachConsole([uint32]$consoleTarget.ProcessId)) { ` +
      `$consoleHandle = [ZapretConsoleNative]::GetConsoleWindow(); ` +
      `if ($consoleHandle -ne [IntPtr]::Zero) { [void][ZapretConsoleNative]::ShowWindow($consoleHandle, 0) }; ` +
      `[void][ZapretConsoleNative]::FreeConsole() }; break }; ` +
      `Start-Sleep -Milliseconds 250 }`
  );
}

function parsePortRange(value, fallback) {
  if (!value || !/^\d+(?:-\d+)?(?:,\d+(?:-\d+)?)*$/.test(value)) return fallback;
  const isValid = value.split(',').every((part) => {
    const [start, end = start] = part.split('-').map(Number);
    return start > 0 && end <= 65535 && start <= end;
  });
  return isValid ? value : fallback;
}

async function getGameSettings() {
  const gameSettingsPath = path.join(getZapretRoot(), 'utils', 'game_filter.enabled');
  let content = '';
  try {
    content = await fs.readFile(gameSettingsPath, 'utf8');
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  const entries = Object.fromEntries(
    content.split(/\r?\n/).map((line) => {
      const separator = line.indexOf('=');
      return separator < 0 ? ['', ''] : [line.slice(0, separator).trim().toLowerCase(), line.slice(separator + 1).trim()];
    }),
  );
  return {
    mode: gameModes.has(entries.mode) ? entries.mode : 'disabled',
    tcp: parsePortRange(entries.tcp, '1024-65535'),
    udp: parsePortRange(entries.udp, '1024-65535'),
  };
}

async function getYoutubeMode() {
  const youtubeSettingsPath = path.join(getZapretRoot(), 'utils', 'youtube_ws.enabled');
  let content = '';
  try {
    content = await fs.readFile(youtubeSettingsPath, 'utf8');
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  const mode = content.match(/^mode=([a-z0-9-]+)\s*$/im)?.[1];
  return mode && youtubeModes.has(mode) ? mode : 'ws-disorder';
}

async function getUserLists() {
  const userListPaths = getUserListPaths();
  const entries = await Promise.all(
    Object.entries(userListPaths).map(async ([name, filePath]) => {
      try {
        return [name, await fs.readFile(filePath, 'utf8')];
      } catch (error) {
        if (error.code !== 'ENOENT') throw error;
        return [name, ''];
      }
    }),
  );
  return Object.fromEntries(entries);
}

function validateUserList(name, content) {
  if (!userListNames.includes(name) || typeof content !== 'string') {
    throw new Error('Неизвестный пользовательский список.');
  }
  if (Buffer.byteLength(content, 'utf8') > 256 * 1024) throw new Error('Список слишком большой (максимум 256 КБ).');

  const lines = content.replace(/\r\n?/g, '\n').split('\n');
  let entryCount = 0;
  for (let index = 0; index < lines.length; index += 1) {
    const entry = lines[index].trim();
    if (!entry || entry.startsWith('#')) continue;
    const validEntry = name === 'ipset' ? isValidIpSetEntry(entry) : domainEntryPattern.test(entry);
    if (entry !== lines[index] || entry.length > 253 || !validEntry) {
      const expected = name === 'ipset'
        ? 'укажите корректный IPv4/IPv6 адрес или CIDR.'
        : 'укажите домен без пробелов (например, example.com).';
      throw new Error(`Строка ${index + 1}: ${expected}`);
    }
    entryCount += 1;
  }
  if (name === 'general' && entryCount === 0) {
    throw new Error('В list-general-user.txt оставьте хотя бы один домен; комментарии не считаются.');
  }
  return `${lines.join('\n').replace(/\n*$/, '')}\n`;
}

function isValidIpSetEntry(entry) {
  const parts = entry.split('/');
  if (parts.length > 2) return false;
  const version = isIP(parts[0]);
  if (!version) return false;
  if (parts.length === 1) return true;
  if (!/^\d+$/.test(parts[1])) return false;
  const prefix = Number(parts[1]);
  return prefix <= (version === 4 ? 32 : 128);
}

async function getState() {
  const root = getZapretRoot();
  const entries = await fs.readdir(root, { withFileTypes: true });
  const strategies = entries
    .filter((entry) => entry.isFile() && /^general.*\.bat$/i.test(entry.name))
    .map((entry) => entry.name)
    .sort((left, right) => left.localeCompare(right, 'ru', { numeric: true, sensitivity: 'base' }));

  const systemJson = await runPowerShell(
    "$zapretProcesses = @(Get-CimInstance Win32_Process -Filter \"Name='winws2.exe' OR Name='winws.exe'\"); " +
      "$service = Get-CimInstance Win32_Service -Filter \"Name='zapret'\" -ErrorAction SilentlyContinue; " +
      "$serviceState = if ($service) { $service.State } else { 'NotInstalled' }; " +
      "$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator); " +
      "[pscustomobject]@{ process=[pscustomobject]@{ running=($zapretProcesses.Count -gt 0); count=$zapretProcesses.Count; ids=@($zapretProcesses | ForEach-Object { [int]$_.ProcessId }) }; " +
      "service=[pscustomobject]@{ installed=($null -ne $service); running=($serviceState -ne 'Stopped' -and $serviceState -ne 'NotInstalled') }; " +
      "elevated=$isAdmin } | ConvertTo-Json -Compress",
  );
  const system = JSON.parse(systemJson);
  return {
    configured: true,
    root,
    strategies,
    process: system.process,
    service: system.service,
    settings: { game: await getGameSettings(), youtubeMode: await getYoutubeMode() },
    userLists: await getUserLists(),
    elevated: system.elevated,
  };
}

function validateStrategy(strategy) {
  if (typeof strategy !== 'string' || !/^general.*\.bat$/i.test(strategy) || path.basename(strategy) !== strategy) {
    throw new Error('Выберите один из доступных сценариев.');
  }
  return path.join(getZapretRoot(), strategy);
}

function getProcessIds(processState) {
  const processIds = processState.ids;
  if (Array.isArray(processIds)) return processIds.map(Number);
  return processIds == null ? [] : [Number(processIds)];
}

ipcMain.handle('zapret:get-state', () => getState());

ipcMain.handle('app-settings:get', () => getAppSettingsSnapshot());

ipcMain.handle('app-settings:choose-root', async () => {
  if (zapretRoot) {
    const state = await getState();
    if (state.process.running || state.service.running) {
      throw new Error('Остановите стратегию или службу перед сменой папки Zapret.');
    }
  }
  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'Выберите папку Zapret',
    defaultPath: savedZapretRoot || defaultZapretDirectory,
    properties: ['openDirectory'],
  });
  if (result.canceled) return { canceled: true, settings: getAppSettingsSnapshot() };

  const selectedRoot = await validateZapretFolder(result.filePaths[0]);
  const previousRoot = zapretRoot;
  const previousSavedRoot = savedZapretRoot;
  const previousError = rootValidationError;
  zapretRoot = selectedRoot;
  savedZapretRoot = selectedRoot;
  rootValidationError = '';
  try {
    await persistAppSettings();
  } catch (error) {
    zapretRoot = previousRoot;
    savedZapretRoot = previousSavedRoot;
    rootValidationError = previousError;
    throw error;
  }
  return { canceled: false, settings: getAppSettingsSnapshot() };
});

ipcMain.handle('app-settings:set-autostart', async (_event, enabled) => {
  if (typeof enabled !== 'boolean') throw new Error('Некорректное значение автозапуска.');
  await persistAppSettings(zapretRoot, enabled);
  try {
    applyAutoStart(enabled);
  } catch (error) {
    await persistAppSettings(zapretRoot, autoStartEnabled);
    throw error;
  }
  autoStartEnabled = enabled;
  return getAppSettingsSnapshot();
});

ipcMain.handle('zapret:start', async (_event, strategy) => {
  const root = getZapretRoot();
  const scriptPath = validateStrategy(strategy);
  const state = await getState();
  if (state.service.running) throw new Error('Служба zapret уже запущена. Остановите её через менеджер службы перед запуском сценария.');
  if (state.process.running) throw new Error('Сценарий уже запущен.');
  const escapedPath = scriptPath.replace(/'/g, "''");
  const escapedRoot = root.replace(/'/g, "''");
  await runElevated(
    `$env:ZAPRET_UI = '1'; ` +
      `$command = '/d /s /c ""' + '${escapedPath}' + '""'; ` +
      `$launcher = Start-Process -FilePath $env:ComSpec -ArgumentList $command -WorkingDirectory '${escapedRoot}' -WindowStyle Hidden -PassThru; ` +
      hideZapretConsoleScript(escapedRoot),
    false,
  );
  const deadline = Date.now() + 20000;
  while (Date.now() < deadline) {
    const nextState = await getState();
    if (nextState.process.running) return { message: 'Стратегия запущена.' };
    await new Promise((resolve) => setTimeout(resolve, 750));
  }
  throw new Error('winws.exe или winws2.exe не появились после запуска. Проверьте права администратора и сообщения стратегии.');
});

ipcMain.handle('zapret:switch-strategy', async (_event, strategy) => {
  const scriptPath = validateStrategy(strategy);
  const state = await getState();
  if (state.service.running) throw new Error('Служба zapret уже запущена. Остановите её через менеджер службы перед запуском сценария.');
  if (!state.process.running) throw new Error('Запущенных сценариев не найдено.');
  const previousProcessIds = new Set(getProcessIds(state.process));
  const escapedPath = scriptPath.replace(/'/g, "''");
  const root = getZapretRoot().replace(/'/g, "''");
  await runElevated(
    `$root = [IO.Path]::GetFullPath('${root}').TrimEnd('\\') + '\\'; ` +
      "$targets = @(Get-CimInstance Win32_Process -Filter \"Name='winws2.exe' OR Name='winws.exe'\" | " +
      "Where-Object { $_.ExecutablePath -and [IO.Path]::GetFullPath($_.ExecutablePath).StartsWith($root, [StringComparison]::OrdinalIgnoreCase) }); " +
      "if ($targets.Count -eq 0) { throw 'Запущенный процесс не найден.' }; " +
      `$serviceKey = 'HKLM:\\System\\CurrentControlSet\\Services\\zapret'; ` +
      `$serviceConfig = Get-ItemProperty -Path $serviceKey -Name 'zapret-discord-youtube' -ErrorAction SilentlyContinue; ` +
      `if ($null -ne $serviceConfig) { Set-ItemProperty -Path $serviceKey -Name 'zapret-discord-youtube' -Value '${escapedPath}' -ErrorAction Stop }; ` +
      zapretConsoleNativeTypeScript() + "; " +
      "$targets | ForEach-Object { [void][ZapretConsoleNative]::FreeConsole(); " +
      "if ([ZapretConsoleNative]::AttachConsole([uint32]$_.ProcessId)) { " +
      "$consoleHandle = [ZapretConsoleNative]::GetConsoleWindow(); " +
      "if ($consoleHandle -ne [IntPtr]::Zero) { [void][ZapretConsoleNative]::ShowWindow($consoleHandle, 0) }; " +
      "[void][ZapretConsoleNative]::FreeConsole() } }; " +
      "$oldProcessIds = @($targets | ForEach-Object { $_.ProcessId }); " +
      "$targets | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction Stop }; " +
      "Wait-Process -Id $oldProcessIds -Timeout 10 -ErrorAction SilentlyContinue; " +
      "$remainingTargets = @(Get-CimInstance Win32_Process -Filter \"Name='winws2.exe' OR Name='winws.exe'\" | " +
      "Where-Object { $_.ExecutablePath -and [IO.Path]::GetFullPath($_.ExecutablePath).StartsWith($root, [StringComparison]::OrdinalIgnoreCase) -and ($oldProcessIds -contains $_.ProcessId) }); " +
      "if ($remainingTargets.Count -gt 0) { throw 'Не удалось остановить текущую стратегию.' }; " +
      "$env:ZAPRET_UI = '1'; " +
      `$command = '/d /s /c ""' + '${escapedPath}' + '""'; ` +
      `$launcher = Start-Process -FilePath $env:ComSpec -ArgumentList $command -WorkingDirectory '${root}' -WindowStyle Hidden -PassThru; ` +
      hideZapretConsoleScript(root),
    false,
  );
  const deadline = Date.now() + 20000;
  while (Date.now() < deadline) {
    const nextState = await getState();
    const newProcessStarted = getProcessIds(nextState.process).some((processId) => !previousProcessIds.has(processId));
    if (newProcessStarted) return { message: 'Стратегия сменена.' };
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error('winws.exe или winws2.exe не появились после запуска. Проверьте права администратора и сообщения стратегии.');
});

ipcMain.handle('zapret:stop', async () => {
  const state = await getState();
  if (state.service.running) throw new Error('Служба zapret активна; остановите её через менеджер службы.');
  if (!state.process.running) throw new Error('Запущенных сценариев не найдено.');
  const root = getZapretRoot().replace(/'/g, "''");
  await runElevated(
    `$root = [IO.Path]::GetFullPath('${root}').TrimEnd('\\') + '\\'; ` +
      "$targets = @(Get-CimInstance Win32_Process -Filter \"Name='winws2.exe' OR Name='winws.exe'\" | " +
      "Where-Object { $_.ExecutablePath -and [IO.Path]::GetFullPath($_.ExecutablePath).StartsWith($root, [StringComparison]::OrdinalIgnoreCase) }); " +
      "if ($targets.Count -eq 0) { throw 'Запущенный процесс не найден.' }; " +
      "$targets | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction Stop }",
  );
  return { message: 'Запущенный сценарий остановлен.' };
});

ipcMain.handle('zapret:stop-service', async () => {
  const state = await getState();
  if (!state.service.installed || !state.service.running) throw new Error('Служба zapret не запущена.');
  await runElevated("Stop-Service -Name 'zapret' -ErrorAction Stop");
  return { message: 'Служба zapret остановлена.' };
});

ipcMain.handle('zapret:set-game-mode', async (_event, mode) => {
  if (!gameModes.has(mode)) throw new Error('Недопустимый режим игрового фильтра.');
  const current = await getGameSettings();
  const gameSettingsPath = path.join(getZapretRoot(), 'utils', 'game_filter.enabled');
  await fs.writeFile(
    gameSettingsPath,
    `mode=${mode}\ntcp=${current.tcp}\nudp=${current.udp}\n`,
    'utf8',
  );
  return { message: 'Настройка игрового фильтра сохранена. Перезапустите сценарий, чтобы применить её.' };
});

ipcMain.handle('zapret:set-youtube-mode', async (_event, mode) => {
  if (!youtubeModes.has(mode)) throw new Error('Недопустимый режим YouTube WS.');
  const youtubeSettingsPath = path.join(getZapretRoot(), 'utils', 'youtube_ws.enabled');
  await fs.writeFile(youtubeSettingsPath, `mode=${mode}\n`, 'utf8');
  return { message: 'Настройка YouTube WS сохранена. Перезапустите сценарий, чтобы применить её.' };
});

ipcMain.handle('zapret:save-user-list', async (_event, name, content) => {
  const normalized = validateUserList(name, content);
  const userListPaths = getUserListPaths();
  await fs.writeFile(userListPaths[name], normalized, 'utf8');
  const fileName = path.basename(userListPaths[name]);
  return { message: `${fileName} сохранён.` };
});

function getWindowFromEvent(event) {
  const window = BrowserWindow.fromWebContents(event.sender);
  if (!window || window.isDestroyed()) throw new Error('Окно приложения недоступно.');
  return window;
}

ipcMain.handle('app-window:minimize', (event) => {
  hideWindowToTray(getWindowFromEvent(event));
});

ipcMain.on('app-window:close', (event) => {
  const window = BrowserWindow.fromWebContents(event.sender);
  if (window && !window.isDestroyed()) window.close();
});

ipcMain.handle('app-window:set-theme', (_event, theme) => {
  if (!Object.prototype.hasOwnProperty.call(trayThemeColors, theme)) {
    throw new Error('Неизвестная тема оформления.');
  }
  activeTheme = theme;
  if (tray) tray.setImage(createTrayIcon(activeTheme));
});

function showWindow() {
  if (!mainWindow || mainWindow.isDestroyed()) {
    createWindow();
    return;
  }
  if (mainWindow.isMinimized()) mainWindow.restore();
  if (lastWindowBounds) mainWindow.setBounds(lastWindowBounds);
  mainWindow.show();
  mainWindow.focus();
}

function hideWindowToTray(window) {
  lastWindowBounds = window.getBounds();
  window.hide();
}

function createTrayIcon(theme) {
  const size = 32;
  const color = trayThemeColors[theme];
  const background = [20, 27, 22, 255];
  const pixels = Buffer.alloc(size * size * 4);
  const segments = [
    [9, 10, 23, 10],
    [23, 10, 9, 22],
    [9, 22, 23, 22],
  ];

  function distanceToSegment(x, y, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lengthSquared = dx * dx + dy * dy;
    const projection = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / lengthSquared));
    return Math.hypot(x - (x1 + projection * dx), y - (y1 + projection * dy));
  }

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const centerX = x + 0.5 - size / 2;
      const centerY = y + 0.5 - size / 2;
      const radius = Math.hypot(centerX, centerY);
      if (radius > 14) continue;

      const isAccent =
        radius >= 11.5 ||
        segments.some(([x1, y1, x2, y2]) => distanceToSegment(x + 0.5, y + 0.5, x1, y1, x2, y2) <= 1.25);
      const pixelOffset = (y * size + x) * 4;
      pixels.set(isAccent ? [...color, 255] : background, pixelOffset);
    }
  }

  function createChunk(type, data) {
    const typeBuffer = Buffer.from(type);
    const chunk = Buffer.alloc(12 + data.length);
    chunk.writeUInt32BE(data.length, 0);
    typeBuffer.copy(chunk, 4);
    data.copy(chunk, 8);
    let crc = 0xffffffff;
    for (let index = 4; index < 8 + data.length; index += 1) {
      crc ^= chunk[index];
      for (let bit = 0; bit < 8; bit += 1) {
        crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
      }
    }
    chunk.writeUInt32BE((crc ^ 0xffffffff) >>> 0, 8 + data.length);
    return chunk;
  }

  const scanlines = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y += 1) {
    pixels.copy(scanlines, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  }

  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header[8] = 8;
  header[9] = 6;

  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    createChunk('IHDR', header),
    createChunk('IDAT', deflateSync(scanlines)),
    createChunk('IEND', Buffer.alloc(0)),
  ]);
  return nativeImage.createFromBuffer(png).resize({ width: 16, height: 16 });
}

function createTray() {
  if (tray) return;
  if (appIcon.isEmpty()) throw new Error(`Не удалось загрузить иконку приложения: ${appIconPath}`);
  tray = new Tray(createTrayIcon(activeTheme));
  tray.setToolTip('Zapret');
  tray.setContextMenu(
    Menu.buildFromTemplate([
      { label: 'Показать Zapret', click: showWindow },
      { type: 'separator' },
      { label: 'Выход', click: () => app.quit() },
    ]),
  );
  tray.on('click', showWindow);
  tray.on('double-click', showWindow);
}

function createWindow(startInTray = false) {
  const window = new BrowserWindow({
    width: 800,
    height: 760,
    minWidth: 800,
    minHeight: 640,
    maxWidth: 800,
    maxHeight: 800,
    frame: false,
    resizable: true,
    maximizable: false,
    minimizable: true,
    autoHideMenuBar: true,
    show: !startInTray,
    icon: appIcon,
    backgroundColor: '#101311',
    title: 'Zapret — управление',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  mainWindow = window;
  window.on('minimize', (event) => {
    event.preventDefault();
    hideWindowToTray(window);
  });
  window.on('closed', () => {
    if (mainWindow === window) mainWindow = null;
  });
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  window.webContents.on('will-navigate', (event, url) => {
    const target = new URL(url);
    if (target.protocol !== 'file:' && target.origin !== 'http://127.0.0.1:5173') {
      event.preventDefault();
    }
  });

  if (process.argv.includes('--dev')) {
    window.loadURL('http://127.0.0.1:5173');
  } else {
    window.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

app.whenReady().then(async () => {
  if (!(await ensureAdministratorApp())) return;
  await loadAppSettings();
  const startInTray = process.argv.includes(startInTrayFlag);
  Menu.setApplicationMenu(null);
  createTray();
  createWindow(startInTray);
  app.on('activate', () => {
    if (mainWindow) showWindow();
    else if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
}).catch((error) => {
  console.error(error);
  dialog.showErrorBox('Zapret', error.message);
  app.quit();
});

app.on('before-quit', () => {
  if (tray) {
    tray.destroy();
    tray = null;
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
