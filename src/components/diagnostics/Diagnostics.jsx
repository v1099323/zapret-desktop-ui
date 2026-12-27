import { CheckSiteCard } from './CheckSiteCard'
import { CompareCard } from './CompareCard'
import { StrategyTestsCard } from './StrategyTestsCard'

export function Diagnostics({ text, state, isRunning, diagnostics }) {
	const { diagnosticTab, setDiagnosticTab } = diagnostics
	const tabs = [text.tabCheckSite, text.tabCompareStrategies, text.tabStrategyTests]

	return (
		<section className='diagnostics panel'>
			<div className='panel-heading'>
				<div>
					<p className='eyebrow'>{text.diagnosticsEyebrow}</p>
					<h3>{text.diagnosticsTitle}</h3>
				</div>
				<span className='step'>03</span>
			</div>
			<div
				className='diagnostic-tabs'
				role='tablist'
				aria-label={text.diagnosticsTabLabel}
			>
				{tabs.map((label, index) => (
					<button
						type='button'
						role='tab'
						aria-selected={diagnosticTab === index}
						className={diagnosticTab === index ? 'selected' : ''}
						key={label}
						onClick={() => setDiagnosticTab(index)}
					>
						{label}
					</button>
				))}
			</div>
			<div className='diagnostic-grid single'>
				{diagnosticTab === 0 && (
					<CheckSiteCard
						text={text}
						isRunning={isRunning}
						diagnostics={diagnostics}
					/>
				)}
				{diagnosticTab === 1 && (
					<CompareCard
						text={text}
						state={state}
						diagnostics={diagnostics}
					/>
				)}
				{diagnosticTab === 2 && (
					<StrategyTestsCard
						text={text}
						state={state}
						diagnostics={diagnostics}
					/>
				)}
			</div>
		</section>
	)
}
