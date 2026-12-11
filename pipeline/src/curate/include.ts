import type { DiscoveredUnit } from "../discover/types.ts"
import { namesMatch } from "../recall/match.ts"
import { isNavOfficeUrl } from "../registers/nav.ts"
import type { CategorySlug, ProviderType } from "../schema/common.ts"
import type { ExtractedPage } from "../schema/extraction.ts"
import { unitId } from "../schema/ids.ts"
import type { Inclusion } from "../schema/lock.ts"
import { normaliseText, normaliseUrl, siteHost } from "../text/normalise.ts"
import { categoriesFor, providerTypeFor } from "./categories.ts"

export type UnitGroup = {
	unitId: string
	unit?: DiscoveredUnit
	pages: ExtractedPage[]
	name: string
	matchName: string
	categories: CategorySlug[]
	isKrisesenter: boolean
	providerType?: ProviderType
	inclusion: Inclusion
}

export type MatchInput = {
	units: readonly DiscoveredUnit[]
	pages: readonly ExtractedPage[]
	// Nav office pages and other pages found nationally: they join a kommune only through a unit.
	national: ReadonlySet<string>
	addressId: (address: string) => string | undefined
	kommuneHost?: string
	nklmLegevakt: (pageName: string) => boolean
	// The unit ids I answered include: false in the curated file. Such a unit never folds into a
	// Nav office: its page would come back in through the office.
	excluded?: ReadonlySet<string>
	// Recall Fix 2: a link page's requested URL and the org numbers of the units the kommune's link
	// named. The link ties the page to each as a weak match (ruling 5), apart from a Nav office or a
	// unit with exactly an office's name (ruled 11.12.2026).
	linked?: ReadonlyMap<string, readonly string[]>
}

export type MatchResult = {
	groups: UnitGroup[]
	noUnitId: number
	unitsWithoutPage: number
	pagesWithProblem: number
	nationalUnmatched: number
	// Link pages left out because they land on a page a group already holds, a group I answered
	// include: false among them.
	linkPagesGrouped: number
	foldedParents: number
}

const candidateValue = (page: ExtractedPage, field: "name" | "address") => {
	const c = page.candidates.find((x) => x.field === field && x.origin !== "register")
	return typeof c?.value === "string" ? c.value : undefined
}
export const pageName = (page: ExtractedPage) => candidateValue(page, "name")
export const pageAddress = (page: ExtractedPage) => candidateValue(page, "address")

// A page with no register unit and no address becomes a unit by its URL only when it looks like
// a service: its own phone, email or opening hours (a register value does not count), or a known
// category. Every other kommune info page would be one more inclusion question (ruled 01.12.2026).
// The kommune switchboard (phone rank 3) is never the page's own phone, and an email counts only
// from a contact block: one read from body text is as often the kommune's postmottak (ruled
// 01.12.2026).
const hasOwnContact = (page: ExtractedPage) =>
	page.candidates.some((c) => {
		if (c.field === "phone") return c.origin !== "register" && c.rank !== 3
		if (c.field === "email") return c.origin === "unitContact"
		return c.field === "openingHours" && c.origin !== "register"
	})

// A Brreg main unit and its only sub-unit in the list are one service: Brreg lists an
// association and its branch with one name and one address, and both would match its page,
// which turns one service into two questions and, with two yes answers, two listings. The
// sub-unit stays (it carries the visiting address), with the main unit's legal form, and with
// the main unit's website and code when it has none of its own. A main unit with two or more
// sub-units here keeps them apart: those are separate services.
export function foldParents(units: readonly DiscoveredUnit[]): {
	units: DiscoveredUnit[]
	folded: number
	into: Map<string, string>
} {
	const byOrg = new Map(units.map((u) => [u.orgNumber, u]))
	const children = new Map<string, DiscoveredUnit[]>()
	for (const u of units) {
		if (u.parent !== undefined && byOrg.has(u.parent))
			children.set(u.parent, [...(children.get(u.parent) ?? []), u])
	}
	const onlyChild = (orgNumber: string) => children.get(orgNumber)?.length === 1
	const out: DiscoveredUnit[] = []
	const into = new Map<string, string>()
	let folded = 0
	for (const u of units) {
		if (onlyChild(u.orgNumber)) {
			folded++
			const child = children.get(u.orgNumber)?.[0]
			if (child !== undefined) into.set(u.orgNumber, child.orgNumber)
			continue
		}
		const parent = u.parent === undefined ? undefined : byOrg.get(u.parent)
		if (parent === undefined || !onlyChild(parent.orgNumber)) {
			out.push(u)
			continue
		}
		const merged: DiscoveredUnit = { ...u, orgForm: parent.orgForm }
		const website = u.website ?? parent.website
		if (website !== undefined) merged.website = website
		const code = u.naeringskode ?? parent.naeringskode
		if (code !== undefined) merged.naeringskode = code
		out.push(merged)
	}
	return { units: out, folded, into }
}

// A Brreg unit and a page belong together by the unit's website or the org number the page
// carries (Nav office data): a strong match. Name plus the same Kartverket address id only
// suggests it: a weak match. So does a kommune page's link that named the unit (Recall Fix 2),
// checked last, so "link" means nothing else ties the two.
function belongs(
	u: DiscoveredUnit,
	p: ExtractedPage,
	addressId: MatchInput["addressId"],
	linked: ReadonlySet<string> | undefined
): "strong" | "weak" | "link" | undefined {
	if (u.website !== undefined) {
		const site = normaliseUrl(u.website)
		if (site === normaliseUrl(p.url) || site === normaliseUrl(p.finalUrl)) return "strong"
	}
	if (p.orgNumber !== undefined && p.orgNumber === u.orgNumber) return "strong"
	const name = pageName(p)
	const address = pageAddress(p)
	if (name !== undefined && address !== undefined && u.address !== undefined) {
		const id = addressId(address)
		if (id !== undefined && id === addressId(u.address) && namesMatch(u.name, name)) return "weak"
	}
	return linked?.has(u.orgNumber) === true ? "link" : undefined
}

const LINK_ONLY = "found only through a kommune link"
// A link page standing alone: the reason still says a kommune link found it, and why it has no
// unit: none matched, or its only ties were to a Nav office or a unit with an office's name.
const NO_UNIT = "no register unit matches the page"
const LINK_NO_UNIT = `${LINK_ONLY}, and ${NO_UNIT}`
const LINK_LOST = `${LINK_ONLY}, and it matched only a Nav office, which a link page never ties to`

// One Nav office is two Brreg units with one name: the state part, which Nav's office list names
// and which holds the nav.no office page, and the kommune part under the kommune. The kommune's page
// about the office is the same office (ruled 25.11.2026), so a group with exactly the office's name
// (the Brreg name, or the page heading for a page with no Brreg unit) folds into the office's
// group, page and all. The office keeps its own name and inclusion. Only an exact name folds, and
// only into the one office with that name: "NAV X arbeid og ytelser" is another service. A group
// I answered include: false stays apart, so verify leaves it and its page out, and no group folds
// into an office I answered include: false, so my answer on that group still counts. A group that
// holds a page found through a kommune link stays apart too, whatever its other pages and its
// reason: that page is a third party's, and the office may be automatic, so folding it would skip
// my review.
function foldIntoNavOffices(
	groups: Map<string, UnitGroup>,
	excluded: ReadonlySet<string>,
	fromLink: (p: ExtractedPage) => boolean
): void {
	const isOffice = (g: UnitGroup) =>
		g.unit !== undefined && g.pages.some((p) => !fromLink(p) && isNavOfficeUrl(p.finalUrl))
	const nameOf = (g: UnitGroup) => normaliseText(g.unit?.name ?? g.name)
	const offices = [...groups.values()].filter(isOffice)
	for (const g of [...groups.values()]) {
		if (isOffice(g) || excluded.has(g.unitId) || g.pages.some(fromLink)) continue
		const same = offices.filter((o) => nameOf(o) === nameOf(g))
		const office = same.length === 1 ? same[0] : undefined
		if (office === undefined || excluded.has(office.unitId)) continue
		for (const p of g.pages)
			if (!office.pages.some((q) => q.finalUrl === p.finalUrl)) office.pages.push(p)
		groups.delete(g.unitId)
	}
}

// Why a unit goes to my review, in order; undefined when it is automatic.
function reasonFor(g: {
	onlyLink: boolean
	shared: boolean
	pages: number
	known: boolean
	named: boolean
	providerType: ProviderType | undefined
}): string | undefined {
	if (g.onlyLink) return LINK_ONLY
	if (g.shared) return "two or more register units share the page"
	if (g.pages > 1) return "the unit has two or more pages"
	if (!g.known) return "no known category"
	if (!g.named) return "the page heading does not name the unit"
	if (g.providerType === undefined) return "the provider type is unknown"
	return undefined
}

const byUnitId = (a: UnitGroup, b: UnitGroup) =>
	a.unitId < b.unitId ? -1 : a.unitId > b.unitId ? 1 : 0

// Which pages belong to which unit, and whether each unit gets in without my look. Exactly one
// unit for one page, that unit on no other page, a heading that names the unit, a known
// category and a known provider type is automatic. Anything else is one question for me.
// Reasons never hold a name or a value.
export function matchUnits(input: MatchInput): MatchResult {
	let pagesWithProblem = 0
	let nationalUnmatched = 0
	let noUnitId = 0
	let linkPagesGrouped = 0
	const { units, folded, into } = foldParents(input.units)
	// A national page is never tied by a kommune's link.
	const linkedTo = (p: ExtractedPage): ReadonlySet<string> | undefined => {
		const orgs = input.national.has(p.url) ? undefined : input.linked?.get(p.url)
		return orgs === undefined ? undefined : new Set(orgs.map((o) => into.get(o) ?? o))
	}
	// A page found through a kommune link: a third party's page, never a Nav office's.
	const fromLink = (p: ExtractedPage) =>
		!input.national.has(p.url) && input.linked?.has(p.url) === true
	const usable = input.pages.filter((p) => {
		if (p.problem === undefined) return true
		pagesWithProblem++
		return false
	})
	const unitsOf = new Map<ExtractedPage, DiscoveredUnit[]>()
	const pagesOf = new Map<DiscoveredUnit, ExtractedPage[]>()
	const weakOnly = new Set<ExtractedPage>()
	const linkOnly = new Set<string>()
	const pair = (u: DiscoveredUnit, p: ExtractedPage) => `${u.orgNumber} ${p.url}`
	for (const p of usable) {
		const linked = linkedTo(p)
		const strong: DiscoveredUnit[] = []
		const weak: DiscoveredUnit[] = []
		for (const u of units) {
			const how = belongs(u, p, input.addressId, linked)
			if (how === "strong") strong.push(u)
			else if (how === "weak" || how === "link") {
				weak.push(u)
				if (how === "link") linkOnly.add(pair(u, p))
			}
		}
		// A website or an org number names the unit; a strong match leaves the weak ones out.
		unitsOf.set(p, strong.length > 0 ? strong : weak)
		if (strong.length === 0) weakOnly.add(p)
	}
	// The kommune's page about a Nav office is the office (ruled 25.11.2026). A wider name that
	// holds every word of the heading and shares the address ("NAV ARBEID OG YTELSER TORGGATA 63
	// HAMAR" for "NAV Hamar") must not make it a second office: when the page matches by name and
	// address only, and its heading is exactly the name of an office, the page keeps only the units
	// with exactly that name: the office, or its kommune part, which foldIntoNavOffices joins to the
	// office or keeps apart when I answered no to it. With none of them, the page stands alone and
	// the fold joins it to the office; a national page cannot stand alone, so it keeps its units.
	// An office is a unit on a nav.no office page not found through a link, as in foldIntoNavOffices. An office I answered no
	// to takes no page this way, and its page stands alone as its own question (ruled 27.11.2026).
	// A page found through a kommune link is a third party's page, not the kommune's page about the
	// office. It loses a weak tie to an office, or to a unit with exactly an office's name (its
	// kommune part), so neither carries it into the office; the part folds as usual. With no unit
	// left it stands alone as its own question (ruled 11.12.2026).
	const excluded = input.excluded ?? new Set<string>()
	const isExcluded = (u: DiscoveredUnit) =>
		excluded.has(unitId({ orgNumber: u.orgNumber, name: u.name }))
	const offices = [
		...new Set(
			usable.flatMap((p) =>
				!fromLink(p) && isNavOfficeUrl(p.finalUrl) ? (unitsOf.get(p) ?? []) : []
			)
		),
	]
	const officeNames = new Set(offices.map((u) => normaliseText(u.name)))
	// Link pages that lost every unit here: each stands alone as my question.
	const lostAll = new Set<ExtractedPage>()
	for (const p of weakOnly) {
		if (fromLink(p)) {
			const units = unitsOf.get(p) ?? []
			const kept = units.filter((u) => !officeNames.has(normaliseText(u.name)))
			unitsOf.set(p, kept)
			if (kept.length === 0 && units.length > 0) lostAll.add(p)
			continue
		}
		const heading = pageName(p)
		if (heading === undefined) continue
		const exact = (u: DiscoveredUnit) => normaliseText(u.name) === normaliseText(heading)
		const office = offices.filter(exact)
		if (office.length === 0) continue
		const saidNo = new Set(office.filter(isExcluded))
		const named = (unitsOf.get(p) ?? []).filter((u) => exact(u) && !saidNo.has(u))
		if (named.length > 0 || !input.national.has(p.url)) unitsOf.set(p, named)
	}
	for (const p of usable)
		for (const u of unitsOf.get(p) ?? []) pagesOf.set(u, [...(pagesOf.get(u) ?? []), p])
	const groups = new Map<string, UnitGroup>()
	for (const [u, pages] of pagesOf) {
		const shared = pages.some((p) => (unitsOf.get(p)?.length ?? 0) > 1)
		const h1 = pages.length === 1 && !shared ? pageName(pages[0] as ExtractedPage) : undefined
		// A hub page a Brreg website points at ("Familie og oppvekst") must not lend its title, or
		// its number, to one unit without my look.
		const named = h1 !== undefined && namesMatch(u.name, h1)
		const urls = pages.map((p) => p.finalUrl)
		const legevakt = pages.some((p) => {
			const n = pageName(p)
			return n !== undefined && input.nklmLegevakt(n)
		})
		const names = [u.name, ...pages.flatMap((p) => pageName(p) ?? [])]
		const cat = categoriesFor({
			...(u.naeringskode === undefined ? {} : { naeringskode: u.naeringskode }),
			urls,
			names,
			nklmLegevakt: legevakt,
		})
		const providerType = providerTypeFor({
			orgForm: u.orgForm,
			urls,
			...(input.kommuneHost === undefined ? {} : { kommuneHost: input.kommuneHost }),
		})
		const reason = reasonFor({
			onlyLink: pages.every((p) => linkOnly.has(pair(u, p))),
			shared,
			pages: pages.length,
			known: cat.known,
			named,
			providerType,
		})
		// Suggestions reach the question whatever the reason, so a helsestasjon is offered
		// familie-og-barn.
		const inclusion: Inclusion = {
			status: reason === undefined ? "auto" : "review",
			reason: reason ?? "one register unit, one page, a known category",
			suggestedCategories: cat.categories,
			...(providerType === undefined ? {} : { providerType }),
		}
		const id = unitId({ orgNumber: u.orgNumber, name: u.name })
		groups.set(id, {
			unitId: id,
			unit: u,
			pages,
			name: named && h1 !== undefined ? h1 : u.name,
			matchName: u.name,
			categories: cat.categories,
			isKrisesenter: cat.isKrisesenter,
			...(providerType === undefined ? {} : { providerType }),
			inclusion,
		})
	}
	// A group with no unit asks why from all its pages, so the order the links came in never matters:
	// a lost office tie says the most, then a group found only through links.
	const noUnitReason = (pages: readonly ExtractedPage[]) => {
		if (pages.some((q) => lostAll.has(q))) return LINK_LOST
		if (pages.every(fromLink)) return LINK_NO_UNIT
		return NO_UNIT
	}
	// Link pages come last, so the groups the other pages make are known by then.
	let grouped: Set<string> | undefined
	for (const p of [...usable.filter((p) => !fromLink(p)), ...usable.filter(fromLink)]) {
		if ((unitsOf.get(p)?.length ?? 0) > 0) continue
		// A link page with no unit that lands on a page in a group is that page, already here: it
		// adds nothing, and kept it would share that page with its group and send the group's values
		// to review. One that ties a unit keeps it: the link may be the only way it was found.
		if (fromLink(p)) {
			grouped ??= new Set(
				[...groups.values()].flatMap((g) => g.pages.map((q) => normaliseUrl(q.finalUrl)))
			)
			if (grouped.has(normaliseUrl(p.finalUrl))) {
				linkPagesGrouped++
				continue
			}
		}
		if (input.national.has(p.url)) {
			nationalUnmatched++
			continue
		}
		// No heading, or no org number, no resolvable address and nothing that marks the page as a
		// service: no unit id, so nothing is stored. PR 4 measures it. A link page's id comes from its
		// URL, never its address: an address id would merge it into the kommune's page group, which
		// then could not fold. A link page that lost every unit always stands alone; with no heading it
		// takes its host as its name, as a unit's name could make it look like a Nav office.
		const name = pageName(p) ?? (lostAll.has(p) ? siteHost(p.finalUrl) : undefined)
		if (name === undefined) {
			noUnitId++
			continue
		}
		const address = pageAddress(p)
		const addressId = address === undefined ? undefined : input.addressId(address)
		const cat = categoriesFor({
			urls: [p.finalUrl],
			names: [name],
			nklmLegevakt: input.nklmLegevakt(name),
		})
		let id: string | undefined
		try {
			if (fromLink(p)) {
				if (lostAll.has(p) || addressId !== undefined || hasOwnContact(p) || cat.known)
					id = unitId({ pageUrl: p.finalUrl, name })
			} else if (addressId !== undefined) id = unitId({ addressId, name })
			else if (hasOwnContact(p) || cat.known) id = unitId({ pageUrl: p.finalUrl, name })
		} catch {}
		if (id === undefined) {
			noUnitId++
			continue
		}
		const existing = groups.get(id)
		if (existing !== undefined) {
			existing.pages.push(p)
			existing.inclusion.reason = noUnitReason(existing.pages)
			continue
		}
		const providerType = providerTypeFor({
			urls: [p.finalUrl],
			...(input.kommuneHost === undefined ? {} : { kommuneHost: input.kommuneHost }),
		})
		groups.set(id, {
			unitId: id,
			pages: [p],
			name,
			matchName: name,
			categories: cat.categories,
			isKrisesenter: cat.isKrisesenter,
			...(providerType === undefined ? {} : { providerType }),
			inclusion: {
				status: "review",
				reason: noUnitReason([p]),
				suggestedCategories: cat.categories,
				...(providerType === undefined ? {} : { providerType }),
			},
		})
	}
	foldIntoNavOffices(groups, excluded, fromLink)
	const unitsWithoutPage = units.filter((u) => !pagesOf.has(u)).length
	return {
		groups: [...groups.values()].sort(byUnitId),
		noUnitId,
		unitsWithoutPage,
		pagesWithProblem,
		nationalUnmatched,
		linkPagesGrouped,
		foldedParents: folded,
	}
}
