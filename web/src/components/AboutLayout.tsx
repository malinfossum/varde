import type { ReactNode } from "react"
import { useArrivalFocus } from "../hooks/useArrivalFocus.ts"
import { fill } from "../i18n/fill.ts"
import { useTranslation } from "../i18n/LanguageProvider.tsx"
import { AboutNav, type AboutPageId } from "./AboutNav.tsx"
import { PageHead } from "./PageHead.tsx"

// 2026-11-04 → 04.11.2026, the date style the rest of Varde's UI uses.
function displayDate(iso: string): string {
	const [year, month, day] = iso.split("-")
	return `${day}.${month}.${year}`
}

// What /om, /personvern and /kilder share (spec 2026-12-16, Routes and pages): the head, the
// h1 that takes focus on arrival, the page's sections, then its bottom lines and its own date.
// The side nav sits beside the article from 1024 px.
export function AboutLayout({
	arrival,
	current,
	path,
	title,
	description,
	heading,
	updated,
	notes,
	children,
}: {
	arrival: number
	current: AboutPageId
	path: string
	title: string
	description: string
	heading: string
	updated: string
	notes?: ReactNode
	children: ReactNode
}) {
	const t = useTranslation()
	const { ref } = useArrivalFocus<HTMLHeadingElement>(arrival, true)
	// The current page's side-nav link: back to the top with focus on the h1, as an arrival.
	const toTop = () => {
		window.scrollTo({ top: 0 })
		ref.current?.focus({ preventScroll: true })
	}
	return (
		<div className="about-layout">
			<PageHead title={title} description={description} path={path} />
			<AboutNav current={current} onCurrent={toTop} />
			<article className="about about-article grid gap-12 wrap-anywhere">
				<h1 ref={ref} tabIndex={-1} className="text-4xl">
					{heading}
				</h1>
				{children}
				<div className="about-foot grid gap-3">
					{notes}
					<p className="text-sm text-muted">
						{fill(t("about.updated"), { date: displayDate(updated) })}
					</p>
				</div>
			</article>
		</div>
	)
}
