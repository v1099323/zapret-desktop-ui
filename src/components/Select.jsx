import { useEffect, useRef, useState } from 'react'

export function Select({
	id,
	value,
	options,
	onChange,
	disabled = false,
	ariaLabel,
	title,
	triggerClassName = '',
	align = 'left'
}) {
	const [open, setOpen] = useState(false)
	const rootRef = useRef(null)
	const selectedOption = options.find(([optionValue]) => optionValue === value)

	useEffect(() => {
		if (!open) return undefined
		const handlePointerDown = event => {
			if (!rootRef.current?.contains(event.target)) setOpen(false)
		}
		const handleKeyDown = event => {
			if (event.key === 'Escape') setOpen(false)
		}
		document.addEventListener('mousedown', handlePointerDown)
		document.addEventListener('keydown', handleKeyDown)
		return () => {
			document.removeEventListener('mousedown', handlePointerDown)
			document.removeEventListener('keydown', handleKeyDown)
		}
	}, [open])

	useEffect(() => {
		if (disabled) setOpen(false)
	}, [disabled])

	function chooseOption(optionValue) {
		onChange(optionValue)
		setOpen(false)
	}

	return (
		<div
			className='select'
			ref={rootRef}
		>
			<button
				type='button'
				id={id}
				className={`select-trigger ${triggerClassName}`}
				aria-haspopup='listbox'
				aria-expanded={open}
				aria-label={ariaLabel}
				title={title}
				disabled={disabled}
				onClick={() => setOpen(current => !current)}
			>
				<span className='select-value'>{selectedOption?.[1] || '—'}</span>
				<svg
					className={`select-chevron ${open ? 'open' : ''}`}
					viewBox='0 0 24 24'
					aria-hidden='true'
				>
					<path d='m6 9 6 6 6-6' />
				</svg>
			</button>
			{open && (
				<ul
					className={`select-menu ${align === 'right' ? 'align-right' : ''}`}
					role='listbox'
					aria-label={ariaLabel}
				>
					{options.map(([optionValue, label]) => (
						<li key={optionValue}>
							<button
								type='button'
								role='option'
								aria-selected={optionValue === value}
								className={`select-option ${optionValue === value ? 'selected' : ''}`}
								onClick={() => chooseOption(optionValue)}
							>
								<span>{label}</span>
								{optionValue === value && (
									<svg
										viewBox='0 0 24 24'
										aria-hidden='true'
									>
										<path d='m5 13 4 4 10-10' />
									</svg>
								)}
							</button>
						</li>
					))}
				</ul>
			)}
		</div>
	)
}
