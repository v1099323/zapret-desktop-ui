export function getTestTone(result) {
	const checks = [result.http, result.tls12, result.tls13].filter(value => value !== 'UNSUP')
	if (checks.length && checks.every(value => value === 'ERROR')) return 'red'
	const ping = Number.parseInt(result.ping, 10)
	if (checks.some(value => value === 'ERROR') || !Number.isFinite(ping) || ping > 150)
		return 'yellow'
	return 'green'
}

export function getSiteTone(check) {
	if (!check.ok) return 'red'
	return check.latency > 150 ? 'yellow' : 'green'
}
