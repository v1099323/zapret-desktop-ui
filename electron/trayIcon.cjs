const { nativeImage } = require('electron')
const { deflateSync } = require('node:zlib')

const { trayThemeColors } = require('./constants.cjs')

function createTrayIcon(theme) {
	const size = 32
	const color = trayThemeColors[theme]
	const background = [20, 27, 22, 255]
	const pixels = Buffer.alloc(size * size * 4)
	const segments = [
		[9, 10, 23, 10],
		[23, 10, 9, 22],
		[9, 22, 23, 22]
	]

	function distanceToSegment(x, y, x1, y1, x2, y2) {
		const dx = x2 - x1
		const dy = y2 - y1
		const lengthSquared = dx * dx + dy * dy
		const projection = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / lengthSquared))
		return Math.hypot(x - (x1 + projection * dx), y - (y1 + projection * dy))
	}

	for (let y = 0; y < size; y += 1) {
		for (let x = 0; x < size; x += 1) {
			const centerX = x + 0.5 - size / 2
			const centerY = y + 0.5 - size / 2
			const radius = Math.hypot(centerX, centerY)
			if (radius > 14) continue

			const isAccent =
				radius >= 11.5 ||
				segments.some(
					([x1, y1, x2, y2]) => distanceToSegment(x + 0.5, y + 0.5, x1, y1, x2, y2) <= 1.25
				)
			const pixelOffset = (y * size + x) * 4
			pixels.set(isAccent ? [...color, 255] : background, pixelOffset)
		}
	}

	function createChunk(type, data) {
		const typeBuffer = Buffer.from(type)
		const chunk = Buffer.alloc(12 + data.length)
		chunk.writeUInt32BE(data.length, 0)
		typeBuffer.copy(chunk, 4)
		data.copy(chunk, 8)
		let crc = 0xffffffff
		for (let index = 4; index < 8 + data.length; index += 1) {
			crc ^= chunk[index]
			for (let bit = 0; bit < 8; bit += 1) {
				crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0)
			}
		}
		chunk.writeUInt32BE((crc ^ 0xffffffff) >>> 0, 8 + data.length)
		return chunk
	}

	const scanlines = Buffer.alloc((size * 4 + 1) * size)
	for (let y = 0; y < size; y += 1) {
		pixels.copy(scanlines, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4)
	}

	const header = Buffer.alloc(13)
	header.writeUInt32BE(size, 0)
	header.writeUInt32BE(size, 4)
	header[8] = 8
	header[9] = 6

	const png = Buffer.concat([
		Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
		createChunk('IHDR', header),
		createChunk('IDAT', deflateSync(scanlines)),
		createChunk('IEND', Buffer.alloc(0))
	])
	return nativeImage.createFromBuffer(png).resize({ width: 16, height: 16 })
}

module.exports = { createTrayIcon }
