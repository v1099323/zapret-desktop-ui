import { getActiveSourceHint } from '@/utils/sourceHint'

import { Button } from '@/components/Button'

import { GithubReleaseList } from './GithubReleaseList'
import { GithubUpdateActions } from './GithubUpdateActions'

export function SourceSettings({ text, settings, state, isRunning, activeStrategy }) {
	const {
		appSettings,
		settingsBusy,
		selectZapretSource,
		checkGithubZapretUpdate,
		downloadLatestZapret
	} = settings
	const selectedZapretSource = appSettings?.source === 'github' ? 'github' : 'local'
	const activeSourceHint = getActiveSourceHint({
		state,
		activeStrategy,
		appSettings,
		selectedZapretSource,
		text
	})

	return (
		<div className='zapret-source-setting'>
			<span className='field-label'>{text.zapretSource}</span>
			<p className='source-current'>
				{text.sourceSelected.replace(
					'{source}',
					selectedZapretSource === 'github'
						? `GitHub Flowseal ${appSettings.githubVersion || ''}`
						: text.sourceLocalName
				)}
			</p>
			{(state?.process.running || state?.service.running) && (
				<p className='source-running-hint'>
					{activeSourceHint} {text.sourceChangeHint}
				</p>
			)}
			<label className={`source-option ${selectedZapretSource === 'local' ? 'selected' : ''}`}>
				<input
					type='radio'
					name='zapret-source'
					checked={selectedZapretSource === 'local'}
					onChange={() => selectZapretSource('local')}
					disabled={settingsBusy || isRunning}
				/>
				<span>
					<strong>{text.localSourceTitle}</strong>
					<small>{text.localSourceDescription}</small>
				</span>
			</label>
			<label className={`source-option ${selectedZapretSource === 'github' ? 'selected' : ''}`}>
				<input
					type='radio'
					name='zapret-source'
					checked={selectedZapretSource === 'github'}
					onChange={() => selectZapretSource('github')}
					disabled={settingsBusy || isRunning}
				/>
				<span>
					<strong>GitHub Flowseal</strong>
					<small>{text.githubSourceDescription}</small>
				</span>
			</label>
			{appSettings.source === 'github' && appSettings.githubVersion ? (
				<div className='github-install-state'>
					<p className='github-installed'>
						{text.githubInstalled.replace('{version}', appSettings.githubVersion)}
					</p>
					<Button
						variant='secondary'
						onClick={checkGithubZapretUpdate}
						disabled={settingsBusy || isRunning}
					>
						{text.checkUpdates}
					</Button>
					<GithubUpdateActions
						text={text}
						settings={settings}
						isRunning={isRunning}
					/>
				</div>
			) : appSettings.source === 'github' ? (
				<Button
					onClick={downloadLatestZapret}
					disabled={settingsBusy || isRunning}
				>
					{settingsBusy ? text.loadingSettings : text.downloadZapretLatest}
				</Button>
			) : null}
			{appSettings.source === 'github' && (
				<GithubReleaseList
					text={text}
					settings={settings}
					isRunning={isRunning}
				/>
			)}
		</div>
	)
}
