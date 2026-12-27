import { useEffect, useState } from 'react'

export function useNotice() {
	const [notice, setNotice] = useState(null)

	useEffect(() => {
		if (notice?.type !== 'success') return undefined
		const timer = window.setTimeout(() => setNotice(null), 3000)
		return () => window.clearTimeout(timer)
	}, [notice])

	return [notice, setNotice]
}
