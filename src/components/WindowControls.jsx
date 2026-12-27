export function WindowControls({ text }) {
	return (
		<div className='window-controls'>
			<button
				className='window-control'
				type='button'
				onClick={() => window.zapret.minimizeWindow()}
				aria-label={text.windowMinimize}
				title={text.windowMinimize}
			>
				<svg
					viewBox='0 0 24 24'
					aria-hidden='true'
				>
					<path d='M5 12h14' />
				</svg>
			</button>
			<button
				className='window-control close-control'
				type='button'
				onClick={() => window.zapret.closeWindow()}
				aria-label={text.windowClose}
				title={text.windowClose}
			>
				<svg
					viewBox='0 0 24 24'
					aria-hidden='true'
				>
					<path d='m7 7 10 10M17 7 7 17' />
				</svg>
			</button>
		</div>
	)
}
