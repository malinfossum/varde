import { expect, test } from "vitest"
import { contactTiles, safeEmail } from "../src/services/contactTiles.ts"
import { childrenOf } from "../src/services/family.ts"
import type { ResourceDto } from "../src/types/api.ts"
import { helplineRows, makeResource } from "./stubData.ts"

const row = (id: number) => helplineRows.find((r) => r.id === id) as ResourceDto

test("Mental Helse: its own phone, then the child chat, then the child phone", () => {
	expect(contactTiles(row(1), childrenOf(1, helplineRows))).toEqual([
		{
			kind: "phone",
			key: "phone-1",
			name: null,
			phone: "116 123",
			menuOption: null,
			alwaysOpen: true,
			href: "tel:116123",
		},
		{
			kind: "chat",
			key: "chat-122",
			name: "Sidetmedord (Mental Helse)",
			href: "https://mentalhelse.no/hjelpechat/",
		},
		{
			kind: "phone",
			key: "phone-9",
			name: "Arbeidslivstelefonen (Mental Helse)",
			phone: "116 123",
			menuOption: 3,
			alwaysOpen: false,
			href: "tel:116123",
		},
	])
})

test("Kirkens SOS: phone then its own chat", () => {
	expect(
		contactTiles(row(2), []).map((t) => [t.kind, t.kind === "email" ? null : t.name, t.href])
	).toEqual([
		["phone", null, "tel:22400040"],
		["chat", null, "https://www.soschat.no"],
	])
})

test("a child phone that is already a button folds into it, so one number never shows twice", () => {
	// Lillehammer's psykisk helse og rus: several avdelinger share the intake line, and
	// Gamlevegen shares Oppfølgingsteamet's number.
	const parent = makeResource({ id: 347, name: "Psykisk helse og rus", phone: "917 13 338" })
	const children = [
		makeResource({ id: 15, name: "Rask psykisk helsehjelp", parentId: 347, phone: "917 13 338" }),
		makeResource({ id: 18, name: "Oppfølgingsteamet", parentId: 347, phone: "902 43 733" }),
		makeResource({ id: 316, name: "Gamlevegen 101", parentId: 347, phone: "90 24 37 33" }),
		makeResource({
			id: 348,
			name: "Psykisk helse- og rusteam",
			parentId: 347,
			phone: "917 13 338",
		}),
		makeResource({ id: 349, name: "Psykososialt kriseteam", parentId: 347, phone: "418 60 170" }),
	]
	expect(contactTiles(parent, children).map((t) => t.key)).toEqual([
		"phone-347",
		"phone-18",
		"phone-349",
	])
})

test("a folded child still adds its always-open note and its chat", () => {
	const parent = makeResource({ id: 1, name: "P", phone: "917 13 338" })
	const child = makeResource({
		id: 2,
		name: "Kriseteam",
		parentId: 1,
		phone: "917 13 338",
		isAlwaysOpen: true,
		chatUrl: "https://example.no/chat",
	})
	expect(contactTiles(parent, [child])).toEqual([
		{
			kind: "phone",
			key: "phone-1",
			name: null,
			phone: "917 13 338",
			menuOption: null,
			alwaysOpen: true,
			href: "tel:91713338",
		},
		{ kind: "chat", key: "chat-2", name: "Kriseteam", href: "https://example.no/chat" },
	])
})

test("a folded child's chat that is already a tile doesn't get a second one", () => {
	const parent = makeResource({
		id: 1,
		name: "P",
		phone: "917 13 338",
		chatUrl: "https://example.no/chat",
	})
	const child = makeResource({
		id: 2,
		name: "C",
		parentId: 1,
		phone: "917 13 338",
		chatUrl: "https://example.no/chat",
	})
	expect(contactTiles(parent, [child]).map((t) => t.key)).toEqual(["phone-1", "chat-1"])
})

test("the same number with a different menu option is its own button", () => {
	const parent = makeResource({ id: 1, name: "P", phone: "116 123" })
	const children = [
		makeResource({ id: 9, name: "Option 3", parentId: 1, phone: "116 123", phoneMenuOption: 3 }),
		makeResource({
			id: 10,
			name: "Option 3 again",
			parentId: 1,
			phone: "116123",
			phoneMenuOption: 3,
		}),
	]
	expect(contactTiles(parent, children).map((t) => t.key)).toEqual(["phone-1", "phone-9"])
})

test("a child with neither phone nor safe chat gets no tile, and an unsafe chat never becomes one", () => {
	const parent = makeResource({ id: 1, name: "P", chatUrl: "javascript:alert(1)" })
	const children = [
		makeResource({ id: 5, name: "Nothing", parentId: 1, website: "https://x.test/" }),
		makeResource({ id: 6, name: "Plain", parentId: 1, chatUrl: "http://plain.test/" }),
	]
	expect(contactTiles(parent, children)).toEqual([])
})

test("rows cached before the new fields existed give a plain number, never 'undefined'", () => {
	const { phoneMenuOption: _menu, parentId: _parent, ...stale } = row(9)
	expect(contactTiles(stale as unknown as ResourceDto, [])).toEqual([
		{
			kind: "phone",
			key: "phone-9",
			name: null,
			phone: "116 123",
			menuOption: null,
			alwaysOpen: false,
			href: "tel:116123",
		},
	])
})

test("the service's own email is the last tile", () => {
	const parent = makeResource({
		id: 102,
		name: "Ringsaker",
		phone: "62 33 52 20",
		email: "postmottak.psykisk.helse@ringsaker.kommune.no",
	})
	const tiles = contactTiles(parent, [])
	expect(tiles.map((t) => t.kind)).toEqual(["phone", "email"])
	expect(tiles.at(-1)).toEqual({
		kind: "email",
		key: "email-102",
		address: "postmottak.psykisk.helse@ringsaker.kommune.no",
		href: "mailto:postmottak.psykisk.helse@ringsaker.kommune.no",
	})
})

test("the email tile comes after every child tile, and a child's email never becomes one", () => {
	const parent = makeResource({ id: 1, name: "P", phone: "116 123", email: "post@p.no" })
	const children = [
		makeResource({ id: 5, name: "Chat child", parentId: 1, chatUrl: "https://c.test/" }),
		makeResource({ id: 6, name: "Phone child", parentId: 1, phone: "800 00 000", email: "c@c.no" }),
	]
	expect(contactTiles(parent, children).map((t) => t.key)).toEqual([
		"phone-1",
		"chat-5",
		"phone-6",
		"email-1",
	])
})

test("no email means no email tile", () => {
	expect(
		contactTiles(makeResource({ id: 3, name: "X", phone: "1" }), []).map((t) => t.kind)
	).toEqual(["phone"])
})

test.each([
	"a@b.no?bcc=x@y.no",
	"a@b.no,c@d.no",
	"javascript:x@y.no",
	"a b@c.no",
	"a@b.no;c@d.no",
	"a@b.no%3Fbcc=x@y.no",
	"a@b@c.no",
	"@b.no",
	"a@b",
	"a@.no",
	"a@b.no.",
	"a\\b@c.no",
	"a#b@c.no",
	"<a@b.no>",
	'"a"@b.no',
	"",
])("safeEmail refuses %j", (value) => {
	expect(safeEmail(value)).toBeNull()
})

test.each([
	"postmottak.psykisk.helse@ringsaker.kommune.no",
	"Ola+Varde@Post.Example-Kommune.no",
	"post@nav.no",
])("safeEmail accepts %j unchanged", (value) => {
	expect(safeEmail(value)).toBe(value)
})

test("safeEmail of null is null, and an unsafe address gets no tile", () => {
	expect(safeEmail(null)).toBeNull()
	const row = makeResource({ id: 4, name: "Y", email: "a@b.no?bcc=x@y.no" })
	expect(contactTiles(row, [])).toEqual([])
})
