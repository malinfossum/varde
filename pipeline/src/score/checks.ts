import { existsSync, readFileSync } from "node:fs"
import { basename } from "node:path"
import { z } from "zod"
import type { Wrong } from "../answerKey/score.ts"
import { comparable } from "../gates/compare.ts"
import { sha256Of } from "../io/files.ts"
import { FIELD_NAMES, FieldName, type FieldValue, NonBlank } from "../schema/common.ts"
import { UnitId } from "../schema/ids.ts"
import { type LockFile, Sha256 } from "../schema/lock.ts"

// How I ruled an accepted value that differs from the answer key (a disagreement) or a sampled
// row outside the key (a sample). keyStale: the live site shows an old value. pipelineWrong: the
// lock is wrong, and known-wrong.json lists it. unclear: not settled yet. right: the lock is right.
export const RULINGS = ["keyStale", "pipelineWrong", "unclear", "right"] as const

// The pipeline value a check rules on, as sha256 of the form the scorer compares it in. A ruling
// holds for that value only: when the lock's value changes, the check no longer matches it. The
// fingerprint stands in for the value because pilot-checks.json is reviewed and committed, and the
// values of the kommuner that block ClaudeBot must never enter it.
// It hides the value from view only. It is unsalted, so a value from a small space (an 8-digit
// phone has 10^8) can be found again by hashing every candidate, which takes minutes. That is
// enough here: the aim is that no session reads the value, and the lock files hold the values in
// the open anyway. A keyed hash would need its key in CI, where the golden test recomputes it.
export function valueFingerprint(field: FieldName, value: FieldValue): string {
	return sha256Of(comparable(field, value))
}
const KINDS = ["disagreement", "sample"] as const

type Identity = { kind: (typeof KINDS)[number]; keyId?: number; unitId: string; field: string }

// One disagreement or one sampled field. A disagreement is with a key row, so it names one; a
// sample is outside the key, so it never does.
const identity = (e: Identity) => `${e.kind}|${e.keyId ?? ""}|${e.unitId}|${e.field}`

function keyIdProblems(e: Identity): string[] {
	if (e.kind === "disagreement" && e.keyId === undefined)
		return ["a disagreement needs its key row id"]
	if (e.kind === "sample" && e.keyId !== undefined) return ["a sample has no key row id"]
	return []
}

function repeats<T>(list: readonly T[], key: (e: T) => string): number[] {
	const seen = new Set<string>()
	const at: number[] = []
	for (const [i, e] of list.entries()) {
		if (seen.has(key(e))) at.push(i)
		seen.add(key(e))
	}
	return at
}

export const PilotCheck = z
	.strictObject({
		kind: z.enum(KINDS),
		keyId: z.number().int().positive().optional(),
		unitId: UnitId,
		field: FieldName,
		fingerprint: Sha256,
		ruling: z.enum(RULINGS),
		note: NonBlank.max(300),
		by: z.enum(["proposed", "me"]),
	})
	.superRefine((c, ctx) => {
		for (const message of keyIdProblems(c)) ctx.addIssue({ code: "custom", message })
		if (c.kind === "sample" && c.ruling === "keyStale")
			ctx.addIssue({ code: "custom", message: "a sample has no key to be stale" })
	})
export type PilotCheck = z.infer<typeof PilotCheck>

export const PilotChecks = z
	.strictObject({ checks: z.array(PilotCheck) })
	.superRefine((file, ctx) => {
		// A proposal and my ruling may stand side by side. Two from one author may not.
		for (const i of repeats(file.checks, (c) => `${identity(c)}|${c.by}`))
			ctx.addIssue({
				code: "custom",
				path: ["checks", i],
				message: "two checks of one disagreement or sampled field by the same author",
			})
	})
export type PilotChecks = z.infer<typeof PilotChecks>

export const KnownWrongEntry = z
	.strictObject({
		kind: z.enum(KINDS),
		keyId: z.number().int().positive().optional(),
		unitId: UnitId,
		field: FieldName,
	})
	.superRefine((e, ctx) => {
		for (const message of keyIdProblems(e)) ctx.addIssue({ code: "custom", message })
	})
export type KnownWrongEntry = z.infer<typeof KnownWrongEntry>

export const KnownWrong = z
	.strictObject({ entries: z.array(KnownWrongEntry) })
	.superRefine((file, ctx) => {
		for (const i of repeats(file.entries, identity))
			ctx.addIssue({ code: "custom", path: ["entries", i], message: "a value listed twice" })
	})
export type KnownWrong = z.infer<typeof KnownWrong>

// A list file that is missing, broken or off its schema. The message names the file and the
// place in it, never its text: the notes and the values are page text.
export class ChecksFileError extends Error {
	constructor(message: string) {
		super(message)
		this.name = "ChecksFileError"
	}
}

function readChecked<S extends z.ZodType>(path: string, schema: S): z.output<S> {
	const name = basename(path)
	if (!existsSync(path)) throw new ChecksFileError(`${name} is missing`)
	let data: unknown
	try {
		data = JSON.parse(readFileSync(path, "utf8"))
	} catch {
		throw new ChecksFileError(`${name} is not valid JSON`)
	}
	const parsed = schema.safeParse(data)
	if (!parsed.success) {
		// An unknown key's message would quote the key, which is text from the file.
		const where = parsed.error.issues
			.map(
				(i) =>
					`${i.path.join(".")}: ${i.code === "unrecognized_keys" ? "an unknown key" : i.message}`
			)
			.join("; ")
		throw new ChecksFileError(`${name} does not match its schema (${where})`)
	}
	return parsed.data
}

export function readPilotChecks(path: string): PilotChecks {
	return readChecked(path, PilotChecks)
}

export function readKnownWrong(path: string): KnownWrong {
	return readChecked(path, KnownWrong)
}

// The golden test's ratchet over disagreements: a wrong value the list lacks, and a listed one that
// no longer occurs, by key row, unit and field. Sample entries have no key row; goneSamples checks
// them. A listed value that changed since I ruled on it is staleChecks' to name.
export function ratchet(
	wrong: readonly Wrong[],
	known: KnownWrong
): { unlisted: Wrong[]; gone: KnownWrongEntry[] } {
	const place = (w: Wrong) => identity({ kind: "disagreement", ...w })
	const listed = known.entries.filter((e) => e.kind === "disagreement")
	const listedAt = new Set(listed.map(identity))
	const wrongAt = new Set(wrong.map(place))
	return {
		unlisted: wrong.filter((w) => !listedAt.has(place(w))),
		gone: listed.filter((e) => !wrongAt.has(identity(e))),
	}
}

// A listed sample is gone when no committed lock still holds that unit's field as accepted.
export function goneSamples(known: KnownWrong, locks: readonly LockFile[]): KnownWrongEntry[] {
	return known.entries.filter(
		(e) =>
			e.kind === "sample" &&
			!locks.some((l) =>
				l.units.some((u) => u.unitId === e.unitId && u.fields[e.field]?.status === "accepted")
			)
	)
}

// A place a check can rule on, with the fingerprint of the value the lock holds there now.
export type LiveValue = Identity & { fingerprint: string }

// Every place a check can rule on, as score finds it: each value in the key kommuner that differs
// from the key (badges included), and each accepted field of each unit the sample drew. A drawn
// unit's fields come from the lock of the kommune the sample drew it from only: a unit in two
// kommuners' locks can hold two values, and one ruling per place covers the drawn one. drawn is
// drawSample's answer. scorePilot and the golden test both read it, so the two never part ways.
export function liveValues(
	wrong: readonly Wrong[],
	locks: readonly LockFile[],
	drawn: readonly { kommune: string; unitId: string }[]
): LiveValue[] {
	const sampled = drawn.flatMap(({ kommune, unitId }) => {
		const unit = locks.find((l) => l.kommune === kommune)?.units.find((u) => u.unitId === unitId)
		return FIELD_NAMES.flatMap((field) => {
			const f = unit?.fields[field]
			return f?.status === "accepted" && f.value !== undefined
				? [
						{
							kind: "sample" as const,
							unitId,
							field,
							fingerprint: valueFingerprint(field, f.value),
						},
					]
				: []
		})
	})
	return [...wrong.map((w) => ({ kind: "disagreement" as const, ...w })), ...sampled]
}

// A check whose place no longer occurs (now is missing), or holds another value than the one it
// was ruled on (now is the new value's fingerprint). entry counts from 1, as a person reads the file.
export type StaleCheck = { entry: number; check: PilotCheck; now?: string }

// A ruling holds for the value it was ruled on only, so a check of a value the lock no longer
// holds is stale, a proposal as much as a ruling of mine. Each gap PR removes its own entries.
// A place can occur twice: the sample can draw one unit from two kommuner's locks, and a check
// names no kommune. Then every value there must be the one it was ruled on, so two that differ
// keep the check stale until the sample or the check tells them apart. It never passes on one.
export function staleChecks(checks: PilotChecks, live: readonly LiveValue[]): StaleCheck[] {
	const now = new Map<string, string[]>()
	for (const v of live) now.set(identity(v), [...(now.get(identity(v)) ?? []), v.fingerprint])
	return checks.checks.flatMap((check, i) => {
		const prints = now.get(identity(check))
		if (prints === undefined) return [{ entry: i + 1, check }]
		const other = prints.find((p) => p !== check.fingerprint)
		return other === undefined ? [] : [{ entry: i + 1, check, now: other }]
	})
}

const label = (e: Identity) =>
	e.kind === "disagreement"
		? `disagreement with key row ${e.keyId}, unit ${e.unitId}, field ${e.field}`
		: `sample, unit ${e.unitId}, field ${e.field}`

// The two lists agree: every pipeline wrong ruling of mine is on known-wrong.json, and every entry
// there has one. A proposal does not count until I make it mine.
export function checksAgree(checks: PilotChecks, known: KnownWrong): string[] {
	const mine = checks.checks.filter((c) => c.ruling === "pipelineWrong" && c.by === "me")
	const ruled = new Set(mine.map(identity))
	const listed = new Set(known.entries.map(identity))
	return [
		...mine
			.filter((c) => !listed.has(identity(c)))
			.map(
				(c) =>
					`pilot-checks.json rules ${label(c)} pipeline wrong, and known-wrong.json does not list it`
			),
		...known.entries
			.filter((e) => !ruled.has(identity(e)))
			.map(
				(e) =>
					`known-wrong.json lists ${label(e)}, and pilot-checks.json has no pipeline wrong ruling of mine for it`
			),
	]
}

// A disagreement I ruled key stale or right: the key is the wrong side, so the golden test lets the
// value pass until the next key freeze. A proposal or an unclear ruling never does, and nor does a
// ruling on another value than the lock holds now.
export function keyIsWrong(checks: PilotChecks, w: Wrong): boolean {
	return checks.checks.some(
		(c) =>
			c.by === "me" &&
			c.kind === "disagreement" &&
			(c.ruling === "keyStale" || c.ruling === "right") &&
			c.keyId === w.keyId &&
			c.unitId === w.unitId &&
			c.field === w.field &&
			c.fingerprint === w.fingerprint
	)
}
