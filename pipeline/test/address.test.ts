import { describe, expect, it } from "vitest"
import { guardedLookup, isIpLiteralHost, isPrivateAddress } from "../src/net/address.ts"
import { isCareOfAddress, quoteHasAddress, streetKey } from "../src/text/address.ts"

describe("isPrivateAddress", () => {
	it("refuses private, loopback, link-local and other non-public addresses", () => {
		for (const ip of [
			"10.0.0.1",
			"172.16.5.4",
			"192.168.1.1",
			"127.0.0.1",
			"169.254.169.254",
			"100.64.0.1",
			"0.0.0.0",
			"224.0.0.1",
			"255.255.255.255",
			"::1",
			"::",
			"fe80::1",
			"fd00::1",
			"::ffff:10.0.0.1",
			"::ffff:127.0.0.1",
			"64:ff9b::a00:1",
			"192.88.99.1",
			"::a00:1",
			"::ffff:0:a00:1",
			"64:ff9b:1::a00:1",
			"2001::a00:1",
			"2002:a00:1::1",
			"not-an-address",
		]) {
			expect(isPrivateAddress(ip), ip).toBe(true)
		}
	})

	it("lets public addresses through", () => {
		for (const ip of ["151.101.1.1", "2a02:c7f::1", "::ffff:151.101.1.1", "2001:4860:4860::8888"]) {
			expect(isPrivateAddress(ip), ip).toBe(false)
		}
	})
})

type Answer = { err: NodeJS.ErrnoException | null; address: unknown }

function lookup(addresses: { address: string; family: number }[], all = false): Promise<Answer> {
	return new Promise((resolve) => {
		guardedLookup(async () => addresses)("www.eksempel.no", { all }, (err, address) =>
			resolve({ err, address })
		)
	})
}

describe("guardedLookup", () => {
	it("refuses a host that resolves to a private address", async () => {
		const answer = await lookup([{ address: "10.0.0.7", family: 4 }])
		expect(answer.err?.code).toBe("EPRIVATE")
	})

	it("refuses a host when any one of its addresses is private", async () => {
		const answer = await lookup([
			{ address: "151.101.1.1", family: 4 },
			{ address: "127.0.0.1", family: 4 },
		])
		expect(answer.err?.code).toBe("EPRIVATE")
	})

	it("refuses a host with no address at all", async () => {
		expect((await lookup([])).err?.code).toBe("EPRIVATE")
	})

	it("passes a public address, one at a time or as a list", async () => {
		expect((await lookup([{ address: "151.101.1.1", family: 4 }])).address).toBe("151.101.1.1")
		expect((await lookup([{ address: "151.101.1.1", family: 4 }], true)).address).toEqual([
			{ address: "151.101.1.1", family: 4 },
		])
	})
})

describe("isIpLiteralHost", () => {
	it("flags an IPv4 or bracketed IPv6 literal, public or private", () => {
		for (const url of [
			"https://169.254.169.254/",
			"https://10.0.0.1/",
			"https://151.101.1.1/",
			"https://[::1]/",
			"https://[2a02:c7f::1]/",
			"https://2130706433/",
		]) {
			expect(isIpLiteralHost(new URL(url)), url).toBe(true)
		}
	})

	it("lets a host name through", () => {
		for (const url of ["https://www.eksempel.no/", "https://eksempel.no:8443/x"]) {
			expect(isIpLiteralHost(new URL(url)), url).toBe(false)
		}
	})
})

describe("streetKey and quoteHasAddress", () => {
	it("joins a house letter to its number", () => {
		expect(streetKey("Storgata 1 A")).toBe("storgata 1a")
		expect(streetKey("Storgata 12")).toBe("storgata 12")
		expect(streetKey("Storgata 1 og 2")).toBe("storgata 1 og 2")
		expect(streetKey("Storgata 1 i 2. etasje")).toBe("storgata 1 i 2. etasje")
	})

	it("finds the street when the sentence goes on with i or å", () => {
		const quote = "Kontoret ligger i Storgata 1 i 2. etasje, 2317 Hamar"
		expect(quoteHasAddress(quote, "Storgata 1, 2317 Hamar")).toBe(true)
	})

	it("finds Kartverket's form in the page's quote, street and postcode", () => {
		expect(
			quoteHasAddress(
				"Besøksadresse: Storgata 1 A, 2609 Lillehammer",
				"Storgata 1A, 2609 Lillehammer"
			)
		).toBe(true)
		expect(quoteHasAddress("Storgata 1 A\n2609 Lillehammer", "Storgata 1A, 2609 Lillehammer")).toBe(
			true
		)
		expect(quoteHasAddress("Storgata 12, 2609 Lillehammer", "Storgata 1, 2609 Lillehammer")).toBe(
			false
		)
		expect(quoteHasAddress("Storgata 1, 2610 Lillehammer", "Storgata 1, 2609 Lillehammer")).toBe(
			false
		)
	})
})

describe("isCareOfAddress", () => {
	it("knows an address in someone's care by c/o or v/ at the start of a word", () => {
		for (const address of [
			"c/o Kari Nordmann, Storgata 1, 2609 LILLEHAMMER",
			"C/O Eksempel AS, Storgata 1, 2609 LILLEHAMMER",
			"Storgata 1, c/o Kari Nordmann, 2609 LILLEHAMMER",
			"Storgata 1 v/ Kari Nordmann, 2609 LILLEHAMMER",
			"v/Kari Nordmann, Storgata 1, 2609 LILLEHAMMER",
		]) {
			expect(isCareOfAddress(address), address).toBe(true)
		}
	})

	it("knows the other care marks Brreg holds: co, att and a lower-case ved before a name", () => {
		for (const address of [
			"co/ Kari Nordmann, Storgata 1, 2609 LILLEHAMMER",
			"CO/Kari Nordmann, Storgata 1, 2609 LILLEHAMMER",
			"co / Kari Nordmann, Storgata 1, 2609 LILLEHAMMER",
			"Co Kari Nordmann, Storgata 1",
			"Storgata 1, co/ Kari Nordmann, 2609 LILLEHAMMER",
			"Att: Kari Nordmann, Storgata 1, 2609 LILLEHAMMER",
			"Att.Kari-Nordmann Hansen, Storgata 1, 2609 LILLEHAMMER",
			"att. Kari Nordmann, Storgata 1",
			"Storgata 1 ved Kari Nordmann, 2609 LILLEHAMMER",
		]) {
			expect(isCareOfAddress(address), address).toBe(true)
		}
	})

	it("leaves an address of the unit's own alone", () => {
		for (const address of [
			"Storgata 1, 2609 LILLEHAMMER",
			"Eksempel A/S, Storgata 1, 2609 LILLEHAMMER",
			"Storelv/Lilleelv 1, 2609 LILLEHAMMER",
			"Disc/ostebua 1, 2609 LILLEHAMMER",
			"Hansen & Co AS, Storgata 1, 2609 LILLEHAMMER",
			"Coop Storgata 1, 2609 LILLEHAMMER",
			"Attveit 2, 2609 LILLEHAMMER",
			"Ved Kanalen 2, 2609 LILLEHAMMER",
			"Huset ved sjøen 3, 2609 LILLEHAMMER",
		]) {
			expect(isCareOfAddress(address), address).toBe(false)
		}
	})
})
