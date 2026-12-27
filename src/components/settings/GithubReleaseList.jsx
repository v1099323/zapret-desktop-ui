import { Button } from '@/components/Button'

export function GithubReleaseList({ text, settings, isRunning }) {
	const { githubInstallations, settingsBusy, selectGithubInstallation, deleteGithubInstallation } =
		settings

	if (!githubInstallations.length) return null

	return (
		<div className='github-release-list'>
			<div className='github-release-heading'>
				<strong>{text.downloadedVersions}</strong>
				<span>{githubInstallations.length}</span>
			</div>
			{githubInstallations.map(installation => (
				<article
					className={`github-release-item ${installation.current ? 'current' : ''}`}
					key={installation.path}
				>
					<div>
						<strong>Zapret {installation.version}</strong>
						<small>{installation.current ? text.versionInUse : text.versionSaved}</small>
					</div>
					<div className='github-release-actions'>
						{!installation.current && (
							<Button
								variant='secondary'
								onClick={() => selectGithubInstallation(installation)}
								disabled={settingsBusy || isRunning}
							>
								{text.selectVersion}
							</Button>
						)}
						{!installation.current && (
							<button
								className='release-delete'
								type='button'
								onClick={() => deleteGithubInstallation(installation)}
								disabled={settingsBusy || isRunning}
								aria-label={text.deleteReleaseLabel.replace('{version}', installation.version)}
								title={text.deleteVersionTitle}
							>
								{text.deleteVersion}
							</button>
						)}
					</div>
				</article>
			))}
		</div>
	)
}
