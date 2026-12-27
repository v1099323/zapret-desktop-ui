import { useCallback } from 'react'

import { localizeMessage } from '@/i18n/localize'

export function useZapretRefresh({
	text,
	setNotice,
	lists,
	busyRef,
	setActiveStrategy,
	setState,
	setSelectedStrategy
}) {
	const { dirtyListsRef, setUserLists } = lists

	return useCallback(async () => {
		try {
			const nextState = await window.zapret.getState()
			setState(nextState)
			setSelectedStrategy(current => {
				if (current) return current
				const rememberedStrategy = localStorage.getItem('zapret-active-strategy')
				if (nextState.process.running && nextState.strategies.includes(rememberedStrategy)) {
					return rememberedStrategy
				}
				return nextState.strategies[0] || ''
			})
			setUserLists(current => ({
				general: dirtyListsRef.current.general ? current.general : nextState.userLists.general,
				exclude: dirtyListsRef.current.exclude ? current.exclude : nextState.userLists.exclude,
				ipset: dirtyListsRef.current.ipset ? current.ipset : nextState.userLists.ipset
			}))
			if (!nextState.process.running && !busyRef.current) {
				setActiveStrategy('')
				localStorage.removeItem('zapret-active-strategy')
			}
			return nextState
		} catch (error) {
			setNotice({ type: 'error', text: localizeMessage(error.message, text) })
			return null
		}
	}, [text])
}
