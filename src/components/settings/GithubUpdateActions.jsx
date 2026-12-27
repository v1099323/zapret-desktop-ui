import { Button } from '@/components/Button'

export function GithubUpdateActions({ text, settings, isRunning }) {
	const { githubUpdate, settingsBusy, downloadLatestZapret, selectGithubInstallation } = settings

	if (!githubUpdate) return null

	return (
		<>
			<p className='github-update-status'>
				{githubUpdate.updateAvailable
					? githubUpdate.latestDownloaded
						? text.updateDownloaded.replace('{version}', githubUpdate.latestVersion)
						: text.updateAvailable.replace('{version}', githubUpdate.latestVersion)
					: text.updateLatestInstalled.replace('{version}', githubUpdate.installedVersion)}
			</p>
			{githubUpdate.updateAvailable && githubUpdate.latestDownloaded && (
				<Button
					onClick={() => selectGithubInstallation(githubUpdate.latestDownloaded)}
					disabled={settingsBusy || isRunning}
				>
					{text.selectDownloadedLatest}
				</Button>
			)}
			{githubUpdate.updateAvailable && !githubUpdate.latestDownloaded && (
				<Button
					onClick={downloadLatestZapret}
					disabled={settingsBusy || isRunning}
				>
					{text.downloadLatest}
				</Button>
			)}
		</>
	)
}
