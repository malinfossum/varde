import { render, screen, within } from "@testing-library/react"
import { afterEach, expect, test } from "vitest"
import { CreditsSection } from "../src/components/CreditsSection.tsx"
import { SOURCES_UPDATED } from "../src/components/SourcesPage.tsx"
import { LanguageProvider } from "../src/i18n/LanguageProvider.tsx"
import { REPORT_ADDRESS } from "../src/services/contactActions.ts"
import { CREDITS, type Credit } from "../src/services/credits.ts"
import { h2sIn, pageTextHash, renderAt, text } from "./aboutPages.tsx"

afterEach(() => {
	window.history.replaceState(null, "", "/")
})

const pathOf = { nb: "/kilder", en: "/en/kilder" } as const

test.each(["nb", "en"] as const)(
	"/kilder (%s) has its sections in order, with their ids",
	async (lang) => {
		renderAt(pathOf[lang])
		const h2s = await h2sIn(screen.getByRole("main"))
		expect(h2s.map((h) => h.textContent)).toEqual(
			["sources.botHeading", "sources.codeHeading"].map((key) => text(lang, key))
		)
		expect(h2s.map((h) => h.id)).toEqual(["vardebot", "kildekode"])
		expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
			text(lang, "sources.heading")
		)
	}
)

test.each(["nb", "en"] as const)(
	"/kilder (%s) explains VardeBot and gives the robots.txt lines",
	async (lang) => {
		renderAt(pathOf[lang])
		const heading = await screen.findByRole("heading", {
			level: 2,
			name: text(lang, "sources.botHeading"),
		})
		const section = heading.closest("section") as HTMLElement
		const pre = section.querySelector("pre") as HTMLPreElement
		expect(pre).toHaveAttribute("lang", "en")
		expect(pre.textContent).toBe("User-agent: VardeBot\nDisallow: /")
		expect(within(section).getByText(REPORT_ADDRESS).tagName).toBe("STRONG")
	}
)

test("the English VardeBot text says the link points here, not at Om Varde", () => {
	expect(text("en", "sources.botWhat")).toMatch(/VardeBot\/1\.0, with a link here\.$/)
	expect(text("nb", "sources.botWhat")).toMatch(/VardeBot\/1\.0, med lenke hit\.$/)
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
	"/kilder (%s) renders every line of data/credits.json in file order, in Norwegian, then links the licenses, all before the first h2",
	async (lang) => {
		expect(CREDITS.length).toBeGreaterThan(0)
		renderAt(pathOf[lang])
		const [firstH2] = await h2sIn(screen.getByRole("main"))
		const article = screen.getByRole("article")
		const list = within(article).getByRole("list")
		expect(list).toHaveAttribute("lang", "nb")
		expect(list).toHaveAttribute("role", "list")
		// The credits sit under the h1, before VardeBot.
		expect(
			list.compareDocumentPosition(firstH2 as Node) & Node.DOCUMENT_POSITION_FOLLOWING
		).toBeTruthy()
		const items = within(list).getAllByRole("listitem")
		expect(items).toHaveLength(CREDITS.length)
		CREDITS.forEach((credit, i) => {
			const item = items[i] as HTMLElement
			expect(within(item).getByText(credit.line).tagName).toBe("P")
			expect(within(item).getByRole("link")).toHaveAttribute("href", credit.link)
		})
		for (const license of ["nlod", "ccBy"] as const) {
			const name = text(lang, `sources.${license}Name`)
			expect(within(article).getByRole("link", { name })).toHaveAttribute(
				"href",
				licenseHrefs[lang][license]
			)
		}
	}
)

test("with no credit lines the whole credits block is left out", () => {
	const { container } = render(
		<LanguageProvider lang="nb">
			<CreditsSection credits={[]} />
		</LanguageProvider>
	)
	expect(container).toBeEmptyDOMElement()
})

test("/kilder says when its text last changed", async () => {
	expect(SOURCES_UPDATED).toMatch(/^\d{4}-\d{2}-\d{2}$/)
	renderAt("/kilder")
	const [year, month, day] = SOURCES_UPDATED.split("-")
	expect(
		await screen.findByText(`Teksten ble sist endret ${day}.${month}.${year}.`)
	).toBeInTheDocument()
})

// A credit's hosts never show, so they don't move the date; its line and link do.
function sourcesTextHash(credits: readonly Credit[]): string {
	return pageTextHash("sources.", { credits: credits.map(({ line, link }) => [line, link]) })
}

// Edit any sources.* string, a credit's line or link in data/credits.json, or REPORT_ADDRESS and
// this fails: set SOURCES_UPDATED in SourcesPage.tsx to today, then copy the new hash and that
// date here.
const SOURCES_TEXT_PIN = {
	hash: "44f4555f4aa4794334da62ebe01c02d09bde1c56b020c237bde01d38d99d7116",
	date: "2026-12-16",
}

test("the /kilder date was bumped with the last change to its text", () => {
	expect(
		sourcesTextHash(CREDITS),
		"/kilder text changed: bump SOURCES_UPDATED and update SOURCES_TEXT_PIN (hash + date)"
	).toBe(SOURCES_TEXT_PIN.hash)
	expect(SOURCES_UPDATED, "SOURCES_UPDATED must match the date pinned with the hash").toBe(
		SOURCES_TEXT_PIN.date
	)
})

test("a credit's hosts don't move the /kilder date, its line does", () => {
	const hash = sourcesTextHash(CREDITS)
	const otherHosts = CREDITS.map((c) => ({ ...c, hosts: ["example.no"] }))
	expect(sourcesTextHash(otherHosts)).toBe(hash)
	const otherLine = CREDITS.map((c, i) => (i === 0 ? { ...c, line: `${c.line} ` } : c))
	expect(sourcesTextHash(otherLine)).not.toBe(hash)
})
