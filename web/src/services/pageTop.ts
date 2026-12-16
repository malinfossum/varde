// Back to the top of the page with focus on its h1, as an arrival would leave it. A same-route
// press adds no history entry, so there is no navigation to do this itself. The heading is the
// one the caller owns, or else the page's focusable <h1>.
export function focusPageTop(heading?: HTMLElement | null): void {
	window.scrollTo({ top: 0 })
	const target = heading ?? document.querySelector<HTMLElement>("main h1[tabindex='-1']")
	target?.focus({ preventScroll: true })
}
