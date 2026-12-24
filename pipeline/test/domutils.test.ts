import { load } from "cheerio/slim"
import { expect, test } from "vitest"

// domutils before 4.1 overflows the call stack on this page. shims/domutils gives cheerio the fixed
// one, so this fails if an install falls back to the old version.
test("a page with extreme nesting is read, not a crash", () => {
	const $ = load(`${"<div>".repeat(20_000)}<p>Åpent</p>`)
	expect($("div").first().text()).toBe("Åpent")
	expect($("div > p").length).toBe(1)
})
