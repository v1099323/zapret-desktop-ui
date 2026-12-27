import { Button } from '@/components/Button'

import { TestConsole } from './TestConsole'
import { TopStrategies } from './TopStrategies'

export function StrategyTestsCard({ text, state, diagnostics }) {
	const {
		diagnosticBusy,
		strategyTestActive,
		strategyTestStopRequested,
		runStrategyTests,
		stopStrategyTests,
		strategyTestOutput,
		strategyTestCompleted,
		strategyTestTop,
		launchDiagnosticStrategy
	} = diagnostics

	return (
		<article className='diagnostic-card diagnostic-suite'>
			<h4>{text.strategyTestTitle}</h4>
			<p>{text.strategyTestDescription}</p>
			{!state?.process.running && <p className='control-hint'>{text.hintStartStrategy}</p>}
			{state?.service.running && <p className='control-hint'>{text.hintStopServiceTest}</p>}
			{strategyTestActive ? (
				<Button
					variant='secondary'
					onClick={stopStrategyTests}
					disabled={strategyTestStopRequested}
				>
					{strategyTestStopRequested ? text.stoppingCheck : text.stopTest}
				</Button>
			) : (
				<Button
					onClick={runStrategyTests}
					disabled={
						diagnosticBusy ||
						!state?.process.running ||
						state?.service.running ||
						!state?.strategies.length
					}
				>
					{diagnosticBusy
						? text.testing
						: text.runTests.replace('{count}', state?.strategies.length || 0)}
				</Button>
			)}
			<TestConsole
				output={strategyTestOutput}
				placeholder={text.testResultsPlaceholder}
			/>
			{strategyTestCompleted && (
				<TopStrategies
					text={text}
					items={strategyTestTop}
					renderMeta={item => text.scoreLabel.replace('{score}', item.score)}
					onLaunch={launchDiagnosticStrategy}
					disabled={diagnosticBusy || !state?.process.running}
				/>
			)}
		</article>
	)
}
