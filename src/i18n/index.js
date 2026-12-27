import { about } from './about'
import { app } from './app'
import { appErrors } from './appErrors'
import { diagnostics } from './diagnostics'
import { errors } from './errors'
import { lists } from './lists'
import { messages } from './messages'
import { runner } from './runner'
import { settings } from './settings'
import { source } from './source'
import { tests } from './tests'

const parts = [
	app,
	about,
	runner,
	settings,
	lists,
	source,
	diagnostics,
	tests,
	messages,
	errors,
	appErrors
]

export const translations = Object.fromEntries(
	['ru', 'en', 'ja'].map(language => [
		language,
		Object.assign({}, ...parts.map(part => part[language]))
	])
)

export function getSystemLanguage() {
	const systemLanguage =
		navigator.language || Intl.DateTimeFormat().resolvedOptions().locale || 'ru'
	if (systemLanguage.toLowerCase().startsWith('ja')) return 'ja'
	if (systemLanguage.toLowerCase().startsWith('en')) return 'en'
	return 'ru'
}
