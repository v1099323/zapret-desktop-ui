import { localizeMessage } from '@/i18n/localize'

import { Button } from '@/components/Button'

export function CheckSiteCard({ text, isRunning, diagnostics }) {
	const { diagnosticSite, setDiagnosticSite, siteDiagnostic, diagnoseSite, diagnosticBusy } =
		diagnostics

	return (
		<article className='diagnostic-card'>
			<h4>{text.tabCheckSite}</h4>
			<p>{text.checkSiteDescription}</p>
			<input
				value={diagnosticSite}
				onChange={event => setDiagnosticSite(event.target.value)}
				placeholder='example.com'
			/>
			{!diagnosticSite.trim() && <p className='control-hint'>{text.hintEnterSite}</p>}
			{!isRunning && <p className='control-hint'>{text.hintStartForCheck}</p>}
			<Button
				variant='secondary'
				onClick={diagnoseSite}
				disabled={diagnosticBusy || !isRunning || !diagnosticSite.trim()}
			>
				{diagnosticBusy ? text.checking : text.checkSiteButton}
			</Button>
			{siteDiagnostic && (
				<div className={`diagnostic-result ${siteDiagnostic.ok ? 'ok' : 'failed'}`}>
					{siteDiagnostic.ok
						? text.siteAvailable
								.replace('{status}', siteDiagnostic.status)
								.replace('{latency}', siteDiagnostic.latency)
						: `${text.siteUnavailable}${
								siteDiagnostic.error ? ` · ${localizeMessage(siteDiagnostic.error, text)}` : ''
							}`}
				</div>
			)}
		</article>
	)
}
