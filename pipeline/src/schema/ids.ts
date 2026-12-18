import { z } from "zod"
import { foldNorwegian, normaliseUrl } from "../text/normalise.ts"

// One unit, one id. Brreg org number first; without one, the Kartverket adresseid plus a
// name slug, so two services at one address stay apart; without either, the page's own URL
// (ruled 01.12.2026), normalized to lowercase with its query kept. Pages whose URLs differ only
// in case, scheme, www or a trailing slash share an id and become one unit.
export const UnitId = z
	.string()
	.regex(/^(?:org:\d{9}|adr:[^:\s]+:[a-z0-9-]+|url:[^\s/]+\.[^\s/]+(?:\/\S*)?)$/)

export function slugify(name: string): string {
	return foldNorwegian(name)
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-+|-+$/g, "")
}

export function unitId(input: {
	orgNumber?: string
	addressId?: string
	pageUrl?: string
	name: string
}): string {
	let id: string
	if (input.orgNumber !== undefined) {
		if (!/^\d{9}$/.test(input.orgNumber)) throw new Error("an org number has nine digits")
		id = `org:${input.orgNumber}`
	} else if (input.addressId !== undefined) {
		id = `adr:${input.addressId}:${slugify(input.name)}`
	} else if (input.pageUrl !== undefined) {
		id = `url:${normaliseUrl(input.pageUrl)}`
	} else {
		throw new Error("a unit needs an org number, a Kartverket address id or a page URL")
	}
	// An empty address id, one with a space or a colon, a name with no letter or digit, or a page
	// URL that does not parse would build an id the schema refuses. Errors never quote the input:
	// logs are public.
	if (!UnitId.safeParse(id).success) throw new Error("the input cannot build a unit id")
	return id
}
