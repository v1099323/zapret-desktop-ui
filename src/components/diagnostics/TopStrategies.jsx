import { Button } from '@/components/Button'

export function TopStrategies({ text, items, renderMeta, onLaunch, disabled }) {
	return (
		<div className='diagnostic-top'>
			<h4>{text.topStrategies}</h4>
			{items.map((item, index) => (
				<div
					className='diagnostic-top-row'
					key={item.strategy}
				>
					<span>
						<b>#{index + 1}</b> {item.strategy.replace(/\.bat$/i, '')}
						<small>{renderMeta(item)}</small>
					</span>
					<Button
						variant='secondary'
						onClick={() => onLaunch(item.strategy)}
						disabled={disabled}
					>
						{text.start}
					</Button>
				</div>
			))}
		</div>
	)
}
