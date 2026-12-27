import { themeOptions } from '@/config/options'

import { Select } from '@/components/Select'

const languageOptions = [
	['system', 'systemLanguage'],
	['en', 'English'],
	['ja', '日本語']
]

export function Topbar({
	text,
	theme,
	setTheme,
	language,
	setLanguage,
	isRunning,
	state,
	onOpenSettings,
	hasAppUpdate
}) {
	return (
		<header className='topbar'>
			<div className='brand'>
				<div className='brand-mark'>Z</div>
				<div>
					<p className='eyebrow'>{text.brandTag}</p>
					<h1>Zapret</h1>
				</div>
			</div>
			<div className='header-actions'>
				<Select
					triggerClassName='header-select'
					value={theme}
					onChange={setTheme}
					options={themeOptions.map(([value, labelKey]) => [value, text[labelKey]])}
					ariaLabel={text.themeLabel}
					title={text.themeLabel}
					align='right'
				/>
				<Select
					triggerClassName='header-select language-select'
					value={language}
					onChange={setLanguage}
					options={languageOptions.map(([value, label]) => [value, text[label] || label])}
					ariaLabel={text.languageLabel}
					title={text.languageLabel}
					align='right'
				/>
				<div className='connection'>
					<span className={`pulse ${isRunning ? 'active' : ''}`} />
					{state?.service.running
						? text.connectionService
						: state?.process.running
							? text.connectionProcess
							: text.connectionInactive}
				</div>
				<button
					className='header-settings'
					type='button'
					onClick={onOpenSettings}
					aria-label={text.settingsButton}
					title={text.settingsButton}
				>
					<svg
						viewBox='0 0 24 24'
						aria-hidden='true'
					>
						<circle
							cx='12'
							cy='12'
							r='3'
						/>
						<path d='M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.1 15a1.65 1.65 0 0 0-1.51-1H2.5a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 8.42 4a1.65 1.65 0 0 0 1-1.51V2.4a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 8.4a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1.6Z' />
					</svg>
					{hasAppUpdate && (
						<span
							className='settings-update-badge'
							aria-label={text.appUpdateAvailableShort}
						/>
					)}
				</button>
			</div>
		</header>
	)
}
