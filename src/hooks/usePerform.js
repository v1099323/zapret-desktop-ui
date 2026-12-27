import { useState } from 'react'

import { localizeMessage } from '@/i18n/localize'

export function usePerform({ text, setNotice, refresh, setActiveStrategy, busyRef }) {
	const [busy, setBusy] = useState(false)
	const [switchingStrategy, setSwitchingStrategy] = useState(false)

	async function perform(action, isSwitchingStrategy = false) {
		busyRef.current = true
		setBusy(true)
		setSwitchingStrategy(isSwitchingStrategy)
		setNotice(null)
		try {
			const result = await action()
			setNotice({
				type: 'success',
				text: localizeMessage(result.message, text)
			})
		} catch (error) {
			setNotice({ type: 'error', text: localizeMessage(error.message, text) })
			const latestState = await refresh()
			if (!latestState?.process.running) {
				setActiveStrategy('')
				localStorage.removeItem('zapret-active-strategy')
			}
		} finally {
			busyRef.current = false
			setBusy(false)
			setSwitchingStrategy(false)
			await refresh()
		}
	}

	return { busy, switchingStrategy, setBusy, perform }
}
