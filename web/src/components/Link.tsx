import type { MouseEvent, ReactNode } from "react"
import { useLanguage } from "../i18n/LanguageProvider.tsx"
import { useNavigate } from "../navigation.ts"
import { type Lang, pathFor } from "../services/urlState.ts"

export function Link({
	to,
	lang,
	className,
	children,
	onNavigate,
	"aria-label": ariaLabel,
	"aria-current": ariaCurrent,
}: {
	to: string
	lang?: Lang
	className?: string
	children: ReactNode
	// Runs before navigating; returning false keeps the link a link but cancels the navigation.
	onNavigate?: () => undefined | false
	"aria-label"?: string
	"aria-current"?: "page" | "true"
}) {
	const navigate = useNavigate()
	const { lang: current } = useLanguage()
	const target = lang ?? current
	const href = pathFor(target, to)
	const onClick = (event: MouseEvent) => {
		// Let the browser handle modified clicks (new tab / save-as) and non-primary buttons
		// (e.g. middle-click also opens a new tab).
		if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0)
			return
		event.preventDefault()
		if (onNavigate?.() === false) return
		const url = new URL(to, window.location.origin)
		navigate(url.pathname, url.search, { lang: target, href, sameUrl: "arrive" })
	}
	return (
		<a
			href={href}
			className={className}
			aria-label={ariaLabel}
			aria-current={ariaCurrent}
			hrefLang={lang}
			lang={lang}
			onClick={onClick}
		>
			{children}
		</a>
	)
}
