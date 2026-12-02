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
import { CREDITS } from "../src/services/credits.ts"
import { stubDataFiles } from "./stubData.ts"

afterEach(() => {
	window.history.replaceState(null, "", "/")
})

const sections = {
	nb: [
		"Hva Varde er",
		"Hva Varde ikke er",
		"Hvor opplysningene kommer fra",
		"Kilder og lisenser",
		"VardeBot",
		"Ansvar",
		"Meld feil",
		"Personvern",
		"Kildekode",
	],
	en: [
		"What Varde is",
		"What Varde is not",
		"Where the information comes from",
		"Sources and licenses",
		"VardeBot",
		"Liability",
		"Report an error",
		"Privacy",
		"Source code",
	],
}

test.each([
	["/om", "nb"],
	["/en/om", "en"],
] as const)("%s has every section in order", async (path, lang) => {
	stubDataFiles()
	window.history.replaceState(null, "", path)
	render(<App />)
	const main = screen.getByRole("main")
	// The Suspense fallback (LoadingState) has an h1 of its own, so wait for the About h2s instead.
	const headings = (await within(main).findAllByRole("heading", { level: 2 })).map(
		(h) => h.textContent
	)
	expect(headings).toEqual(sections[lang])
})

test.each(["/om", "/en/om"])(
	"%s explains VardeBot and gives the robots.txt lines",
	async (path) => {
		stubDataFiles()
		window.history.replaceState(null, "", path)
		render(<App />)
		const heading = await screen.findByRole("heading", { level: 2, name: "VardeBot" })
		expect(heading).toHaveAttribute("id", "vardebot")
		const section = heading.closest("section") as HTMLElement
		const pre = section.querySelector("pre") as HTMLPreElement
		expect(pre).toHaveAttribute("lang", "en")
		expect(pre.textContent).toBe("User-agent: VardeBot\nDisallow: /")
		expect(within(section).getByText(REPORT_ADDRESS).tagName).toBe("STRONG")
	}
)

test("the report section shows the address as text and a mailto link with a subject", async () => {
	stubDataFiles()
	window.history.replaceState(null, "", "/om")
	render(<App />)
	const heading = await screen.findByRole("heading", { level: 2, name: "Meld feil" })
	expect(heading).toHaveAttribute("id", "meld-feil")
	const section = heading.closest("section") as HTMLElement
	expect(within(section).getByText(REPORT_ADDRESS)).toBeInTheDocument()
	expect(within(section).getByRole("link", { name: "Skriv e-post" })).toHaveAttribute(
		"href",
		`mailto:${REPORT_ADDRESS}?subject=Varde%3A%20feil`
	)
})

test("the new alias replaces the old one, and the page says when the text last changed", async () => {
	// Built from fragments so the retired address never appears in the repo as one string.
	expect(REPORT_ADDRESS).not.toBe(["varde.implic", "ate775@passmail.com"].join(""))
	expect(REPORT_ADDRESS).toMatch(/^[^\s@]+@[^\s@]+\.[a-z]+$/)
	expect(ABOUT_UPDATED).toMatch(/^\d{4}-\d{2}-\d{2}$/)
	stubDataFiles()
	window.history.replaceState(null, "", "/om")
	render(<App />)
	const [year, month, day] = ABOUT_UPDATED.split("-")
	expect(
		await screen.findByText(`Teksten ble sist endret ${day}.${month}.${year}.`)
	).toBeInTheDocument()
})

const creditsHeading = { nb: "Kilder og lisenser", en: "Sources and licenses" }

test.each([
	["/om", "nb"],
	["/en/om", "en"],
] as const)(
	"%s renders every line of data/credits.json in file order, in Norwegian",
	async (path, lang) => {
		expect(CREDITS.length).toBeGreaterThan(0)
		stubDataFiles()
		window.history.replaceState(null, "", path)
		render(<App />)
		const heading = await screen.findByRole("heading", { level: 2, name: creditsHeading[lang] })
		expect(heading).toHaveAttribute("id", "kilder-og-lisenser")
		const section = heading.closest("section") as HTMLElement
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
	}
)

test.each([
	[
		"/om",
		"Kilder og lisenser",
		["Norsk lisens for offentlige data (NLOD) 2.0", "https://data.norge.no/nlod/no/2.0"],
		[
			"Creative Commons Navngivelse 4.0 (CC BY 4.0)",
			"https://creativecommons.org/licenses/by/4.0/deed.no",
		],
	],
	[
		"/en/om",
		"Sources and licenses",
		["Norwegian Licence for Open Government Data (NLOD) 2.0", "https://data.norge.no/nlod/en/2.0"],
		[
			"Creative Commons Attribution 4.0 (CC BY 4.0)",
			"https://creativecommons.org/licenses/by/4.0/deed.en",
		],
	],
] as const)("%s links the licenses in its own language", async (path, name, nlod, ccBy) => {
	stubDataFiles()
	window.history.replaceState(null, "", path)
	render(<App />)
	const section = (await screen.findByRole("heading", { level: 2, name })).closest(
		"section"
	) as HTMLElement
	for (const [text, href] of [nlod, ccBy]) {
		expect(within(section).getByRole("link", { name: text })).toHaveAttribute("href", href)
	}
})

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

type CreditText = { line: string; link: string; hosts: readonly string[] }

// The about.* strings in both languages, plus each credit's line and link in file order: all of
// it shows on the page, so any change moves the date, and so does REPORT_ADDRESS, the notice's
// contact. A credit's hosts never show, so they don't.
function aboutTextHash(credits: readonly CreditText[]): string {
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

test.each([
	[
		"/om",
		"Personvern",
		["Når du bruker Varde", "Telefonnumre til ledere"],
		["Ansvarlig", "Protestere", "Fjerning"],
		"https://www.datatilsynet.no/",
	],
	[
		"/en/om",
		"Privacy",
		["When you use Varde", "Managers' phone numbers"],
		["Controller", "Object", "Removal"],
		"https://www.datatilsynet.no/en/",
	],
] as const)(
	"%s gives the managers' notice under Personvern",
	async (path, name, subheadings, addressTerms, datatilsynet) => {
		stubDataFiles()
		window.history.replaceState(null, "", path)
		render(<App />)
		const heading = await screen.findByRole("heading", { level: 2, name })
		const section = heading.closest("section") as HTMLElement
		const h3s = within(section).getAllByRole("heading", { level: 3 })
		expect(h3s.map((h) => h.textContent)).toEqual(subheadings)
		expect(h3s[1]).toHaveAttribute("id", "personvern-ledere")
		const dl = section.querySelector("dl") as HTMLDListElement
		const pairs = [...dl.querySelectorAll(":scope > div")]
		expect(pairs).toHaveLength(10)
		for (const pair of pairs) {
			expect(pair.querySelectorAll("dt")).toHaveLength(1)
			expect(pair.querySelectorAll("dd")).toHaveLength(1)
		}
		for (const term of addressTerms) {
			const pair = pairs.find((p) => p.querySelector("dt")?.textContent === term) as HTMLElement
			expect(within(pair).getByText(REPORT_ADDRESS).tagName).toBe("STRONG")
		}
		expect(within(section).getByText("avdelingsleder")).toHaveAttribute("lang", "nb")
		expect(within(dl).getByRole("link", { name: "Datatilsynet" })).toHaveAttribute(
			"href",
			datatilsynet
		)
	}
)
