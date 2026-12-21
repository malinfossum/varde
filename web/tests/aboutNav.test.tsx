import { fireEvent, render, screen, within } from "@testing-library/react"
import { expect, test, vi } from "vitest"
import { AboutNav, type AboutPageId } from "../src/components/AboutNav.tsx"
import { LanguageProvider } from "../src/i18n/LanguageProvider.tsx"
import { NavigationContext } from "../src/navigation.ts"

function renderNav(lang: "nb" | "en", current: AboutPageId) {
	const navigate = vi.fn()
	render(
		<LanguageProvider lang={lang}>
			<NavigationContext.Provider value={navigate}>
				<AboutNav current={current} />
			</NavigationContext.Provider>
		</LanguageProvider>
	)
	return { navigate }
}

const expected = {
	nb: {
		label: "Sider om Varde",
		links: [
			["Om Varde og ansvar", "/om"],
			["Personvern", "/personvern"],
			["Kilder og lisenser", "/kilder"],
		],
	},
	en: {
		label: "Pages about Varde",
		links: [
			["About Varde and liability", "/en/om"],
			["Privacy", "/en/personvern"],
			["Sources and licenses", "/en/kilder"],
		],
	},
} as const

test.each(["nb", "en"] as const)(
	"the side nav (%s) links the three pages and marks only the current one",
	(lang) => {
		renderNav(lang, "privacy")
		const nav = screen.getByRole("navigation", { name: expected[lang].label })
		const links = within(nav).getAllByRole("link")
		expect(links.map((a) => [a.textContent, a.getAttribute("href")])).toEqual(
			expected[lang].links.map((pair) => [...pair])
		)
		expect(links.map((a) => a.getAttribute("aria-current"))).toEqual([null, "page", null])
	}
)

// The router turns this press into an arrival with no new entry (spec 2026-12-18), so the nav
// only has to navigate.
test("pressing the current page's link navigates to it like any other link", () => {
	const { navigate } = renderNav("nb", "privacy")
	fireEvent.click(screen.getByRole("link", { name: "Personvern" }))
	expect(navigate).toHaveBeenCalledWith("/personvern", "", {
		lang: "nb",
		href: "/personvern",
		occurrence: 0,
		sameUrl: "arrive",
	})
})

test("pressing another page's link navigates there", () => {
	const { navigate } = renderNav("nb", "privacy")
	fireEvent.click(screen.getByRole("link", { name: "Kilder og lisenser" }))
	expect(navigate).toHaveBeenCalledWith("/kilder", "", {
		lang: "nb",
		href: "/kilder",
		occurrence: 0,
		sameUrl: "arrive",
	})
})
