import { expect, it } from "vitest"
import { isOptedOutHost } from "../src/net/optOut.ts"

it("an opt-out covers both www twins and every subdomain, however the entry is written", () => {
	for (const entry of ["eksempel.no", "www.eksempel.no", " WWW.Eksempel.no. "]) {
		for (const host of ["eksempel.no", "www.eksempel.no", "WWW.EKSEMPEL.NO.", "post.eksempel.no"]) {
			expect(isOptedOutHost(host, [entry]), `${entry} covers ${host}`).toBe(true)
		}
		expect(isOptedOutHost("ikkeeksempel.no", [entry])).toBe(false)
		expect(isOptedOutHost("eksempel.no.example", [entry])).toBe(false)
	}
	expect(isOptedOutHost("eksempel.no", [""])).toBe(false)
})
