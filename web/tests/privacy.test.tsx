import { screen, within } from "@testing-library/react"
import { afterEach, expect, test } from "vitest"
import { PRIVACY_UPDATED } from "../src/components/PrivacyPage.tsx"
import { REPORT_ADDRESS } from "../src/services/contactActions.ts"
import { h2sIn, pageTextHash, renderAt, text } from "./aboutPages.tsx"

afterEach(() => {
	window.history.replaceState(null, "", "/")
})

const pathOf = { nb: "/personvern", en: "/en/personvern" } as const

test.each(["nb", "en"] as const)(
	"/personvern (%s) has its sections in order, with their ids",
	async (lang) => {
		renderAt(pathOf[lang])
		const h2s = await h2sIn(screen.getByRole("main"))
		expect(h2s.map((h) => h.textContent)).toEqual(
			["privacy.useHeading", "privacy.historyHeading", "privacy.managersHeading"].map((key) =>
				text(lang, key)
			)
		)
		expect(h2s.map((h) => h.id)).toEqual([
			"personvern-bruk",
			"slett-historikk",
			"personvern-ledere",
		])
		expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
			text(lang, "privacy.heading")
		)
	}
)

// Datatilsynet's front page in the page's own language.
const datatilsynetHref = {
	nb: "https://www.datatilsynet.no/",
	en: "https://www.datatilsynet.no/en/",
}

test.each(["nb", "en"] as const)(
	"/personvern (%s) gives the managers' notice with its ten pairs",
	async (lang) => {
		renderAt(pathOf[lang])
		const heading = await screen.findByRole("heading", {
			level: 2,
			name: text(lang, "privacy.managersHeading"),
		})
		const section = heading.closest("section") as HTMLElement
		const dl = section.querySelector("dl") as HTMLDListElement
		const pairs = [...dl.querySelectorAll(":scope > div")]
		expect(pairs).toHaveLength(10)
		for (const pair of pairs) {
			expect(pair.querySelectorAll("dt")).toHaveLength(1)
			expect(pair.querySelectorAll("dd")).toHaveLength(1)
		}
		// The three pairs whose text holds {address}.
		for (const pairName of ["Controller", "Object", "Removal"]) {
			const term = text(lang, `privacy.notice${pairName}Term`)
			const pair = pairs.find((p) => p.querySelector("dt")?.textContent === term) as HTMLElement
			expect(within(pair).getByText(REPORT_ADDRESS).tagName).toBe("STRONG")
		}
		const role = within(section).getByText(text(lang, "privacy.managersRoleExample"))
		expect(role).toHaveAttribute("lang", "nb")
		const datatilsynet = within(dl).getByRole("link", {
			name: text(lang, "privacy.datatilsynetName"),
		})
		expect(datatilsynet).toHaveAttribute("href", datatilsynetHref[lang])
	}
)

test("/personvern says when its text last changed", async () => {
	expect(PRIVACY_UPDATED).toMatch(/^\d{4}-\d{2}-\d{2}$/)
	renderAt("/personvern")
	const [year, month, day] = PRIVACY_UPDATED.split("-")
	expect(
		await screen.findByText(`Teksten ble sist endret ${day}.${month}.${year}.`)
	).toBeInTheDocument()
})

// Edit any privacy.* string or REPORT_ADDRESS and this fails: set PRIVACY_UPDATED in
// PrivacyPage.tsx to today, then copy the new hash and that date here.
const PRIVACY_TEXT_PIN = {
	hash: "948cb1419421520ff2035d8c1de143ddc9bf0518b6fccd562d2400d05634c313",
	date: "2026-12-18",
}

test("the /personvern date was bumped with the last change to its text", () => {
	expect(
		pageTextHash("privacy."),
		"/personvern text changed: bump PRIVACY_UPDATED and update PRIVACY_TEXT_PIN (hash + date)"
	).toBe(PRIVACY_TEXT_PIN.hash)
	expect(PRIVACY_UPDATED, "PRIVACY_UPDATED must match the date pinned with the hash").toBe(
		PRIVACY_TEXT_PIN.date
	)
})
