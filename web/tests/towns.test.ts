import { expect, test } from "vitest"
import { extraMap, type TownMap, townFiles, townNames } from "../scripts/towns.mjs"

const map = (
	sourceCode: string,
	sourceName: string,
	targetCode: string,
	targetName: string
): TownMap => ({ sourceCode, sourceName, targetCode, targetName })

test.each([
	["Dokka", ["Dokka"]],
	["Åmot/Geithus", ["Åmot", "Geithus"]],
	["Fetsund-Østersund", ["Fetsund", "Østersund"]],
	["Vang (Hønefoss)", ["Vang"]],
	["Romedal sentrum", ["Romedal"]],
	["Mo i Rana", ["Mo i Rana"]],
])("townNames reads %j", (name, expected) => {
	expect(townNames(name)).toEqual(expected)
})

const known = ["Bø", "Hamar", "Kautokeino", "Midt-Telemark", "Nordre Land", "Stange", "Våler"]

test("a town gets its kommuner, and a covered one goes to Sted with its number", () => {
	const { towns, aliases } = townFiles(
		[map("1691", "Dokka", "3448", "Nordre Land")],
		known,
		[{ number: "3448" }],
		"SSB"
	)
	expect(towns).toEqual({ Dokka: ["Nordre Land"] })
	expect(aliases).toEqual([{ alias: "Dokka", number: "3448", source: "SSB" }])
	expect(
		townFiles([map("1691", "Dokka", "3448", "Nordre Land")], known, [], "SSB").aliases
	).toEqual([])
})

test("a town named like its own kommune is left out, one named like another kommune stays", () => {
	const { towns } = townFiles(
		[
			map("1001", "Hamar", "3403", "Hamar"),
			map("1001", "Hamar", "3413", "Stange"),
			map("1", "Bø", "4020", "Midt-Telemark"),
			map("2", "Bø", "1867", "Bø"),
		],
		known,
		[],
		"SSB"
	)
	expect(towns).toEqual({ Bø: ["Midt-Telemark"] })
})

test("two towns with one name are joined, and a kommune loses its fylke and other languages", () => {
	const { towns } = townFiles(
		[
			map("1", "Rød", "3419", "Våler (Innlandet)"),
			map("2", "Rød", "5612", "Guovdageaidnu - Kautokeino"),
		],
		known,
		[],
		"SSB"
	)
	expect(towns).toEqual({ Rød: ["Kautokeino", "Våler"] })
	expect(() => townFiles([map("1", "X", "9999", "Ukjent")], known, [], "SSB")).toThrow("Ukjent")
})

test("a hand-kept place joins the list with its own source", () => {
	const ottestad = extraMap({
		name: "Aust-Ottestad",
		number: "3413",
		kommune: "Stange",
		checked: "2026-12-24",
	})
	const { towns, aliases } = townFiles([ottestad], known, [{ number: "3413" }], "SSB")
	expect(towns).toEqual({ "Aust-Ottestad": ["Stange"] })
	expect(aliases[0]?.source).toBe("Kartverket, stedsnavn (2026-12-24)")
})
