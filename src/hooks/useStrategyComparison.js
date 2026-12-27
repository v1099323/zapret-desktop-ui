import { useRef, useState } from 'react'

import { localizeMessage } from '@/i18n/localize'

export function useStrategyComparison({
	state,
	activeStrategy,
	selectedStrategy,
	diagnosticSites,
	text,
	setNotice,
	setDiagnosticBusy,
	setActiveStrategy,
	refresh
}) {
	const [strategyDiagnostics, setStrategyDiagnostics] = useState([])
	const [comparisonTop, setComparisonTop] = useState([])
	const [comparisonActive, setComparisonActive] = useState(false)
	const [comparisonStopRequested, setComparisonStopRequested] = useState(false)
	const comparisonAbortRef = useRef(false)

	function stopComparison() {
		comparisonAbortRef.current = true
		setComparisonStopRequested(true)
	}

	async function compareStrategies() {
		if (!state?.process.running || state.service.running) {
			setNotice({ type: 'error', text: text.errorComparePrereq })
			return
		}
		const sites = [
			...new Set(
				diagnosticSites
					.split(/\r?\n/)
					.map(site => site.trim())
					.filter(Boolean)
			)
		].slice(0, 8)
		if (!sites.length) return
		const originalStrategy = activeStrategy || selectedStrategy
		let currentStrategy = originalStrategy
		setDiagnosticBusy(true)
		setStrategyDiagnostics([])
		setComparisonTop([])
		setComparisonActive(true)
		setComparisonStopRequested(false)
		comparisonAbortRef.current = false
		try {
			const results = []
			for (const strategy of state.strategies) {
				if (comparisonAbortRef.current) break
				if (strategy !== originalStrategy) await window.zapret.switchStrategy(strategy)
				currentStrategy = strategy
				if (comparisonAbortRef.current) break
				await new Promise(resolve => window.setTimeout(resolve, 1200))
				const checks = await Promise.all(sites.map(site => window.zapret.diagnoseSite(site)))
				results.push({
					strategy,
					checks,
					score: checks.filter(check => check.ok).length
				})
				setStrategyDiagnostics([...results])
			}
			if (!comparisonAbortRef.current) {
				const bestThree = [...results].sort((a, b) => b.score - a.score).slice(0, 3)
				setComparisonTop(bestThree)
				const best = bestThree[0]
				if (best)
					setNotice({
						type: 'success',
						text: text.compareBestResult
							.replace('{strategy}', best.strategy.replace(/\.bat$/i, ''))
							.replace('{score}', best.score)
							.replace('{total}', sites.length)
					})
			} else {
				setNotice({ type: 'success', text: text.compareStopped })
			}
		} catch (error) {
			setNotice({ type: 'error', text: localizeMessage(error.message, text) })
		} finally {
			if (originalStrategy && originalStrategy !== currentStrategy) {
				try {
					await window.zapret.switchStrategy(originalStrategy)
				} catch (error) {
					setNotice({
						type: 'error',
						text: text.errorRestoreStrategy
							.replace('{strategy}', originalStrategy)
							.replace('{error}', localizeMessage(error.message, text))
					})
				}
			}
			setActiveStrategy(originalStrategy)
			localStorage.setItem('zapret-active-strategy', originalStrategy)
			setDiagnosticBusy(false)
			setComparisonActive(false)
			setComparisonStopRequested(false)
			await refresh()
		}
	}

	return {
		strategyDiagnostics,
		comparisonTop,
		comparisonActive,
		comparisonStopRequested,
		compareStrategies,
		stopComparison
	}
}
