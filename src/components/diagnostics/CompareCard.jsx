import { getSiteTone } from '@/utils/tones'

import { Button } from '@/components/Button'

import { TopStrategies } from './TopStrategies'

function ComparisonConsole({ state, strategyDiagnostics }) {
	return (
		<pre
			className='diagnostic-console'
			aria-live='polite'
		>
			{strategyDiagnostics
				.flatMap((result, index) => [
					{
						text: `[${index + 1}/${state?.strategies.length || strategyDiagnostics.length}] ${result.strategy}`,
						tone: ''
					},
					{
						text: '------------------------------------------------------------',
						tone: ''
					},
					{ text: '> Starting config...', tone: '' },
					{ text: '> Running tests...', tone: '' },
					...result.checks.map(check => ({
						text: `${new URL(check.url).hostname.padEnd(24)} HTTP:${check.ok ? 'OK' : 'ERROR'} | Response: ${check.latency} ms`,
						tone: getSiteTone(check)
					}))
				])
				.map((line, index) => (
					<span
						className={line.tone ? `diagnostic-console-line ${line.tone}` : ''}
						key={`${index}-${line.text}`}
					>
						{line.text}
						{'\n'}
					</span>
				))}
		</pre>
	)
}

export function CompareCard({ text, state, diagnostics }) {
	const {
		diagnosticSites,
		setDiagnosticSites,
		diagnosticBusy,
		comparisonActive,
		comparisonStopRequested,
		compareStrategies,
		stopComparison,
		strategyDiagnostics,
		comparisonTop,
		launchDiagnosticStrategy
	} = diagnostics

	return (
		<article className='diagnostic-card'>
			<h4>{text.tabCompareStrategies}</h4>
			<p>{text.compareDescription}</p>
			<textarea
				value={diagnosticSites}
				onChange={event => setDiagnosticSites(event.target.value)}
				rows='3'
				aria-label={text.compareSitesLabel}
			/>
			{!state?.process.running && <p className='control-hint'>{text.hintStartStrategy}</p>}
			{state?.service.running && <p className='control-hint'>{text.hintStopServiceCompare}</p>}
			{comparisonActive ? (
				<Button
					variant='secondary'
					onClick={stopComparison}
					disabled={comparisonStopRequested}
				>
					{comparisonStopRequested ? text.stoppingCheck : text.stopCheck}
				</Button>
			) : (
				<Button
					onClick={compareStrategies}
					disabled={
						diagnosticBusy ||
						!state?.process.running ||
						state?.service.running ||
						!state?.strategies.length
					}
				>
					{diagnosticBusy ? text.diagnosing : text.findBestConfig}
				</Button>
			)}
			{strategyDiagnostics.length > 0 && (
				<ComparisonConsole
					state={state}
					strategyDiagnostics={strategyDiagnostics}
				/>
			)}
			{comparisonTop.length > 0 && (
				<TopStrategies
					text={text}
					items={comparisonTop}
					renderMeta={item =>
						text.sitesAvailable
							.replace('{score}', item.score)
							.replace('{total}', item.checks.length)
					}
					onLaunch={launchDiagnosticStrategy}
					disabled={diagnosticBusy || !state?.process.running}
				/>
			)}
		</article>
	)
}
