import { useRef, useState } from 'react'

const emptyLists = { general: '', exclude: '', ipset: '' }
const cleanFlags = { general: false, exclude: false, ipset: false }

export function useUserLists() {
	const [userLists, setUserLists] = useState({ ...emptyLists })
	const [dirtyLists, setDirtyLists] = useState({ ...cleanFlags })
	const dirtyListsRef = useRef({ ...cleanFlags })

	function updateUserList(name, content) {
		setUserLists(current => ({ ...current, [name]: content }))
		const nextDirty = { ...dirtyListsRef.current, [name]: true }
		dirtyListsRef.current = nextDirty
		setDirtyLists(nextDirty)
	}

	function markListSaved(name) {
		const nextDirty = { ...dirtyListsRef.current, [name]: false }
		dirtyListsRef.current = nextDirty
		setDirtyLists(nextDirty)
	}

	function resetUserLists() {
		setUserLists({ ...emptyLists })
		dirtyListsRef.current = { ...cleanFlags }
		setDirtyLists({ ...cleanFlags })
	}

	return {
		userLists,
		setUserLists,
		dirtyLists,
		dirtyListsRef,
		updateUserList,
		markListSaved,
		resetUserLists
	}
}
