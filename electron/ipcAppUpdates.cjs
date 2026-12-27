const { ipcMain } = require('electron')

const { checkAppUpdate, downloadAppUpdate, installAppUpdate } = require('./appUpdates.cjs')

ipcMain.handle('app-updates:check', () => checkAppUpdate())
ipcMain.handle('app-updates:download', () => downloadAppUpdate())
ipcMain.handle('app-updates:install', () => installAppUpdate())
