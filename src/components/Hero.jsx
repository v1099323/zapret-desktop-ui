export function Hero({ text, isRunning }) {
	return (
		<section className='hero'>
			<div>
				<p className='eyebrow'>{text.heroEyebrow}</p>
				<h2>{isRunning ? text.heroRunning : text.heroReady}</h2>
				<p className='hero-copy'>{text.heroDescription}</p>
			</div>
			<div className={`status-visual ${isRunning ? 'running' : ''}`}>
				<span className='status-ring ring-one' />
				<span className='status-ring ring-two' />
				<span className='status-dot' />
			</div>
		</section>
	)
}
