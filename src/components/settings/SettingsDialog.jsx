import { localizeSettingsError } from '@/i18n/localize'

import { Button } from '@/components/Button'

import { SettingsAbout } from './SettingsAbout'
import { SourceSettings } from './SourceSettings'

export function SettingsDialog({ text, settings, state, isRunning, activeStrategy }) {
	const {
		appSettings,
		settingsBusy,
		settingsError,
		closeSettings,
		chooseZapretFolder,
		updateAutoStart
	} = settings

	return (
		<div
			className='settings-backdrop'
			onMouseDown={event => {
				if (event.target === event.currentTarget) closeSettings()
			}}
		>
			<section
				className='settings-dialog'
				role='dialog'
				aria-modal='true'
				aria-labelledby='app-settings-title'
			>
				<div className='settings-dialog-heading'>
					<div>
						<p className='eyebrow'>{text.settingsEyebrow}</p>
						<h2 id='app-settings-title'>{text.appSettingsTitle}</h2>
					</div>
					<button
						className='settings-dialog-close'
						type='button'
						onMouseDown={event => event.stopPropagation()}
						onClick={event => {
							event.preventDefault()
							event.stopPropagation()
							closeSettings()
						}}
						aria-label={text.closeNotice}
					>
						<span>x</span>
					</button>
				</div>

				<SourceSettings
					text={text}
					settings={settings}
					state={state}
					isRunning={isRunning}
					activeStrategy={activeStrategy}
				/>

				<label
					className='settings-toggle-row'
					htmlFor='launch-at-login'
				>
					<span>
						<strong>{text.autoStart}</strong>
						<small>{text.autoStartDescription}</small>
					</span>
					<input
						id='launch-at-login'
						type='checkbox'
						checked={appSettings.runAtStartup}
						onChange={event => updateAutoStart(event.target.checked)}
						disabled={settingsBusy}
					/>
				</label>

				<div className='settings-folder'>
					<span className='field-label'>{text.zapretFolder}</span>
					<code className='settings-folder-path'>{appSettings.root}</code>
					<Button
						variant='secondary'
						className='settings-folder-button'
						onClick={chooseZapretFolder}
						disabled={settingsBusy || isRunning}
					>
						{text.changeZapretFolder}
					</Button>
				</div>

				{settingsError && (
					<p
						className='settings-error'
						role='alert'
					>
						{localizeSettingsError(settingsError, text)}
					</p>
				)}

				<SettingsAbout
					text={text}
					settings={settings}
				/>
			</section>
		</div>
	)
}
