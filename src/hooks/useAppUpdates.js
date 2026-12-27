import { useCallback, useEffect, useState } from 'react'

export function useAppUpdates(setSettingsError) {
	const [appUpdate, setAppUpdate] = useState(null)
	const [appUpdateChecking, setAppUpdateChecking] = useState(false)
	const [appUpdateBusy, setAppUpdateBusy] = useState(false)

	useEffect(
		() =>
			window.zapret.onAppUpdateEvent(update => {
				setAppUpdate(previous => ({
					...previous,
					...update,
					updateAvailable: update.updateAvailable ?? previous?.updateAvailable ?? false
				}))
				if (update.status === 'downloaded') setAppUpdateBusy(false)
			}),
		[]
	)

	const checkAppUpdate = useCallback(
		async (showError = false) => {
			setAppUpdateChecking(true)
			if (showError) setSettingsError('')
			try {
				setAppUpdate(await window.zapret.checkAppUpdate())
			} catch (error) {
				if (showError) setSettingsError(error.message)
			} finally {
				setAppUpdateChecking(false)
			}
		},
		[setSettingsError]
	)

	useEffect(() => {
		checkAppUpdate()
	}, [checkAppUpdate])

	async function downloadAppUpdate() {
		setAppUpdateBusy(true)
		setSettingsError('')
		setAppUpdate(previous => ({ ...previous, status: 'downloading', percent: 0 }))
		try {
			await window.zapret.downloadAppUpdate()
		} catch (error) {
			setSettingsError(error.message)
			setAppUpdate(previous => ({ ...previous, status: 'available' }))
		} finally {
			setAppUpdateBusy(false)
		}
	}

	async function installAppUpdate() {
		setSettingsError('')
		try {
			await window.zapret.installAppUpdate()
		} catch (error) {
			setSettingsError(error.message)
		}
	}

	return {
		appUpdate,
		appUpdateChecking,
		appUpdateBusy,
		checkAppUpdate,
		downloadAppUpdate,
		installAppUpdate
	}
}
