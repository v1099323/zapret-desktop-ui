import { useState } from 'react'

import { userListDefinitions } from '@/config/options'

import { Button } from '@/components/Button'

export function UserLists({ text, state, busy, lists, onSave }) {
	const [activeList, setActiveList] = useState('general')
	const { userLists, dirtyLists, updateUserList } = lists
	const activeListDefinition =
		userListDefinitions.find(({ key }) => key === activeList) || userListDefinitions[0]
	const {
		key: activeListKey,
		title: activeListTitle,
		fileName: activeListFileName,
		description: activeListDescription
	} = activeListDefinition

	return (
		<section
			className='list-browser'
			aria-label={text.userLists}
		>
			<div
				className='list-tabs'
				role='tablist'
				aria-label={text.chooseUserList}
			>
				{userListDefinitions.map(({ key, title, fileName }) => (
					<button
						className={`list-tab ${activeList === key ? 'selected' : ''}`}
						id={`tab-${key}`}
						type='button'
						role='tab'
						aria-selected={activeList === key}
						aria-controls='user-list-panel'
						key={key}
						onClick={() => setActiveList(key)}
					>
						{text[title]}
						{dirtyLists[key] && (
							<span
								className='tab-dirty'
								aria-label={text.unsaved}
							>
								•
							</span>
						)}
						<small>{fileName}</small>
					</button>
				))}
			</div>
			<section
				className='panel list-panel'
				id='user-list-panel'
				role='tabpanel'
				aria-labelledby={`tab-${activeListKey}`}
			>
				<div className='list-heading'>
					<div>
						<p className='eyebrow'>{activeListFileName}</p>
						<h3>{text[activeListTitle]}</h3>
					</div>
					<span className={`list-dirty ${dirtyLists[activeListKey] ? 'unsaved' : ''}`}>
						{dirtyLists[activeListKey] ? text.unsaved : text.saved}
					</span>
				</div>
				<p className='list-description'>
					{text[activeListDescription]} {text.listFormat} {text.applyNextRun}
				</p>
				<textarea
					className='list-editor'
					value={userLists[activeListKey]}
					onChange={event => updateUserList(activeListKey, event.target.value)}
					spellCheck='false'
					aria-label={activeListFileName}
					disabled={!state || busy}
				/>
				<div className='list-actions'>
					<Button
						className='save-button'
						onClick={() => onSave(activeListKey)}
						disabled={!dirtyLists[activeListKey] || busy}
					>
						{text.save}
					</Button>
				</div>
			</section>
		</section>
	)
}
