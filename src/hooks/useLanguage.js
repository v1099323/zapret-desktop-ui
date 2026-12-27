import { useEffect, useState } from 'react'

import { getSystemLanguage, translations } from '@/i18n'

export function useLanguage() {
	const [language, setLanguage] = useState(() => {
		const savedLanguage = localStorage.getItem('zapret-language')
		return ['system', 'en', 'ja'].includes(savedLanguage) ? savedLanguage : 'system'
	})
	const languageCode = language === 'system' ? getSystemLanguage() : language
	const text = translations[languageCode]

	useEffect(() => {
		localStorage.setItem('zapret-language', language)
	}, [language])

	useEffect(() => {
		window.zapret.setLanguage(languageCode)
	}, [languageCode])

	return { language, setLanguage, text }
}
