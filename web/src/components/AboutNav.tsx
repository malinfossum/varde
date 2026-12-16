import { useId } from "react"
import { useTranslation } from "../i18n/LanguageProvider.tsx"
import { Link } from "./Link.tsx"

export type AboutPageId = "about" | "privacy" | "sources"

// The footer redesign reuses footer.privacy and footer.sources for the same three links.
const pages = [
	{ id: "about", to: "/om", key: "footer.about" },
	{ id: "privacy", to: "/personvern", key: "footer.privacy" },
	{ id: "sources", to: "/kilder", key: "footer.sources" },
] as const

// The side nav on /om, /personvern and /kilder (spec 2026-12-16, Layout). CSS shows it from
// 1024 px only; below that it is display: none, so it is out of the accessibility tree too. Its
// name differs from the footer nav's («Om nettstedet»): two landmarks may not share one.
// Pressing the current page's link adds no history entry; the layout scrolls to the top and
// focuses the h1, as an arrival does (a same-route push is no arrival in useUrlState).
export function AboutNav({ current, onCurrent }: { current: AboutPageId; onCurrent: () => void }) {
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
							<Link
								to={page.to}
								aria-current={here ? "page" : undefined}
								onNavigate={
									here
										? () => {
												onCurrent()
												return false
											}
										: undefined
								}
							>
								{t(page.key)}
							</Link>
						</li>
					)
				})}
			</ul>
		</nav>
	)
}
