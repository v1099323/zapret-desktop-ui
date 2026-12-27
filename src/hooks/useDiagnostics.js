import { useState } from 'react'

import { useDiagnosticLaunch } from './useDiagnosticLaunch'
import { useSiteCheck } from './useSiteCheck'
import { useStrategyComparison } from './useStrategyComparison'
import { useStrategyTests } from './useStrategyTests'

export function useDiagnostics(deps) {
	const [diagnosticBusy, setDiagnosticBusy] = useState(false)
	const [diagnosticTab, setDiagnosticTab] = useState(0)
	const shared = { ...deps, setDiagnosticBusy }
	const siteCheck = useSiteCheck(shared)
	const comparison = useStrategyComparison({
		...shared,
		diagnosticSites: siteCheck.diagnosticSites
	})
	const tests = useStrategyTests(shared)
	const { launchDiagnosticStrategy } = useDiagnosticLaunch(shared)

	return {
		diagnosticBusy,
		diagnosticTab,
		setDiagnosticTab,
		...siteCheck,
		...comparison,
		...tests,
		launchDiagnosticStrategy
	}
}
