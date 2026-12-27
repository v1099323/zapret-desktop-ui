export function Button({
	variant = 'primary',
	icon,
	children,
	className = '',
	type = 'button',
	...props
}) {
	return (
		<button
			type={type}
			className={`button ${variant} ${className}`}
			{...props}
		>
			{icon && <span className='button-icon'>{icon}</span>}
			{children}
		</button>
	)
}
