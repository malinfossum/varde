import { describe, expect, it } from "vitest"
import {
	isOptedOutHost,
	isOptedOutUrl,
	OPTED_OUT_HOSTS,
	optOutEntryProblem,
} from "../src/net/optOut.ts"

describe("the email opt-out list", () => {
	it("holds only bare ASCII hosts that name a site", () => {
		for (const entry of OPTED_OUT_HOSTS) expect(optOutEntryProblem(entry), entry).toBeUndefined()
	})

	it("refuses an entry with www., a scheme, a path, a trailing dot, non-ASCII or no site", () => {
		expect(optOutEntryProblem("eksempel.no")).toBeUndefined()
		expect(optOutEntryProblem("xn--b-5ga.kommune.no")).toBeUndefined()
		for (const bad of [
			"www.eksempel.no",
			"https://eksempel.no",
			"eksempel.no/side",
			"eksempel.no.",
			"Eksempel.no",
			"bø.kommune.no",
			" eksempel.no",
			"kommune.no",
			"no",
			".eksempel.no",
			"eksempel-.no",
			"eksempel..no",
			"github.io",
			"blogspot.com",
			"",
		]) {
			expect(optOutEntryProblem(bad), bad).toBeDefined()
		}
	})
})

describe("isOptedOutHost", () => {
	it("covers both www twins and every subdomain, however the host is written", () => {
		for (const entry of ["eksempel.no", "www.eksempel.no", " WWW.Eksempel.no. "]) {
			for (const host of [
				"eksempel.no",
				"www.eksempel.no",
				"WWW.EKSEMPEL.NO.",
				"post.eksempel.no",
			]) {
				expect(isOptedOutHost(host, [entry]), `${entry} covers ${host}`).toBe(true)
			}
			expect(isOptedOutHost("ikkeeksempel.no", [entry])).toBe(false)
			expect(isOptedOutHost("eksempel.no.example", [entry])).toBe(false)
		}
		expect(isOptedOutHost("eksempel.no", [""])).toBe(false)
		expect(isOptedOutHost("", ["eksempel.no"])).toBe(false)
	})

	it("matches æ, ø and å through punycode, either way round", () => {
		expect(isOptedOutHost("www.xn--b-5ga.kommune.no", ["bø.kommune.no"])).toBe(true)
		expect(isOptedOutHost("www.bø.kommune.no", ["xn--b-5ga.kommune.no"])).toBe(true)
		expect(isOptedOutHost("www.bo.kommune.no", ["xn--b-5ga.kommune.no"])).toBe(false)
	})

	it("reads a URL's host, and a URL that does not parse is never opted out", () => {
		expect(isOptedOutUrl("https://www.eksempel.no/side/", ["eksempel.no"])).toBe(true)
		expect(isOptedOutUrl("https://www.annen.no/eksempel.no", ["eksempel.no"])).toBe(false)
		expect(isOptedOutUrl("ikke en url", ["eksempel.no"])).toBe(false)
	})
})
