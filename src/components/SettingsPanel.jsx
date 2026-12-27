import { gameOptions, youtubeOptions } from '@/config/options'

import { Select } from '@/components/Select'

export function SettingsPanel({ text, state, busy, perform }) {
	return (
		<section className='panel settings'>
			<div className='panel-heading'>
				<div>
					<p className='eyebrow'>{text.settingsEyebrow}</p>
					<h3>{text.settingsTitle}</h3>
				</div>
				<span className='step'>02</span>
			</div>
			<label
				className='field-label'
				htmlFor='game-filter'
			>
				{text.gameFilter}
			</label>
			<Select
				id='game-filter'
				value={state?.settings.game.mode || 'disabled'}
				onChange={mode => perform(() => window.zapret.setGameMode(mode))}
				options={gameOptions.map(([value, labelKey]) => [value, text[labelKey]])}
				ariaLabel={text.gameFilter}
				disabled={busy || !state}
			/>
			<label
				className='field-label second-label'
				htmlFor='youtube-ws'
			>
				{text.youtubeWs}
			</label>
			<Select
				id='youtube-ws'
				value={state?.settings.youtubeMode || 'ws-disorder'}
				onChange={mode => perform(() => window.zapret.setYoutubeMode(mode))}
				options={youtubeOptions.map(([value, labelKey]) => [value, text[labelKey]])}
				ariaLabel={text.youtubeWs}
				disabled={busy || !state}
			/>
			<p className='hint'>{text.restartHint}</p>
		</section>
	)
}
