import { useId } from "react"
import { useTranslation } from "../i18n/LanguageProvider.tsx"
import { Link } from "./Link.tsx"

// footer.privacy is a column label in the footer now; footer.about and footer.sources still name
// these links there too.
const pages = [
	{ id: "about", to: "/om", key: "footer.about" },
	{ id: "privacy", to: "/personvern", key: "footer.privacy" },
	{ id: "sources", to: "/kilder", key: "footer.sources" },
] as const

export type AboutPageId = (typeof pages)[number]["id"]

// Whether a route kind is one of the pages above, so the footer marks the same pages current.
export function isAboutPage(kind: string): kind is AboutPageId {
	return pages.some((page) => page.id === kind)
}

// The side nav on /om, /personvern and /kilder (spec 2026-12-16, Layout). CSS shows it from
// 1024 px only; below that it is display: none, so it is out of the accessibility tree too. Its
// name differs from both footer navs («Om nettstedet» and «Personvern»): two landmarks may not
// share one.
// Pressing the current page's link is an arrival with no new history entry, as for any Link
// (spec 2026-12-18, the router's sameUrl rule).
export function AboutNav({ current }: { current: AboutPageId }) {
	const t = useTranslation()
	const labelId = useId()
	return (
		<nav aria-labelledby={labelId} className="about-nav">
			<p id={labelId} className="about-nav-label">
				{t("aboutNav.label")}
			</p>
			{/* biome-ignore lint/a11y/noRedundantRoles: VoiceOver drops it when list-style is none */}
			<ul role="list">
				{pages.map((page) => {
					const here = page.id === current
					return (
						<li key={page.id}>
							<Link to={page.to} aria-current={here ? "page" : undefined}>
								{t(page.key)}
							</Link>
						</li>
					)
				})}
			</ul>
		</nav>
	)
}
