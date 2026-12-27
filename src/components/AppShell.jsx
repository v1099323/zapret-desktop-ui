import { DragBar } from '@/components/DragBar'
import { Hero } from '@/components/Hero'
import { NoticeSlot } from '@/components/NoticeSlot'
import { RunnerPanel } from '@/components/RunnerPanel'
import { SettingsPanel } from '@/components/SettingsPanel'
import { Topbar } from '@/components/Topbar'
import { UserLists } from '@/components/UserLists'
import { WindowControls } from '@/components/WindowControls'
import { Diagnostics } from '@/components/diagnostics/Diagnostics'
import { SettingsDialog } from '@/components/settings/SettingsDialog'

export function AppShell({
	text,
	theme,
	setTheme,
	language,
	setLanguage,
	state,
	isRunning,
	settings,
	diagnostics,
	lists,
	busy,
	switchingStrategy,
	perform,
	refresh,
	activeStrategy,
	selectedStrategy,
	setSelectedStrategy,
	setActiveStrategy,
	notice,
	setNotice,
	onSaveList
}) {
	return (
		<main className='shell'>
			<DragBar />
			<WindowControls text={text} />
			<Topbar
				text={text}
				theme={theme}
				setTheme={setTheme}
				language={language}
				setLanguage={setLanguage}
				isRunning={isRunning}
				state={state}
				onOpenSettings={settings.openSettings}
				hasAppUpdate={Boolean(settings.appUpdate?.updateAvailable)}
			/>
			<Hero
				text={text}
				isRunning={isRunning}
			/>
			<NoticeSlot
				notice={notice}
				setNotice={setNotice}
				text={text}
			/>
			<div className='content-grid'>
				<RunnerPanel
					text={text}
					state={state}
					activeStrategy={activeStrategy}
					selectedStrategy={selectedStrategy}
					setSelectedStrategy={setSelectedStrategy}
					setActiveStrategy={setActiveStrategy}
					isRunning={isRunning}
					busy={busy}
					switchingStrategy={switchingStrategy}
					perform={perform}
					refresh={refresh}
				/>
				<SettingsPanel
					text={text}
					state={state}
					busy={busy}
					perform={perform}
				/>
			</div>
			<Diagnostics
				text={text}
				state={state}
				isRunning={isRunning}
				diagnostics={diagnostics}
			/>
			<UserLists
				text={text}
				state={state}
				busy={busy}
				lists={lists}
				onSave={onSaveList}
			/>
			<footer>
				<span>{text.localControl.replace('{count}', state?.strategies.length ?? '—')}</span>
			</footer>
			{settings.settingsOpen && (
				<SettingsDialog
					text={text}
					settings={settings}
					state={state}
					isRunning={isRunning}
					activeStrategy={activeStrategy}
				/>
			)}
		</main>
	)
}
