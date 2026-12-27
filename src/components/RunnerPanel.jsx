import { Button } from '@/components/Button'
import { Select } from '@/components/Select'

export function RunnerPanel({
	text,
	state,
	activeStrategy,
	selectedStrategy,
	setSelectedStrategy,
	setActiveStrategy,
	isRunning,
	busy,
	switchingStrategy,
	perform,
	refresh
}) {
	const canSwitchStrategy = Boolean(
		state?.process.running && selectedStrategy && selectedStrategy !== activeStrategy
	)
	const activeStrategyName =
		state?.process.running && activeStrategy ? activeStrategy.replace(/\.bat$/i, '') : ''
	const strategySummary = state?.service.running
		? text.windowsService
		: activeStrategyName ||
			(state?.process.running ? 'winws' : selectedStrategy.replace(/\.bat$/i, ''))
	const strategySummaryLabel = state?.service.running
		? text.activeService
		: state?.process.running
			? activeStrategyName
				? text.activeStrategy
				: text.activeProcess
			: text.selectedForLaunch

	function startOrSwitch() {
		perform(async () => {
			if (state?.process.running) {
				const result = await window.zapret.switchStrategy(selectedStrategy)
				setActiveStrategy(selectedStrategy)
				localStorage.setItem('zapret-active-strategy', selectedStrategy)
				return result
			}
			setActiveStrategy(selectedStrategy)
			localStorage.setItem('zapret-active-strategy', selectedStrategy)
			return window.zapret.start(selectedStrategy)
		}, canSwitchStrategy)
	}

	return (
		<section className='panel runner'>
			<div className='panel-heading'>
				<div>
					<p className='eyebrow'>{text.runnerEyebrow}</p>
					<h3>{text.strategyTitle}</h3>
				</div>
				<span className='step'>01</span>
			</div>
			<div className={`strategy-summary ${activeStrategyName ? 'running' : ''}`}>
				<div>
					<p className='eyebrow'>{strategySummaryLabel}</p>
					<strong>{strategySummary || text.noStrategy}</strong>
				</div>
				<span>{isRunning ? text.running : text.ready}</span>
			</div>
			<div className='selector-header'>
				<label
					className='field-label'
					htmlFor='strategy'
				>
					{text.fileLabel}
				</label>
				<button
					className='refresh'
					onClick={refresh}
					disabled={busy}
				>
					{text.refreshStatus}
				</button>
			</div>
			<Select
				id='strategy'
				value={selectedStrategy}
				onChange={setSelectedStrategy}
				options={(state?.strategies || []).map(strategy => [
					strategy,
					strategy.replace(/\.bat$/i, '')
				])}
				ariaLabel={text.fileLabel}
				disabled={busy || state?.service.running || !state?.strategies.length}
			/>
			{state?.service.running && <p className='control-hint'>{text.hintStopService}</p>}
			{state?.process.running && !canSwitchStrategy && (
				<p className='control-hint'>{text.hintSwitchFromList}</p>
			)}
			{!state?.process.running && !state?.service.running && !selectedStrategy && (
				<p className='control-hint'>{text.hintSelectStrategy}</p>
			)}
			<div className='action-row'>
				<Button
					icon={switchingStrategy ? '…' : canSwitchStrategy ? '↻' : '▶'}
					onClick={startOrSwitch}
					disabled={
						busy ||
						state?.service.running ||
						!selectedStrategy ||
						(state?.process.running && !canSwitchStrategy)
					}
				>
					{switchingStrategy
						? text.switchingStrategy
						: canSwitchStrategy
							? text.switchStrategy
							: text.start}
				</Button>
				<Button
					variant='secondary'
					icon='■'
					onClick={() =>
						perform(() =>
							state.service.running ? window.zapret.stopService() : window.zapret.stop()
						)
					}
					disabled={busy || !isRunning}
				>
					{text.stop}
				</Button>
			</div>
			<p className='hint'>{state?.elevated ? text.adminHint : text.uacHint}</p>
		</section>
	)
}
