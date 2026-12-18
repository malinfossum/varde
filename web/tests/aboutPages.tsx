import { createHash } from "node:crypto"
import { render, within } from "@testing-library/react"
import { App } from "../src/App.tsx"
import en from "../src/i18n/en.json"
import nb from "../src/i18n/nb.json"
import { REPORT_ADDRESS } from "../src/services/contactActions.ts"
import { stubDataFiles } from "./stubData.ts"

export type Lang = "nb" | "en"

// A string as the page shows it in one language.
export function text(lang: Lang, key: string): string {
	const strings: Record<string, string> = lang === "nb" ? nb : en
	const value = strings[key]
	if (value === undefined) throw new Error(`no ${key} in ${lang}.json`)
	return value
}

export function renderAt(path: string) {
	stubDataFiles()
	window.history.replaceState(null, "", path)
	render(<App />)
}

// The page's h2s, once the lazy page has mounted. The loading fallback has an h1 of its own,
// so waiting for an h2 proves the real page is there.
export async function h2sIn(main: HTMLElement): Promise<HTMLElement[]> {
	return within(main).findAllByRole("heading", { level: 2 })
}

// One page's text in both languages: every key with the page's prefix except the shared
// date line, plus REPORT_ADDRESS (all three pages show it) and anything page-specific in
// `extra` (the credits on /kilder). Any change moves the page's date.
export function pageTextHash(prefix: string, extra: Record<string, unknown> = {}): string {
	const strings = { nb, en } as Record<Lang, Record<string, string>>
	const byLang = Object.fromEntries(
		(["nb", "en"] as const).map((lang) => [
			lang,
			Object.keys(strings[lang])
				.filter((key) => key.startsWith(prefix) && key !== "about.updated")
				.sort()
				.map((key) => [key, strings[lang][key]]),
		])
	)
	return createHash("sha256")
		.update(JSON.stringify({ ...byLang, ...extra, address: REPORT_ADDRESS }))
		.digest("hex")
}
