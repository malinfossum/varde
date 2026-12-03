import { createHash } from "node:crypto"
import { render, screen, within } from "@testing-library/react"
import { afterEach, expect, test } from "vitest"
import { App } from "../src/App.tsx"
import { ABOUT_UPDATED } from "../src/components/AboutPage.tsx"
import { CreditsSection } from "../src/components/CreditsSection.tsx"
import en from "../src/i18n/en.json"
import { LanguageProvider } from "../src/i18n/LanguageProvider.tsx"
import nb from "../src/i18n/nb.json"
import { REPORT_ADDRESS } from "../src/services/contactActions.ts"
import { CREDITS, type Credit } from "../src/services/credits.ts"
import { stubDataFiles } from "./stubData.ts"

afterEach(() => {
	window.history.replaceState(null, "", "/")
})

type Lang = "nb" | "en"

const pathOf = { nb: "/om", en: "/en/om" } as const

// A string as the page shows it in one language.
function text(lang: Lang, key: string): string {
	const strings: Record<string, string> = lang === "nb" ? nb : en
	const value = strings[key]
	if (value === undefined) throw new Error(`no ${key} in ${lang}.json`)
	return value
}

function renderAbout(lang: Lang) {
	stubDataFiles()
	window.history.replaceState(null, "", pathOf[lang])
	render(<App />)
}

// Renders Om Varde in one language and returns the section under the h2 the key names.
async function sectionOf(lang: Lang, headingKey: string): Promise<HTMLElement> {
	renderAbout(lang)
	const heading = await screen.findByRole("heading", { level: 2, name: text(lang, headingKey) })
	return heading.closest("section") as HTMLElement
}

function headingOf(section: HTMLElement): HTMLElement {
	return within(section).getByRole("heading", { level: 2 })
}

const sectionHeadings = [
	"about.whatHeading",
	"about.notHeading",
	"about.sourcesHeading",
	"about.creditsHeading",
	"about.botHeading",
	"about.liabilityHeading",
	"about.reportHeading",
	"about.privacyHeading",
	"about.sourceHeading",
]

test.each(["nb", "en"] as const)("Om Varde (%s) has every section in order", async (lang) => {
	renderAbout(lang)
	const main = screen.getByRole("main")
	// The Suspense fallback (LoadingState) has an h1 of its own, so wait for the About h2s instead.
	const headings = (await within(main).findAllByRole("heading", { level: 2 })).map(
		(h) => h.textContent
	)
	expect(headings).toEqual(sectionHeadings.map((key) => text(lang, key)))
})

test.each(["nb", "en"] as const)(
	"Om Varde (%s) explains VardeBot and gives the robots.txt lines",
	async (lang) => {
		const section = await sectionOf(lang, "about.botHeading")
		expect(headingOf(section)).toHaveAttribute("id", "vardebot")
		const pre = section.querySelector("pre") as HTMLPreElement
		expect(pre).toHaveAttribute("lang", "en")
		expect(pre.textContent).toBe("User-agent: VardeBot\nDisallow: /")
		expect(within(section).getByText(REPORT_ADDRESS).tagName).toBe("STRONG")
	}
)

test("the report section shows the address as text and a mailto link with a subject", async () => {
	const section = await sectionOf("nb", "about.reportHeading")
	expect(headingOf(section)).toHaveAttribute("id", "meld-feil")
	expect(within(section).getByText(REPORT_ADDRESS).tagName).toBe("STRONG")
	const link = within(section).getByRole("link", { name: text("nb", "about.reportLink") })
	expect(link).toHaveAttribute("href", `mailto:${REPORT_ADDRESS}?subject=Varde%3A%20feil`)
})

test("the new alias replaces the old one, and the page says when the text last changed", async () => {
	// Built from fragments so the retired address never appears in the repo as one string.
	expect(REPORT_ADDRESS).not.toBe(["varde.implic", "ate775@passmail.com"].join(""))
	expect(REPORT_ADDRESS).toMatch(/^[^\s@]+@[^\s@]+\.[a-z]+$/)
	expect(ABOUT_UPDATED).toMatch(/^\d{4}-\d{2}-\d{2}$/)
	renderAbout("nb")
	const [year, month, day] = ABOUT_UPDATED.split("-")
	expect(
		await screen.findByText(`Teksten ble sist endret ${day}.${month}.${year}.`)
	).toBeInTheDocument()
})

// Each license links to its deed in the page's own language.
const licenseHrefs = {
	nb: {
		nlod: "https://data.norge.no/nlod/no/2.0",
		ccBy: "https://creativecommons.org/licenses/by/4.0/deed.no",
	},
	en: {
		nlod: "https://data.norge.no/nlod/en/2.0",
		ccBy: "https://creativecommons.org/licenses/by/4.0/deed.en",
	},
}

test.each(["nb", "en"] as const)(
	"Om Varde (%s) renders every line of data/credits.json in file order, in Norwegian, then links the licenses",
	async (lang) => {
		expect(CREDITS.length).toBeGreaterThan(0)
		const section = await sectionOf(lang, "about.creditsHeading")
		expect(headingOf(section)).toHaveAttribute("id", "kilder-og-lisenser")
		const list = within(section).getByRole("list")
		expect(list).toHaveAttribute("lang", "nb")
		expect(list).toHaveAttribute("role", "list")
		const items = within(list).getAllByRole("listitem")
		expect(items).toHaveLength(CREDITS.length)
		CREDITS.forEach((credit, i) => {
			const item = items[i] as HTMLElement
			expect(within(item).getByText(credit.line).tagName).toBe("P")
			expect(within(item).getByRole("link")).toHaveAttribute("href", credit.link)
		})
		for (const license of ["nlod", "ccBy"] as const) {
			const name = text(lang, `about.${license}Name`)
			expect(within(section).getByRole("link", { name })).toHaveAttribute(
				"href",
				licenseHrefs[lang][license]
			)
		}
	}
)

test("with no credit lines the whole section is left out", () => {
	render(
		<LanguageProvider lang="nb">
			<CreditsSection credits={[]} />
		</LanguageProvider>
	)
	expect(document.getElementById("kilder-og-lisenser")).toBeNull()
	expect(screen.queryByRole("heading")).toBeNull()
})

// The About text and its "last changed" date move together. Edit any about.* string, a credit's
// line or link, or REPORT_ADDRESS and this fails: set ABOUT_UPDATED in AboutPage.tsx to today,
// then copy the new hash and that date into ABOUT_TEXT_PIN below.
const ABOUT_TEXT_PIN = {
	hash: "3f3c245f7e5b3465f3939ed645b6e55139df81cfd4705ac1493f97f101f4f540",
	date: "2026-12-01",
}

// The about.* strings in both languages, plus each credit's line and link in file order: all of
// it shows on the page, so any change moves the date, and so does REPORT_ADDRESS, the notice's
// contact. A credit's hosts never show, so they don't.
function aboutTextHash(credits: readonly Credit[]): string {
	const text = Object.fromEntries(
		Object.entries({ nb, en }).map(([lang, strings]) => [
			lang,
			Object.keys(strings)
				.filter((key) => key.startsWith("about.") && key !== "about.updated")
				.sort()
				.map((key) => [key, strings[key as keyof typeof strings]]),
		])
	)
	const lines = credits.map(({ line, link }) => [line, link])
	return createHash("sha256")
		.update(JSON.stringify({ ...text, credits: lines, address: REPORT_ADDRESS }))
		.digest("hex")
}

test("the About date was bumped with the last change to the About text", () => {
	expect(
		aboutTextHash(CREDITS),
		"About text changed: bump ABOUT_UPDATED and update ABOUT_TEXT_PIN (hash + date)"
	).toBe(ABOUT_TEXT_PIN.hash)
	expect(ABOUT_UPDATED, "ABOUT_UPDATED must match the date pinned with the hash").toBe(
		ABOUT_TEXT_PIN.date
	)
})

test("a credit's hosts don't move the date, its line does", () => {
	const hash = aboutTextHash(CREDITS)
	const otherHosts = CREDITS.map((c) => ({ ...c, hosts: ["example.no"] }))
	expect(aboutTextHash(otherHosts)).toBe(hash)
	const otherLine = CREDITS.map((c, i) => (i === 0 ? { ...c, line: `${c.line} ` } : c))
	expect(aboutTextHash(otherLine)).not.toBe(hash)
})

// Datatilsynet's front page in the page's own language.
const datatilsynetHref = {
	nb: "https://www.datatilsynet.no/",
	en: "https://www.datatilsynet.no/en/",
}

test.each(["nb", "en"] as const)(
	"Om Varde (%s) gives the managers' notice under Personvern",
	async (lang) => {
		const section = await sectionOf(lang, "about.privacyHeading")
		const h3s = within(section).getAllByRole("heading", { level: 3 })
		expect(h3s.map((h) => h.textContent)).toEqual([
			text(lang, "about.privacyUseHeading"),
			text(lang, "about.managersHeading"),
		])
		expect(h3s[1]).toHaveAttribute("id", "personvern-ledere")
		const dl = section.querySelector("dl") as HTMLDListElement
		const pairs = [...dl.querySelectorAll(":scope > div")]
		expect(pairs).toHaveLength(10)
		for (const pair of pairs) {
			expect(pair.querySelectorAll("dt")).toHaveLength(1)
			expect(pair.querySelectorAll("dd")).toHaveLength(1)
		}
		// The three pairs whose text holds {address}.
		for (const pairName of ["Controller", "Object", "Removal"]) {
			const term = text(lang, `about.notice${pairName}Term`)
			const pair = pairs.find((p) => p.querySelector("dt")?.textContent === term) as HTMLElement
			expect(within(pair).getByText(REPORT_ADDRESS).tagName).toBe("STRONG")
		}
		const role = within(section).getByText(text(lang, "about.managersRoleExample"))
		expect(role).toHaveAttribute("lang", "nb")
		const datatilsynet = within(dl).getByRole("link", {
			name: text(lang, "about.datatilsynetName"),
		})
		expect(datatilsynet).toHaveAttribute("href", datatilsynetHref[lang])
	}
)
