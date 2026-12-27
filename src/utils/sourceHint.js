export function getActiveSourceHint({
	state,
	activeStrategy,
	appSettings,
	selectedZapretSource,
	text
}) {
	if (state?.service.running) return text.sourceHintService
	if (state?.process.roots?.length)
		return text.sourceHintRoots.replace('{paths}', state.process.roots.join(', '))
	if (activeStrategy)
		return text.sourceHintApp
			.replace('{strategy}', activeStrategy.replace(/\.bat$/i, ''))
			.replace(
				'{source}',
				selectedZapretSource === 'github'
					? `GitHub Flowseal ${appSettings?.githubVersion || ''}`
					: text.sourceFromLocal
			)
	return text.sourceHintExternal
}
