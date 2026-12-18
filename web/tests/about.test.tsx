import { screen, within } from "@testing-library/react"
import { afterEach, expect, test } from "vitest"
import { ABOUT_UPDATED } from "../src/components/AboutPage.tsx"
import { REPORT_ADDRESS } from "../src/services/contactActions.ts"
import { h2sIn, pageTextHash, renderAt, text } from "./aboutPages.tsx"

afterEach(() => {
	window.history.replaceState(null, "", "/")
})

const pathOf = { nb: "/om", en: "/en/om" } as const
const prefixOf = { nb: "", en: "/en" } as const

test.each(["nb", "en"] as const)(
	"/om (%s) has its sections in order, with their ids",
	async (lang) => {
		renderAt(pathOf[lang])
		const h2s = await h2sIn(screen.getByRole("main"))
		expect(h2s.map((h) => h.textContent)).toEqual(
			[
				"about.whatHeading",
				"about.notHeading",
				"about.sourcesHeading",
				"about.reportHeading",
				"about.liabilityHeading",
			].map((key) => text(lang, key))
		)
		expect(h2s.map((h) => h.id)).toEqual([
			"about-what",
			"about-not",
			"about-sources",
			"meld-feil",
			"about-liability",
		])
		expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(text(lang, "about.heading"))
	}
)

test.each(["nb", "en"] as const)(
	"/om (%s) ends its sources section with a link to /kilder",
	async (lang) => {
		renderAt(pathOf[lang])
		const heading = await screen.findByRole("heading", {
			level: 2,
			name: text(lang, "about.sourcesHeading"),
		})
		const section = heading.closest("section") as HTMLElement
		const link = within(section).getByRole("link", { name: text(lang, "about.sourcesLink") })
		expect(link).toHaveAttribute("href", `${prefixOf[lang]}/kilder`)
		expect(section.lastElementChild).toContainElement(link)
	}
)

test.each(["nb", "en"] as const)(
	"/om (%s) bottom lines link VardeBot on /kilder and the privacy page, then give the date",
	async (lang) => {
		renderAt(pathOf[lang])
		await h2sIn(screen.getByRole("main"))
		const article = screen.getByRole("article")
		const bot = within(article).getByRole("link", { name: text(lang, "about.vardeBotLink") })
		expect(bot).toHaveAttribute("href", `${prefixOf[lang]}/kilder#vardebot`)
		const privacy = within(article).getByRole("link", { name: text(lang, "about.privacyLink") })
		expect(privacy).toHaveAttribute("href", `${prefixOf[lang]}/personvern`)
		const foot = article.querySelector(".about-foot") as HTMLElement
		const lines = [...foot.querySelectorAll("p")]
		expect(lines).toHaveLength(3)
		expect(lines[0]).toContainElement(bot)
		expect(lines[1]).toContainElement(privacy)
		const [year, month, day] = ABOUT_UPDATED.split("-")
		expect(lines[2]).toHaveTextContent(`${day}.${month}.${year}`)
	}
)

test("the report section shows the address as text and a mailto link with a subject", async () => {
	renderAt("/om")
	const heading = await screen.findByRole("heading", {
		level: 2,
		name: text("nb", "about.reportHeading"),
	})
	const section = heading.closest("section") as HTMLElement
	expect(within(section).getByText(REPORT_ADDRESS).tagName).toBe("STRONG")
	const link = within(section).getByRole("link", { name: text("nb", "about.reportLink") })
	expect(link).toHaveAttribute("href", `mailto:${REPORT_ADDRESS}?subject=Varde%3A%20feil`)
})

test("the new alias replaces the old one, and /om says when its text last changed", async () => {
	// Built from fragments so the retired address never appears in the repo as one string.
	expect(REPORT_ADDRESS).not.toBe(["varde.implic", "ate775@passmail.com"].join(""))
	expect(REPORT_ADDRESS).toMatch(/^[^\s@]+@[^\s@]+\.[a-z]+$/)
	expect(ABOUT_UPDATED).toMatch(/^\d{4}-\d{2}-\d{2}$/)
	renderAt("/om")
	const [year, month, day] = ABOUT_UPDATED.split("-")
	expect(
		await screen.findByText(`Teksten ble sist endret ${day}.${month}.${year}.`)
	).toBeInTheDocument()
})

// The /om text and its date move together. Edit any about.* string or REPORT_ADDRESS and this
// fails: set ABOUT_UPDATED in AboutPage.tsx to today, then copy the new hash and that date here.
const ABOUT_TEXT_PIN = {
	hash: "ca0c61393a8ca14ad22ca2fdb29cd6e990852e70a5ca8f06cc39476dd0509b0c",
	date: "2026-12-17",
}

test("the /om date was bumped with the last change to its text", () => {
	expect(
		pageTextHash("about."),
		"/om text changed: bump ABOUT_UPDATED and update ABOUT_TEXT_PIN (hash + date)"
	).toBe(ABOUT_TEXT_PIN.hash)
	expect(ABOUT_UPDATED, "ABOUT_UPDATED must match the date pinned with the hash").toBe(
		ABOUT_TEXT_PIN.date
	)
})
