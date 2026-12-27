import { useEffect, useRef, useState } from 'react'

import { useDiagnostics } from '@/hooks/useDiagnostics'
import { useLanguage } from '@/hooks/useLanguage'
import { useNotice } from '@/hooks/useNotice'
import { usePerform } from '@/hooks/usePerform'
import { useSettings } from '@/hooks/useSettings'
import { useTheme } from '@/hooks/useTheme'
import { useUserLists } from '@/hooks/useUserLists'
import { useZapretRefresh } from '@/hooks/useZapretRefresh'

import { AppShell } from '@/components/AppShell'
import { SetupScreen } from '@/components/SetupScreen'

export function App() {
	const { language, setLanguage, text } = useLanguage()
	const [notice, setNotice] = useNotice()
	const [theme, setTheme] = useTheme(setNotice)
	const lists = useUserLists()
	const { markListSaved, resetUserLists } = lists
	const [state, setState] = useState(null)
	const [selectedStrategy, setSelectedStrategy] = useState('')
	const [activeStrategy, setActiveStrategy] = useState(
		() => localStorage.getItem('zapret-active-strategy') || ''
	)
	const busyRef = useRef(false)

	const refresh = useZapretRefresh({
		text,
		setNotice,
		lists,
		busyRef,
		setActiveStrategy,
		setState,
		setSelectedStrategy
	})
	const settings = useSettings({
		refresh,
		setState,
		setSelectedStrategy,
		setActiveStrategy,
		resetUserLists
	})
	const { busy, switchingStrategy, setBusy, perform } = usePerform({
		text,
		setNotice,
		refresh,
		setActiveStrategy,
		busyRef
	})
	const diagnostics = useDiagnostics({
		state,
		activeStrategy,
		selectedStrategy,
		text,
		setNotice,
		setActiveStrategy,
		setSelectedStrategy,
		refresh,
		busyRef,
		setBusy
	})

	useEffect(() => {
		if (!settings.appSettings?.root) return undefined
		refresh()
		const timer = window.setInterval(refresh, 3000)
		return () => window.clearInterval(timer)
	}, [refresh, settings.appSettings?.root])

	async function saveUserList(name) {
		await perform(async () => {
			const result = await window.zapret.saveUserList(name, lists.userLists[name])
			markListSaved(name)
			return result
		})
	}

	if (!settings.appSettings?.root)
		return (
			<SetupScreen
				text={text}
				settings={settings}
			/>
		)

	return (
		<AppShell
			text={text}
			theme={theme}
			setTheme={setTheme}
			language={language}
			setLanguage={setLanguage}
			state={state}
			isRunning={Boolean(state?.process.running || state?.service.running)}
			settings={settings}
			diagnostics={diagnostics}
			lists={lists}
			busy={busy}
			switchingStrategy={switchingStrategy}
			perform={perform}
			refresh={refresh}
			activeStrategy={activeStrategy}
			selectedStrategy={selectedStrategy}
			setSelectedStrategy={setSelectedStrategy}
			setActiveStrategy={setActiveStrategy}
			notice={notice}
			setNotice={setNotice}
			onSaveList={saveUserList}
		/>
	)
}
