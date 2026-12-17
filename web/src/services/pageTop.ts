// Back to the top of the page with focus on its h1, as an arrival would leave it. A same-route
// press adds no history entry, so there is no navigation to do this itself. It is the current
// page link's onNavigate, so it returns false: the Link then navigates nowhere.
export function focusPageTop(): false {
	window.scrollTo({ top: 0 })
	document.querySelector<HTMLElement>("main h1[tabindex='-1']")?.focus({ preventScroll: true })
	return false
}
