import { localizeSettingsError } from '@/i18n/localize'

import { Button } from '@/components/Button'

import { DragBar } from './DragBar'
import { WindowControls } from './WindowControls'

export function SetupScreen({ text, settings }) {
	const { appSettings, settingsBusy, settingsError, chooseZapretFolder } = settings

	if (!appSettings) {
		return (
			<main className='setup-shell'>
				<DragBar />
				<WindowControls text={text} />
				<span className='setup-loading'>{text.loadingSettings}</span>
			</main>
		)
	}

	return (
		<main className='setup-shell'>
			<DragBar />
			<WindowControls text={text} />
			<div className='setup-content'>
				<Button
					className='setup-folder-button'
					onClick={chooseZapretFolder}
					disabled={settingsBusy}
				>
					{settingsBusy ? text.loadingSettings : text.chooseZapretFolder}
				</Button>
				{(appSettings.rootError || settingsError) && (
					<p className='setup-error'>
						{localizeSettingsError(appSettings.rootError || settingsError, text)}
					</p>
				)}
			</div>
		</main>
	)
}
