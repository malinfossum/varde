#!/usr/bin/env node
// Writes the two town files in web/data/ from SSB's list of tettsteder (KLASS, CC BY 4.0):
// towns.json, every town in Norway and its kommuner, for the free-text search, and aliases.json,
// the towns in the kommuner Varde covers, for the Sted field. Run `npm run towns` when a kommune is
// added to places.json, and once a year with the id of SSB's new table. It is not part of the build.
import { readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

// "Tettstedsinndeling 2026 - Kommuneinndeling 2026".
const TABLE_ID = 2945
const TABLE = `https://data.ssb.no/api/klass/v1/correspondencetables/${TABLE_ID}`

// SSB writes two towns that have grown together as one ("Åmot/Geithus", "Fetsund-Østersund"), and
// adds a place in parentheses to tell two of the same name apart. A user types one plain name.
export function townNames(name) {
	return name
		.replace(/\s*\(.*\)$/, "")
		.split(/[/-]/)
		.map((part) => part.trim().replace(/ (sentrum|stasjon)$/, ""))
}

// "Guovdageaidnu - Kautokeino" is "Kautokeino" in kommune-names.json, and the fylke goes.
function kommuneName(target, known) {
	const names = target.replace(/\s*\(.*\)$/, "").split(" - ")
	const name = names.find((n) => known.has(n))
	if (!name) throw new Error(`${target} is not in kommune-names.json`)
	return name
}

export function townFiles(maps, kommuneNames, places, source) {
	const known = new Set(kommuneNames)
	const covered = new Set(places.map((p) => p.number))
	const byCode = Map.groupBy(maps, (m) => m.sourceCode)
	const towns = new Map()
	const aliases = new Map()
	for (const rows of byCode.values()) {
		const kommuner = rows.map((m) => kommuneName(m.targetName, known))
		for (const name of townNames(rows[0].sourceName)) {
			// The town of Hamar reaches into Ringsaker and Stange, but "hamar" means Hamar. A town
			// named like a kommune somewhere else (Bø in Midt-Telemark) stays: it is another place.
			if (kommuner.includes(name)) continue
			towns.set(name, [...new Set([...(towns.get(name) ?? []), ...kommuner])].sort())
			for (const { targetCode: number } of rows) {
				if (covered.has(number)) {
					aliases.set(`${number} ${name}`, { alias: name, number, source })
				}
			}
		}
	}
	const inOrder = (map) => [...map].sort(([a], [b]) => a.localeCompare(b, "nb"))
	return {
		towns: Object.fromEntries(inOrder(towns)),
		aliases: inOrder(aliases).map(([, alias]) => alias),
	}
}

// One entry on each line, so next year's diff shows which towns changed.
const lines = (open, entries, close) =>
	`${open}\n${entries.map((entry) => `\t${entry}`).join(",\n")}\n${close}\n`
const spacedJson = (value) =>
	JSON.stringify(value, null, 1).replace(/\n\s*/g, " ").replace(/\[ /g, "[").replace(/ \]/g, "]")

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
	const dir = fileURLToPath(new URL("../data/", import.meta.url))
	const read = (name) => JSON.parse(readFileSync(join(dir, name), "utf8"))
	const response = await fetch(TABLE, { headers: { accept: "application/json" } })
	if (!response.ok) throw new Error(`${response.status} for ${TABLE}`)
	const { correspondenceMaps, source } = await response.json()
	const { towns, aliases } = townFiles(
		correspondenceMaps,
		read("kommune-names.json"),
		read("places.json"),
		`SSB, KLASS ${TABLE_ID} (${source})`
	)
	const townLines = Object.entries(towns).map(([n, k]) => `${JSON.stringify(n)}: ${spacedJson(k)}`)
	writeFileSync(join(dir, "towns.json"), lines("{", townLines, "}"))
	writeFileSync(join(dir, "aliases.json"), lines("[", aliases.map(spacedJson), "]"))
	console.log(`${townLines.length} towns, ${aliases.length} of them in Sted`)
}
