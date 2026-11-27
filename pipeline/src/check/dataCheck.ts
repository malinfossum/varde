import { existsSync, readdirSync } from "node:fs"
import { join } from "node:path"
import { comparable } from "../gates/compare.ts"
import { valueGrounded } from "../gates/grounding.ts"
import { ACCOUNT_NUMBER } from "../gates/safety.ts"
import { fitsNumberPlan, MAX_HOURS } from "../gates/validity.ts"
import { readJsonDir } from "../io/files.ts"
import { FieldName, type FieldValue } from "../schema/common.ts"
import { CuratedFile } from "../schema/curated.ts"
import { type Evidence, evidenceQuotes, LockFile } from "../schema/lock.ts"
import { ChecksFileError, type KnownWrong, readKnownWrong } from "../score/checks.ts"
import { creditProblems, OwedCredits, readCredits } from "./credits.ts"

// Runs in CI on every PR: the schemas, the file names, and the gate checks that need no
// page (a quote still holds its value, the phone plan, the hours limit, no account
// numbers). Problems name the file, unit and field, never the value.
// An edit is my value by design, so the page's original quotes need not hold it: the field
// passes when the kommune's curated file holds that edit (same field, edited value and date). An
// accept is the page's value and still has to be held by its quotes.
function isMyEdit(
	file: CuratedFile | undefined,
	unitId: string,
	field: FieldName,
	value: FieldValue,
	evidence: Evidence
): boolean {
	if (file === undefined || evidence.kind !== "decision") return false
	const wanted = comparable(field, value)
	return (file.units.find((u) => u.unitId === unitId)?.decisions ?? []).some(
		(d) =>
			d.decision === "edit" &&
			d.field === field &&
			d.decidedOn === evidence.decidedOn &&
			d.editedValue !== undefined &&
			comparable(field, d.editedValue) === wanted
	)
}

// A file verify or review left behind (a <name>.json.<pid>.tmp from a save that failed or was cut
// off) holds values and quotes like a lock, and nothing else reads it: the sweep and score read
// .json files only. Anything in the two folders that is not a .json file or .gitkeep is flagged by
// name, never read.
function strayFiles(root: string): string[] {
	return ["curated", "lock"].flatMap((folder) => {
		const dir = join(root, "data", folder)
		if (!existsSync(dir)) return []
		return readdirSync(dir)
			.filter((f) => !f.endsWith(".json") && f !== ".gitkeep")
			.sort()
			.map((f) => `${folder}/${f}: not a .json file, delete it before a commit`)
	})
}

export function checkData(root: string, options: { publish?: boolean } = {}): string[] {
	const problems: string[] = [...strayFiles(root)]
	const curatedOf = new Map<string, CuratedFile>()
	const owed = new OwedCredits()
	const credits = readCredits(join(root, "data", "credits.json"))
	if (credits.kind === "broken") problems.push(...credits.problems)

	for (const { file, data, valid } of readJsonDir(join(root, "data", "curated"))) {
		if (!valid) {
			problems.push(`curated/${file}: not valid JSON`)
			continue
		}
		const parsed = CuratedFile.safeParse(data)
		if (!parsed.success) {
			for (const issue of parsed.error.issues) {
				problems.push(`curated/${file} ${issue.path.join(".")}: ${issue.message}`)
			}
			continue
		}
		if (!curatedOf.has(parsed.data.kommune)) curatedOf.set(parsed.data.kommune, parsed.data)
		for (const unit of parsed.data.units) owed.curatedUnit(unit, `curated/${file}`)
		const match = /^(\d{4})-[a-z0-9-]+\.json$/.exec(file)
		if (match?.[1] !== parsed.data.kommune) {
			problems.push(`curated/${file}: name must be <kommune number>-<slug>.json for its kommune`)
		}
	}

	for (const { file, data, valid } of readJsonDir(join(root, "data", "lock"))) {
		if (!valid) {
			problems.push(`lock/${file}: not valid JSON`)
			continue
		}
		if (ACCOUNT_NUMBER.test(JSON.stringify(data))) {
			problems.push(`lock/${file}: holds an account number`)
		}
		const parsed = LockFile.safeParse(data)
		if (!parsed.success) {
			for (const issue of parsed.error.issues) {
				problems.push(`lock/${file} ${issue.path.join(".")}: ${issue.message}`)
			}
			continue
		}
		if (file !== `${parsed.data.kommune}.json`) {
			problems.push(`lock/${file}: name must be <kommune number>.json for its kommune`)
		}
		// Sorted units make a plain re-run byte-identical, which the refresh-only check relies on.
		const ids = parsed.data.units.map((u) => u.unitId)
		if (ids.some((id, i) => i > 0 && (ids[i - 1] ?? "") > id)) {
			problems.push(`lock/${file}: units must be sorted by unitId`)
		}
		let anyAccepted = false
		for (const unit of parsed.data.units) {
			for (const name of FieldName.options) {
				const field = unit.fields[name]
				if (field === undefined || field.status === "dropped" || field.value === undefined) continue
				const at = `lock/${file} ${unit.unitId} ${name}`
				const value = field.value
				// A decision keeps the page's quotes as its original evidence, so they are read too. A
				// register value has no quote to read. The quotes ground the value the way the
				// grounding gate grounds it.
				const evidence = field.evidence
				const quotes = evidence === undefined ? [] : evidenceQuotes(evidence)
				if (
					evidence !== undefined &&
					quotes.length > 0 &&
					!valueGrounded(name, value, quotes, field.sourceUrl) &&
					!isMyEdit(curatedOf.get(parsed.data.kommune), unit.unitId, name, value, evidence)
				) {
					problems.push(`${at}: no stored quote holds the value`)
				}
				if (field.status === "accepted") anyAccepted = true
				owed.lockField(field, `lock/${file}`)
				if (field.status !== "accepted" || typeof value !== "string") continue
				if (name === "phone" && !fitsNumberPlan(value)) {
					problems.push(`${at}: not a number in the Nkom plan`)
				}
				if ((name === "openingHours" || name === "phoneHours") && value.length > MAX_HOURS) {
					problems.push(`${at}: longer than ${MAX_HOURS} characters`)
				}
			}
		}
		owed.lockFile(anyAccepted, parsed.data.inputs.nklm, `lock/${file}`)
	}
	if (options.publish === true) {
		problems.push(...publishProblems(root), ...creditProblems(credits, owed))
	}
	return problems
}

// The publish gate (spec B's publish step and PR 5's workflows run it), part one; part two is
// creditProblems in credits.ts. A value on the known-wrong list is still an accepted field in a
// committed lock, so nothing may be published while the list has an entry, even if a later PR
// forgets the pass mark. A missing or broken list fails too.
function publishProblems(root: string): string[] {
	let known: KnownWrong
	try {
		known = readKnownWrong(join(root, "pipeline", "test", "known-wrong.json"))
	} catch (err) {
		return [err instanceof ChecksFileError ? err.message : "known-wrong.json could not be read"]
	}
	const n = known.entries.length
	if (n === 0) return []
	return [
		`known-wrong.json lists ${n} ${n === 1 ? "value" : "values"}: nothing may be published while it has an entry`,
	]
}
