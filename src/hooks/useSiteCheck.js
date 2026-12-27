import { useState } from 'react'

import { localizeMessage } from '@/i18n/localize'

export function useSiteCheck({ text, setDiagnosticBusy }) {
	const [diagnosticSite, setDiagnosticSite] = useState('discord.com')
	const [diagnosticSites, setDiagnosticSites] = useState('discord.com\nyoutube.com')
	const [siteDiagnostic, setSiteDiagnostic] = useState(null)

	async function diagnoseSite() {
		setDiagnosticBusy(true)
		setSiteDiagnostic(null)
		try {
			setSiteDiagnostic(await window.zapret.diagnoseSite(diagnosticSite))
		} catch (error) {
			setSiteDiagnostic({
				ok: false,
				error: localizeMessage(error.message, text)
			})
		} finally {
			setDiagnosticBusy(false)
		}
	}

	return {
		diagnosticSite,
		setDiagnosticSite,
		diagnosticSites,
		setDiagnosticSites,
		siteDiagnostic,
		diagnoseSite
	}
}
