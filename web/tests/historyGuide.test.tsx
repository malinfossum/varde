import { screen, within } from "@testing-library/react"
import { afterEach, expect, test } from "vitest"
import { renderAt, text } from "./aboutPages.tsx"

afterEach(() => {
	window.history.replaceState(null, "", "/")
})

const pathOf = { nb: "/personvern", en: "/en/personvern" } as const
const BROWSERS = ["ChromeAndroid", "ChromeDesktop", "SafariIphone", "EdgeDesktop"] as const

async function guide(lang: "nb" | "en"): Promise<HTMLElement> {
	renderAt(pathOf[lang])
	const heading = await screen.findByRole("heading", {
		level: 2,
		name: text(lang, "privacy.historyHeading"),
	})
	expect(heading).toHaveAttribute("id", "slett-historikk")
	return heading.closest("section") as HTMLElement
}

test.each(["nb", "en"] as const)(
	"the guide (%s) has four closed browser blocks with plain-text summaries",
	async (lang) => {
		const section = await guide(lang)
		const blocks = [...section.querySelectorAll("details")]
		expect(blocks).toHaveLength(4)
		blocks.forEach((block, i) => {
			expect(block.open).toBe(false)
			const summary = block.querySelector("summary") as HTMLElement
			expect(summary.textContent).toBe(text(lang, `privacy.history${BROWSERS[i]}Title`))
			expect(summary.querySelector("h1, h2, h3, h4, h5, h6")).toBeNull()
		})
	}
)

test.each(["nb", "en"] as const)(
	"each block (%s) holds the three h3s in order, then a source link that opens a new tab",
	async (lang) => {
		const section = await guide(lang)
		for (const [i, block] of [...section.querySelectorAll("details")].entries()) {
			const h3s = [...block.querySelectorAll("h3")].map((h) => h.textContent)
			expect(h3s).toEqual(
				["privacy.historyOne", "privacy.historyAll", "privacy.historyPriv"].map((k) =>
					text(lang, k)
				)
			)
			const link = block.querySelector("a") as HTMLAnchorElement
			const id = BROWSERS[i]
			expect(link).toHaveAttribute("href", text(lang, `privacy.history${id}Href`))
			expect(link).toHaveAttribute("target", "_blank")
			expect(link).toHaveAttribute("rel", "noopener noreferrer")
			expect(link.querySelector(".visually-hidden")).toHaveTextContent(
				text(lang, "privacy.historyNewTab")
			)
			expect(link).toHaveTextContent(text(lang, `privacy.history${id}Source`))
			// «Kilde:» is a muted label before the link, not part of its name (labels look like labels).
			expect(link).not.toHaveTextContent(text(lang, "privacy.historySource"))
			const label = link.previousElementSibling as HTMLElement
			expect(label).toHaveTextContent(`${text(lang, "privacy.historySource")}:`)
			expect(label).toHaveClass("text-muted")
		}
	}
)

test.each(["nb", "en"] as const)(
	"each block (%s) lists every step of the prototype copy",
	async (lang) => {
		const section = await guide(lang)
		for (const [i, block] of [...section.querySelectorAll("details")].entries()) {
			const id = BROWSERS[i]
			const all = text(lang, `privacy.history${id}All`).split("\n")
			const lists = [...block.querySelectorAll("ol")].map((ol) =>
				[...ol.querySelectorAll("li")].map((li) => li.textContent)
			)
			expect(lists.at(-1)).toEqual(all)
			if (id === "EdgeDesktop") {
				// Microsoft describes no way to delete one page, so this block says so in a paragraph.
				expect(lists).toHaveLength(1)
				expect(within(block).getByText(text(lang, "privacy.historyEdgeDesktopOne")).tagName).toBe(
					"P"
				)
			} else {
				expect(lists[0]).toEqual(text(lang, `privacy.history${id}One`).split("\n"))
			}
		}
	}
)

test.each(["nb", "en"] as const)(
	"the help-page line (%s) comes before the first source link",
	async (lang) => {
		const section = await guide(lang)
		const line = within(section).getByText(text(lang, "privacy.historyHelpPages"))
		const firstLink = section.querySelector("details a") as HTMLElement
		expect(line.compareDocumentPosition(firstLink) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
	}
)
