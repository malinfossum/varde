import { fireEvent, render, screen, within } from "@testing-library/react"
import { expect, test, vi } from "vitest"
import type { AboutPageId } from "../src/components/AboutNav.tsx"
import { AboutNav } from "../src/components/AboutNav.tsx"
import { LanguageProvider } from "../src/i18n/LanguageProvider.tsx"
import { NavigationContext } from "../src/navigation.ts"

function renderNav(lang: "nb" | "en", current: AboutPageId) {
	const onCurrent = vi.fn()
	const navigate = vi.fn()
	render(
		<LanguageProvider lang={lang}>
			<NavigationContext.Provider value={navigate}>
				<AboutNav current={current} onCurrent={onCurrent} />
			</NavigationContext.Provider>
		</LanguageProvider>
	)
	return { onCurrent, navigate }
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

test("pressing the current page's link calls onCurrent and navigates nowhere", () => {
	const { onCurrent, navigate } = renderNav("nb", "privacy")
	fireEvent.click(screen.getByRole("link", { name: "Personvern" }))
	expect(onCurrent).toHaveBeenCalledTimes(1)
	expect(navigate).not.toHaveBeenCalled()
})

test("pressing another page's link navigates there", () => {
	const { onCurrent, navigate } = renderNav("nb", "privacy")
	fireEvent.click(screen.getByRole("link", { name: "Kilder og lisenser" }))
	expect(onCurrent).not.toHaveBeenCalled()
	expect(navigate).toHaveBeenCalledWith("/kilder", "", { lang: "nb", href: "/kilder" })
})
