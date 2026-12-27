export function NoticeSlot({ notice, setNotice, text }) {
	return (
		<div className='notice-slot'>
			{notice && (
				<div
					key={`${notice.type}:${notice.text}`}
					className={`notice ${notice.type}`}
					role='status'
				>
					<span>{notice.type === 'error' ? '!' : '✓'}</span>
					<p>{notice.text}</p>
					{notice.type === 'success' && (
						<span
							className='notice-timer'
							aria-hidden='true'
						/>
					)}
					<button
						className='notice-close'
						onClick={() => setNotice(null)}
						aria-label={text.closeNotice}
					>
						×
					</button>
				</div>
			)}
		</div>
	)
}
