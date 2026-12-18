import { render } from "@testing-library/react"
import type { ReactNode } from "react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { AboutPage } from "../src/components/AboutPage.tsx"
import { PrivacyPage } from "../src/components/PrivacyPage.tsx"
import { SourcesPage } from "../src/components/SourcesPage.tsx"
import en from "../src/i18n/en.json"
import { LanguageProvider, useTranslation } from "../src/i18n/LanguageProvider.tsx"
import nb from "../src/i18n/nb.json"

// Every key t() is called with while a page renders. Template-literal keys arrive resolved,
// which a scan of the source would miss.
const seen = vi.hoisted(() => new Set<string>())

vi.mock("../src/i18n/LanguageProvider.tsx", async (importOriginal) => {
	const real = await importOriginal<typeof import("../src/i18n/LanguageProvider.tsx")>()
	return {
		...real,
		useTranslation: () => {
			const t = real.useTranslation()
			return (key: string) => {
				seen.add(key)
				return t(key)
			}
		},
	}
})

beforeEach(() => {
	seen.clear()
})

afterEach(() => {
	window.history.replaceState(null, "", "/")
})

// The keys a page may read besides its own prefix: the side nav (footer.* links and its label)
// and the shared date line.
const SHARED = new Set(["aboutNav.label", "about.updated"])

function strayKeys(keys: Iterable<string>, prefix: string): string[] {
	return [...keys].filter(
		(key) => !key.startsWith(prefix) && !key.startsWith("footer.") && !SHARED.has(key)
	)
}

function renderIn(lang: "nb" | "en", page: ReactNode) {
	return render(<LanguageProvider lang={lang}>{page}</LanguageProvider>)
}

const pages = [
	["about.", () => <AboutPage arrival={0} />],
	["privacy.", () => <PrivacyPage arrival={0} />],
	["sources.", () => <SourcesPage arrival={0} />],
] as const

test.each(pages)("the %s page reads only its own keys", (prefix, page) => {
	for (const lang of ["nb", "en"] as const) {
		const { unmount } = renderIn(lang, page())
		unmount()
	}
	expect(seen.size).toBeGreaterThan(3)
	expect(strayKeys(seen, prefix)).toEqual([])
})

function Fixture() {
	const t = useTranslation()
	return (
		<p>
			{t("about.heading")} {t("sources.heading")}
		</p>
	)
}

test("a page that reads another page's key fails the guard", () => {
	renderIn("nb", <Fixture />)
	expect(strayKeys(seen, "about.")).toEqual(["sources.heading"])
})

// Review Focus 1: translate() falls back to the key itself, so a missed rename would print it.
const KEY_SHAPED = /\b(?:about|privacy|sources|footer|aboutNav)\.[a-zA-Z]/

test.each(pages)("the %s page shows no raw key in either language", (_prefix, page) => {
	for (const lang of ["nb", "en"] as const) {
		const { container, unmount } = renderIn(lang, page())
		expect(container.textContent ?? "").not.toMatch(KEY_SHAPED)
		unmount()
	}
})

// PageHead writes the title and description into <head>, which the body check above never reads.
// A typo inside the right prefix would ship as the tab title, so every key a page reads must exist.
test.each(pages)("every key the %s page reads exists in both languages", (_prefix, page) => {
	for (const lang of ["nb", "en"] as const) {
		const { unmount } = renderIn(lang, page())
		unmount()
	}
	for (const key of seen) {
		expect(Object.hasOwn(nb, key), `${key} missing in nb.json`).toBe(true)
		expect(Object.hasOwn(en, key), `${key} missing in en.json`).toBe(true)
	}
})
