import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, expect, test } from "vitest"
import { App } from "../src/App.tsx"
import en from "../src/i18n/en.json"
import nb from "../src/i18n/nb.json"
import { stubDataFiles } from "./stubData.ts"

afterEach(() => {
	window.history.replaceState(null, "", "/")
})

const footer = () => screen.getByRole("contentinfo")

const copy = {
	nb: {
		path: "/",
		prefix: "",
		liability: "Varde er en oversikt, ikke en nødtjeneste. Ved fare for liv og helse, ring 113.",
		about: "Om nettstedet",
		privacy: "Personvern",
		links: {
			about: "Om Varde og ansvar",
			sources: "Kilder og lisenser",
			privacy: /^Ingen sporing\.\s+Ingen informasjonskapsler\.\s*\(personvern\)$/,
			history: "Slik sletter du historikken",
			report: "Meld feil",
			github: "Kildekode på GitHub",
		},
	},
	en: {
		path: "/en/",
		prefix: "/en",
		liability:
			"Varde is a directory, not an emergency service. If life or health is in danger, call 113.",
		about: "About this site",
		privacy: "Privacy",
		links: {
			about: "About Varde and liability",
			sources: "Sources and licenses",
			privacy: /^No tracking\.\s+No cookies\.\s*\(privacy\)$/,
			history: "How to clear your history",
			report: "Report an error",
			github: "Source code on GitHub",
		},
	},
} as const

test.each(["nb", "en"] as const)("the footer (%s): four groups, every target", (lang) => {
	const c = copy[lang]
	stubDataFiles()
	window.history.replaceState(null, "", c.path)
	render(<App />)
	const f = footer()
	const row = f.querySelector(".footer-row") as HTMLElement
	// One DOM order at every width: brand, Om nettstedet, Personvern, toolbar.
	const groups = [...row.children]
	expect(groups.map((g) => g.className.split(" ")[0])).toEqual([
		"footer-brand",
		"footer-col",
		"footer-col",
		"footer-bar",
	])
	const brand = groups[0] as HTMLElement
	expect(brand).toHaveTextContent("© Varde")
	expect(brand).toHaveTextContent(c.liability)
	expect(within(brand).getByRole("link", { name: "113" })).toHaveAttribute("href", "tel:113")
	const about = within(f).getByRole("navigation", { name: c.about })
	const privacy = within(f).getByRole("navigation", { name: c.privacy })
	expect([groups[1], groups[2]]).toEqual([about, privacy])
	const href = (scope: HTMLElement, name: string | RegExp) =>
		within(scope).getByRole("link", { name }).getAttribute("href")
	expect(href(about, c.links.about)).toBe(`${c.prefix}/om`)
	expect(href(about, c.links.sources)).toBe(`${c.prefix}/kilder`)
	expect(href(privacy, c.links.privacy)).toBe(`${c.prefix}/personvern`)
	expect(href(privacy, c.links.history)).toBe(`${c.prefix}/personvern#slett-historikk`)
	const bar = groups[3] as HTMLElement
	expect(href(bar, c.links.report)).toBe(`${c.prefix}/om#meld-feil`)
	const github = within(bar).getByRole("link", { name: c.links.github })
	expect(github).toHaveAttribute("href", "https://github.com/malinfossum/varde")
	expect(github).toHaveAttribute("rel", "noopener noreferrer")
	// The icons are named by hidden text; the tooltip repeats the name and is hidden from readers.
	for (const name of [c.links.report, c.links.github]) {
		const link = within(bar).getByRole("link", { name })
		expect(link.querySelector("svg")).toHaveAttribute("aria-hidden", "true")
		expect(link.querySelector(".footer-tip")).toHaveAttribute("aria-hidden", "true")
	}
	expect(within(bar).getAllByRole("button")).toHaveLength(3)
	// Nothing is the current page on the landing.
	expect(f.querySelector("[aria-current]")).toBeNull()
})

test.each([
	["/om", "Om Varde og ansvar"],
	["/kilder", "Kilder og lisenser"],
	["/personvern", /^Ingen sporing/],
] as const)("on %s the footer marks its link as the current page", (path, name) => {
	stubDataFiles()
	window.history.replaceState(null, "", path)
	render(<App />)
	const current = footer().querySelectorAll("[aria-current]")
	expect(current).toHaveLength(1)
	expect(within(footer()).getByRole("link", { name })).toHaveAttribute("aria-current", "page")
})

// Off the about pages no footer link is the current page (#216): a page with its own route, and
// an unknown path.
test.each(["/sok", "/nope"])("on %s no footer link is the current page", (path) => {
	stubDataFiles()
	window.history.replaceState(null, "", path)
	render(<App />)
	expect(footer().querySelector("[aria-current]")).toBeNull()
})

test("on /en/kilder the English link is the current page", () => {
	stubDataFiles()
	window.history.replaceState(null, "", "/en/kilder")
	render(<App />)
	expect(within(footer()).getByRole("link", { name: "Sources and licenses" })).toHaveAttribute(
		"aria-current",
		"page"
	)
})

// My ruling: the label is the guide's heading, in both languages.
test("footer.history equals privacy.historyHeading in both languages", () => {
	expect(nb["footer.history"]).toBe(nb["privacy.historyHeading"])
	expect(en["footer.history"]).toBe(en["privacy.historyHeading"])
})

test("Escape hides the footer tooltips until focus returns to a footer control", () => {
	stubDataFiles()
	render(<App />)
	const row = footer().querySelector(".footer-row") as HTMLElement
	act(() => {
		fireEvent.keyDown(document, { key: "Escape" })
	})
	expect(row).toHaveAttribute("data-tips", "hidden")
	act(() => {
		within(footer()).getByRole("link", { name: "Meld feil" }).focus()
	})
	expect(row).not.toHaveAttribute("data-tips")
})
