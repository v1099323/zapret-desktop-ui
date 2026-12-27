import { useRef, useState } from 'react'

import { strategyTestEndpoints } from '@/config/endpoints'

import { localizeMessage } from '@/i18n/localize'

import { getTestTone } from '@/utils/tones'

export function useStrategyTests({
	state,
	activeStrategy,
	selectedStrategy,
	text,
	setNotice,
	setDiagnosticBusy,
	setActiveStrategy,
	refresh,
	busyRef,
	setBusy
}) {
	const [strategyTestOutput, setStrategyTestOutput] = useState([])
	const [strategyTestResults, setStrategyTestResults] = useState([])
	const [strategyTestTop, setStrategyTestTop] = useState([])
	const [strategyTestCompleted, setStrategyTestCompleted] = useState(false)
	const [strategyTestActive, setStrategyTestActive] = useState(false)
	const [strategyTestStopRequested, setStrategyTestStopRequested] = useState(false)
	const strategyTestAbortRef = useRef(false)

	function stopStrategyTests() {
		strategyTestAbortRef.current = true
		setStrategyTestStopRequested(true)
	}

	function rankStrategies(strategies, collected) {
		return strategies
			.map(strategy => {
				const strategyRows = collected.filter(row => row.strategy === strategy)
				return {
					strategy,
					score: strategyRows.reduce(
						(total, row) => total + (row.tone === 'green' ? 2 : row.tone === 'yellow' ? 1 : 0),
						0
					)
				}
			})
			.sort((a, b) => b.score - a.score)
			.slice(0, 3)
	}

	async function runStrategyTests() {
		if (!state?.process.running || state.service.running) {
			setNotice({ type: 'error', text: text.errorTestPrereq })
			return
		}
		const originalStrategy = activeStrategy || selectedStrategy
		if (!originalStrategy) return
		let currentStrategy = originalStrategy
		setDiagnosticBusy(true)
		setStrategyTestActive(true)
		setStrategyTestStopRequested(false)
		strategyTestAbortRef.current = false
		busyRef.current = true
		setBusy(true)
		setStrategyTestOutput([text.testStarting])
		setStrategyTestResults([])
		setStrategyTestTop([])
		setStrategyTestCompleted(false)
		const collected = []
		let completed = false
		try {
			for (let index = 0; index < state.strategies.length; index += 1) {
				if (strategyTestAbortRef.current) break
				const strategy = state.strategies[index]
				if (strategy !== currentStrategy) await window.zapret.switchStrategy(strategy)
				currentStrategy = strategy
				if (strategyTestAbortRef.current) break
				setStrategyTestOutput(lines => [
					...lines,
					`[${index + 1}/${state.strategies.length}] ${strategy}`,
					'------------------------------------------------------------',
					'> Starting config...',
					'> Running tests...'
				])
				const rows = (
					await Promise.all(
						strategyTestEndpoints.map(endpoint => window.zapret.diagnoseEndpoint(endpoint))
					)
				).map(row => ({ ...row, strategy, tone: getTestTone(row) }))
				collected.push(...rows)
				setStrategyTestResults([...collected])
				setStrategyTestOutput(lines => [
					...lines,
					...rows.map(
						row =>
							`${row.name.padEnd(24)} HTTP:${row.http.padEnd(5)} TLS1.2:${row.tls12.padEnd(5)} TLS1.3:${row.tls13.padEnd(5)} | Ping: ${row.ping}`
					),
					'------------------------------------------------------------'
				])
				if (strategyTestAbortRef.current) break
			}
			completed = !strategyTestAbortRef.current
			if (completed) {
				setStrategyTestTop(rankStrategies(state.strategies, collected))
				setStrategyTestCompleted(true)
			}
			if (strategyTestAbortRef.current) setStrategyTestOutput(lines => [...lines, text.testStopped])
		} catch (error) {
			setStrategyTestOutput(lines => [...lines, `ERROR: ${localizeMessage(error.message, text)}`])
		} finally {
			if (currentStrategy !== originalStrategy) {
				try {
					await window.zapret.switchStrategy(originalStrategy)
				} catch (error) {
					setStrategyTestOutput(lines => [
						...lines,
						text.errorRestoreStrategy
							.replace('{strategy}', originalStrategy)
							.replace('{error}', localizeMessage(error.message, text))
					])
				}
			}
			setActiveStrategy(originalStrategy)
			localStorage.setItem('zapret-active-strategy', originalStrategy)
			setBusy(false)
			busyRef.current = false
			setDiagnosticBusy(false)
			setStrategyTestActive(false)
			setStrategyTestStopRequested(false)
			await refresh()
		}
	}

	return {
		strategyTestOutput,
		strategyTestResults,
		strategyTestTop,
		strategyTestCompleted,
		strategyTestActive,
		strategyTestStopRequested,
		runStrategyTests,
		stopStrategyTests
	}
}
