import { readFileSync } from "node:fs"
import { getDomain } from "tldts"
import { describe, expect, it } from "vitest"
import { DiscoveredPage } from "../src/discover/types.ts"
import { isNotOwnSite, NOT_OWN_SITE_DOMAINS } from "../src/sources/hosts.ts"

describe("DiscoveredPage", () => {
	it("takes a link page with the org numbers its link named", () => {
		const page = { url: "https://www.annet-navn.no/", from: "link", linkedUnits: ["999999992"] }
		expect(DiscoveredPage.safeParse(page).success).toBe(true)
	})

	it("still takes a page written before Recall Fix 2, with no linkedUnits", () => {
		expect(
			DiscoveredPage.safeParse({ url: "https://www.annet-navn.no/", from: "sitemap" }).success
		).toBe(true)
	})

	it("refuses an org number that is not 9 digits", () => {
		const page = { url: "https://www.annet-navn.no/", from: "link", linkedUnits: ["12345"] }
		expect(DiscoveredPage.safeParse(page).success).toBe(false)
	})
})

describe("NOT_OWN_SITE_DOMAINS", () => {
	// National rows (helsenorge.no, skatteetaten.no) are left out: Rule 3 scores only kommune
	// rows (src/score/pilot.ts:477-479), and no kommune link is ever their way in.
	it("holds no domain a kommune answer-key row has as its website", () => {
		const key = JSON.parse(readFileSync(new URL("./answer-key.json", import.meta.url), "utf8")) as {
			rows: { id: number; national: boolean; fields: { website: string | null } }[]
		}
		const hits = key.rows.filter((r) => {
			if (r.national || r.fields.website === null) return false
			const domain = getDomain(new URL(r.fields.website).hostname)
			return domain !== null && NOT_OWN_SITE_DOMAINS.includes(domain)
		})
		expect(hits.map((r) => r.id)).toEqual([])
	})

	it("holds registrable domains only, lowercase, each once", () => {
		for (const d of NOT_OWN_SITE_DOMAINS) expect(getDomain(d)).toBe(d)
		expect(new Set(NOT_OWN_SITE_DOMAINS).size).toBe(NOT_OWN_SITE_DOMAINS.length)
	})
})

describe("isNotOwnSite", () => {
	it("matches a listed domain with any subdomain, and an exact host on a shared platform alone", () => {
		expect(isNotOwnSite("www.helsenorge.no")).toBe(true)
		expect(isNotOwnSite("helsenorge.no")).toBe(true)
		const struck = ["eksempelkatalog.wixsite.com"]
		expect(isNotOwnSite("eksempelkatalog.wixsite.com", struck)).toBe(true)
		expect(isNotOwnSite("www.eksempelkatalog.wixsite.com", struck)).toBe(true)
		expect(isNotOwnSite("eksempelhjelp.wixsite.com", struck)).toBe(false)
	})
})
