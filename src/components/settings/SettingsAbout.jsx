import { Button } from '@/components/Button'

import { version } from '../../../package.json'

const author = 'ViolettLis'

function getUpdateStatus(appUpdate, text) {
	if (appUpdate.status === 'downloaded')
		return text.appUpdateDownloaded.replace('{version}', appUpdate.latestVersion)
	if (appUpdate.status === 'downloading')
		return text.appUpdateDownloading.replace('{percent}', appUpdate.percent || 0)
	if (appUpdate.updateAvailable)
		return text.appUpdateAvailable.replace('{version}', appUpdate.latestVersion)
	return text.appUpdateLatest.replace('{version}', appUpdate.currentVersion)
}

export function SettingsAbout({ text, settings }) {
	const {
		appUpdate,
		appUpdateChecking,
		appUpdateBusy,
		checkAppUpdate,
		downloadAppUpdate,
		installAppUpdate
	} = settings
	const downloaded = appUpdate?.status === 'downloaded'

	return (
		<footer className='settings-about'>
			<div className='settings-about-update'>
				<Button
					variant='secondary'
					className='settings-about-update-button'
					icon={
						<svg
							className={appUpdateChecking ? 'is-spinning' : ''}
							viewBox='0 0 24 24'
							aria-hidden='true'
						>
							<path d='M20 11a8 8 0 1 0-2.34 5.66M20 4v7h-7' />
						</svg>
					}
					onClick={() => checkAppUpdate(true)}
					disabled={appUpdateChecking || appUpdateBusy || downloaded}
				>
					{appUpdateChecking ? text.appUpdateChecking : text.checkAppUpdates}
				</Button>
				{appUpdate && (
					<p
						className={`settings-about-status ${appUpdate.updateAvailable ? 'available' : 'current'}`}
						aria-live='polite'
					>
						<span
							className='settings-about-status-icon'
							aria-hidden='true'
						>
							{appUpdate.updateAvailable ? '↑' : '✓'}
						</span>
						<span>{getUpdateStatus(appUpdate, text)}</span>
					</p>
				)}
				{appUpdate?.status === 'downloading' && (
					<progress
						className='settings-about-progress'
						max='100'
						value={appUpdate.percent || 0}
					/>
				)}
				{appUpdate?.updateAvailable && !downloaded && (
					<Button
						onClick={downloadAppUpdate}
						disabled={appUpdateBusy}
					>
						{appUpdateBusy ? text.appUpdateDownloadingButton : text.appUpdateDownload}
					</Button>
				)}
				{downloaded && <Button onClick={installAppUpdate}>{text.appUpdateInstall}</Button>}
			</div>
			<div className='settings-about__box'>
				<div className='settings-about-brand'>
					<span className='settings-about-mark'>Z</span>
					<strong>Zapret Desktop</strong>
					<span className='settings-about-version'>v{version}</span>
				</div>
				<p>{text.settingsMadeBy.replace('{author}', author)}</p>
			</div>
		</footer>
	)
}
