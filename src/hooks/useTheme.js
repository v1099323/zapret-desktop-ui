import { useEffect, useState } from 'react'

export function useTheme(setNotice) {
	const [theme, setTheme] = useState(() => localStorage.getItem('zapret-theme') || 'green')

	useEffect(() => {
		document.documentElement.dataset.theme = theme
		localStorage.setItem('zapret-theme', theme)
		window.zapret.setTheme(theme).catch(error => {
			setNotice({ type: 'error', text: error.message })
		})
	}, [theme])

	return [theme, setTheme]
}
