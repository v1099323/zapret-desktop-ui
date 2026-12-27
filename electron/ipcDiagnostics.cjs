const { ipcMain } = require('electron')
const { execFile } = require('node:child_process')
const { createConnection, isIP } = require('node:net')
const tls = require('node:tls')

const { getState } = require('./state.cjs')

ipcMain.handle('zapret:diagnose-site', async (_event, rawUrl) => {
	const state = await getState()
	if (!state.process.running && !state.service.running) {
		throw new Error('Сначала запустите стратегию или службу Zapret.')
	}
	if (typeof rawUrl !== 'string' || rawUrl.length > 2048)
		throw new Error('Укажите корректный адрес сайта.')
	let url
	try {
		url = new URL(rawUrl.includes('://') ? rawUrl : `https://${rawUrl}`)
	} catch {
		throw new Error('Укажите корректный адрес сайта.')
	}
	if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) {
		throw new Error('Для проверки укажите адрес сайта с HTTP или HTTPS.')
	}
	const startedAt = Date.now()
	try {
		const response = await fetch(url, {
			method: 'GET',
			signal: AbortSignal.timeout(10000),
			redirect: 'follow'
		})
		await response.body?.cancel()
		return {
			ok: response.ok,
			status: response.status,
			latency: Date.now() - startedAt,
			url: url.href
		}
	} catch (error) {
		return {
			ok: false,
			status: null,
			latency: Date.now() - startedAt,
			url: url.href,
			error: error.message
		}
	}
})

function pingProbe(host) {
	return new Promise(resolve => {
		execFile(
			'ping.exe',
			['-n', '1', '-w', '1200', host],
			{ windowsHide: true, timeout: 2500 },
			(_error, stdout) => {
				const match = stdout.match(/(?:time|время)[=<]\s*(\d+(?:[.,]\d+)?)\s*(?:ms|мс)/i)
				if (match) {
					resolve(`${Math.round(Number(match[1].replace(',', '.')))} ms`)
					return
				}
				const startedAt = Date.now()
				const socket = createConnection({ host, port: 443, timeout: 2500 })
				socket.once('connect', () => {
					socket.destroy()
					resolve(`${Date.now() - startedAt} ms`)
				})
				socket.once('error', () => resolve('Timeout'))
				socket.once('timeout', () => {
					socket.destroy()
					resolve('Timeout')
				})
			}
		)
	})
}

function probeTls(host, version) {
	return new Promise(resolve => {
		const socket = tls.connect({
			host,
			port: 443,
			servername: isIP(host) ? undefined : host,
			minVersion: version,
			maxVersion: version,
			rejectUnauthorized: false,
			timeout: 3500
		})
		socket.once('secureConnect', () => {
			socket.destroy()
			resolve('OK')
		})
		socket.once('error', () => resolve('ERROR'))
		socket.once('timeout', () => {
			socket.destroy()
			resolve('ERROR')
		})
	})
}

ipcMain.handle('zapret:diagnose-endpoint', async (_event, endpoint) => {
	if (!endpoint || typeof endpoint.host !== 'string' || typeof endpoint.name !== 'string') {
		throw new Error('Некорректный адрес для теста.')
	}
	const host = endpoint.host
	const tlsProbe =
		endpoint.tlsSupported === false
			? Promise.resolve(['UNSUP', 'UNSUP'])
			: Promise.all([probeTls(host, 'TLSv1.2'), probeTls(host, 'TLSv1.3')])
	const httpProbe = endpoint.httpUrl
		? (async () => {
				try {
					const response = await fetch(endpoint.httpUrl, {
						method: 'GET',
						signal: AbortSignal.timeout(5000),
						redirect: 'follow'
					})
					await response.body?.cancel()
					return response.ok || response.status < 500 ? 'OK' : 'ERROR'
				} catch {
					return 'ERROR'
				}
			})()
		: Promise.resolve('UNSUP')
	const [ping, [tls12, tls13], http] = await Promise.all([pingProbe(host), tlsProbe, httpProbe])
	return { name: endpoint.name, http, tls12, tls13, ping }
})
