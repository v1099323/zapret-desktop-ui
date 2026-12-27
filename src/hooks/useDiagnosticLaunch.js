import { localizeMessage } from '@/i18n/localize'

export function useDiagnosticLaunch({
	text,
	setNotice,
	setDiagnosticBusy,
	setSelectedStrategy,
	setActiveStrategy,
	refresh
}) {
	async function launchDiagnosticStrategy(strategy) {
		setDiagnosticBusy(true)
		try {
			await window.zapret.switchStrategy(strategy)
			setSelectedStrategy(strategy)
			setActiveStrategy(strategy)
			localStorage.setItem('zapret-active-strategy', strategy)
			setNotice({
				type: 'success',
				text: text.strategyLaunched.replace('{strategy}', strategy.replace(/\.bat$/i, ''))
			})
			await refresh()
		} catch (error) {
			setNotice({ type: 'error', text: localizeMessage(error.message, text) })
		} finally {
			setDiagnosticBusy(false)
		}
	}

	return { launchDiagnosticStrategy }
}
