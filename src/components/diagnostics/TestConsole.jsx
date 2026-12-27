import { getTestTone } from '@/utils/tones'

export function TestConsole({ output, placeholder }) {
	return (
		<pre
			className='diagnostic-console'
			aria-live='polite'
		>
			{output.length
				? output.map((line, index) => {
						const match = line.match(
							/HTTP:(\w+)\s+TLS1\.2:(\w+)\s+TLS1\.3:(\w+)\s+\|\s+Ping:\s+(.+)$/
						)
						const tone = match
							? getTestTone({
									http: match[1],
									tls12: match[2],
									tls13: match[3],
									ping: match[4]
								})
							: ''
						return (
							<span
								className={tone ? `diagnostic-console-line ${tone}` : ''}
								key={`${index}-${line}`}
							>
								{line}
								{'\n'}
							</span>
						)
					})
				: placeholder}
		</pre>
	)
}
