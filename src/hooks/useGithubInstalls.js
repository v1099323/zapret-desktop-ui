import { useState } from 'react'

export function useGithubInstalls({
	setSettingsBusy,
	setSettingsError,
	setAppSettings,
	setState,
	refresh
}) {
	const [githubUpdate, setGithubUpdate] = useState(null)
	const [githubInstallations, setGithubInstallations] = useState([])

	async function refreshInstallations() {
		setGithubInstallations(await window.zapret.listGithubInstalls())
	}

	async function downloadLatestZapret() {
		setSettingsBusy(true)
		setSettingsError('')
		try {
			const settings = await window.zapret.installGithubZapret()
			setAppSettings(settings)
			await refreshInstallations()
			setState(null)
			await refresh()
			setGithubUpdate(await window.zapret.checkGithubUpdate())
		} catch (error) {
			setSettingsError(error.message)
		} finally {
			setSettingsBusy(false)
		}
	}

	async function checkGithubZapretUpdate() {
		setSettingsBusy(true)
		setSettingsError('')
		try {
			setGithubUpdate(await window.zapret.checkGithubUpdate())
		} catch (error) {
			setSettingsError(error.message)
		} finally {
			setSettingsBusy(false)
		}
	}

	async function selectGithubInstallation(installation) {
		setSettingsBusy(true)
		setSettingsError('')
		try {
			const settings = await window.zapret.selectGithubInstall(installation.path)
			setAppSettings(settings)
			await refreshInstallations()
			setState(null)
			await refresh()
		} catch (error) {
			setSettingsError(error.message)
		} finally {
			setSettingsBusy(false)
		}
	}

	async function deleteGithubInstallation(installation) {
		setSettingsBusy(true)
		setSettingsError('')
		try {
			setGithubInstallations(await window.zapret.deleteGithubInstall(installation.path))
		} catch (error) {
			setSettingsError(error.message)
		} finally {
			setSettingsBusy(false)
		}
	}

	return {
		githubUpdate,
		githubInstallations,
		refreshInstallations,
		downloadLatestZapret,
		checkGithubZapretUpdate,
		selectGithubInstallation,
		deleteGithubInstallation
	}
}
