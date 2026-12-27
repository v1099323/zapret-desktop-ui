import { useEffect, useState } from 'react'

import { useAppUpdates } from './useAppUpdates'
import { useGithubInstalls } from './useGithubInstalls'

export function useSettings({
	refresh,
	setState,
	setSelectedStrategy,
	setActiveStrategy,
	resetUserLists
}) {
	const [appSettings, setAppSettings] = useState(null)
	const [settingsOpen, setSettingsOpen] = useState(false)
	const [settingsBusy, setSettingsBusy] = useState(false)
	const [settingsError, setSettingsError] = useState('')
	const appUpdates = useAppUpdates(setSettingsError)
	const github = useGithubInstalls({
		setSettingsBusy,
		setSettingsError,
		setAppSettings,
		setState,
		refresh
	})

	useEffect(() => {
		window.zapret
			.getAppSettings()
			.then(setAppSettings)
			.catch(error => {
				setSettingsError(error.message)
				setAppSettings({ root: null, rootError: '', runAtStartup: false })
			})
	}, [])

	useEffect(() => {
		if (!settingsOpen) return undefined
		const handleKeyDown = event => {
			if (event.key === 'Escape') closeSettings()
		}
		document.addEventListener('keydown', handleKeyDown)
		return () => document.removeEventListener('keydown', handleKeyDown)
	}, [settingsOpen, settingsBusy])

	function closeSettings() {
		setSettingsOpen(false)
		setSettingsError('')
	}

	async function openSettings() {
		setSettingsError('')
		setSettingsOpen(true)
		try {
			await github.refreshInstallations()
		} catch (error) {
			setSettingsError(error.message)
		}
	}

	async function chooseZapretFolder() {
		setSettingsBusy(true)
		setSettingsError('')
		try {
			const result = await window.zapret.chooseZapretFolder()
			if (result.canceled) return
			if (appSettings?.root !== result.settings.root) {
				setState(null)
				setSelectedStrategy('')
				setActiveStrategy('')
				localStorage.removeItem('zapret-active-strategy')
				resetUserLists()
			}
			setAppSettings(result.settings)
			setSettingsOpen(false)
		} catch (error) {
			setSettingsError(error.message)
		} finally {
			setSettingsBusy(false)
		}
	}

	async function selectZapretSource(source) {
		setSettingsBusy(true)
		setSettingsError('')
		try {
			if (source === 'local' && !appSettings?.localRoot) {
				await chooseZapretFolder()
				return
			}
			const settings = await window.zapret.setZapretSource(source)
			setAppSettings(settings)
			setState(null)
			await refresh()
		} catch (error) {
			setSettingsError(error.message)
		} finally {
			setSettingsBusy(false)
		}
	}

	async function updateAutoStart(enabled) {
		setSettingsBusy(true)
		setSettingsError('')
		try {
			setAppSettings(await window.zapret.setRunAtStartup(enabled))
		} catch (error) {
			setSettingsError(error.message)
		} finally {
			setSettingsBusy(false)
		}
	}

	return {
		appSettings,
		settingsOpen,
		settingsBusy,
		settingsError,
		...appUpdates,
		...github,
		openSettings,
		closeSettings,
		chooseZapretFolder,
		selectZapretSource,
		updateAutoStart
	}
}
