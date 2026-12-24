#!/usr/bin/env node
// Writes the two town files in web/data/ from SSB's list of tettsteder (KLASS, CC BY 4.0):
// towns.json, Norway's towns and their kommuner, for the free-text search, and aliases.json,
// the towns in the kommuner Varde covers, for the Sted field. SSB leaves out small places and counts
// one that has grown into a city as the city (Ottestad is in Hamar's tettsted but in Stange kommune),
// so extra-towns.json adds the best-known ones, each checked in Kartverket's stedsnavn. Run `npm run towns` when a kommune is
// added to places.json, and once a year with the id of SSB's new table. It is not part of the build.
import { execFileSync } from "node:child_process"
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
		// A hand-kept name is already the one a user types ("Nord-Torpa").
		const first = rows[0]
		for (const name of first.source ? [first.sourceName] : townNames(first.sourceName)) {
			// The town of Hamar reaches into Ringsaker and Stange, but "hamar" means Hamar. A town
			// named like a kommune somewhere else (Bø in Midt-Telemark) stays: it is another place.
			if (kommuner.includes(name)) continue
			towns.set(name, [...new Set([...(towns.get(name) ?? []), ...kommuner])].sort())
			for (const { targetCode: number, source: own } of rows) {
				if (covered.has(number)) {
					aliases.set(`${number} ${name}`, { alias: name, number, source: own ?? source })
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

// A hand-kept place as a row of SSB's table, so townFiles reads both the same way.
export function extraMap({ name, number, kommune, checked }) {
	return {
		sourceCode: `extra ${name}`,
		sourceName: name,
		targetCode: number,
		targetName: kommune,
		source: `Kartverket, stedsnavn (${checked})`,
	}
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
	const dir = fileURLToPath(new URL("../data/", import.meta.url))
	const read = (name) => JSON.parse(readFileSync(join(dir, name), "utf8"))
	const response = await fetch(TABLE, { headers: { accept: "application/json" } })
	if (!response.ok) throw new Error(`${response.status} for ${TABLE}`)
	const { correspondenceMaps, source } = await response.json()
	const { towns, aliases } = townFiles(
		[...correspondenceMaps, ...read("extra-towns.json").map(extraMap)],
		read("kommune-names.json"),
		read("places.json"),
		`SSB, KLASS ${TABLE_ID} (${source})`
	)
	const files = { "towns.json": towns, "aliases.json": aliases }
	for (const [name, data] of Object.entries(files)) {
		writeFileSync(join(dir, name), JSON.stringify(data, null, "\t"))
	}
	// Biome's format, so CI accepts the files as they are written.
	const biome = fileURLToPath(new URL("../node_modules/@biomejs/biome/bin/biome", import.meta.url))
	const paths = Object.keys(files).map((name) => join(dir, name))
	execFileSync(process.execPath, [biome, "format", "--write", ...paths], { stdio: "inherit" })
	console.log(`${Object.keys(towns).length} towns, ${aliases.length} of them in Sted`)
}
