import { mkdtempSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import type { LockFile, LockUnit } from "../src/schema/lock.ts"
import {
	ChecksFileError,
	checksAgree,
	goneSamples,
	KnownWrong,
	type KnownWrongEntry,
	keyIsWrong,
	liveValues,
	type PilotCheck,
	PilotChecks,
	ratchet,
	readKnownWrong,
	readPilotChecks,
	staleChecks,
	valueFingerprint,
} from "../src/score/checks.ts"
import { acceptedField, lockUnit, testInputs } from "./helpers.ts"

const RULED = valueFingerprint("phone", "62 00 00 01")
const check = (over: Partial<PilotCheck> = {}): PilotCheck => ({
	kind: "disagreement",
	keyId: 12,
	unitId: "org:999999999",
	field: "phone",
	fingerprint: RULED,
	ruling: "pipelineWrong",
	note: "The source page shows another number.",
	by: "me",
	...over,
})
const entry = (over: Partial<KnownWrongEntry> = {}): KnownWrongEntry => ({
	kind: "disagreement",
	keyId: 12,
	unitId: "org:999999999",
	field: "phone",
	...over,
})
const sample = (over: Partial<KnownWrongEntry> = {}): KnownWrongEntry => {
	const { keyId: _keyId, ...rest } = entry({ kind: "sample", ...over })
	return rest
}
const fileWith = (name: string, text: string) => {
	const path = join(mkdtempSync(join(tmpdir(), "varde-checks-")), name)
	writeFileSync(path, text)
	return path
}

describe("valueFingerprint", () => {
	it("is sha256 of the compared form, so spacing alone never changes it", () => {
		expect(valueFingerprint("phone", "62 00 00 01")).toMatch(/^sha256:[0-9a-f]{64}$/)
		expect(valueFingerprint("phone", "62000001")).toBe(valueFingerprint("phone", "62 00 00 01"))
		expect(valueFingerprint("phone", "62 00 00 02")).not.toBe(RULED)
		expect(valueFingerprint("phone", "62 00 00 01")).not.toContain("62")
	})
})

describe("PilotChecks", () => {
	it("needs the fingerprint of the value it rules on", () => {
		const { fingerprint: _f, ...bare } = check()
		expect(PilotChecks.safeParse({ checks: [bare] }).success).toBe(false)
		expect(PilotChecks.safeParse({ checks: [check({ fingerprint: "62 00 00 01" })] }).success).toBe(
			false
		)
	})

	it("takes a disagreement with its key row and a sample without one", () => {
		const { keyId: _keyId, ...noKey } = check({ kind: "sample", ruling: "right" })
		expect(PilotChecks.safeParse({ checks: [check(), noKey] }).success).toBe(true)
	})

	it("refuses a disagreement with no key row, and a sample with one", () => {
		const { keyId: _keyId, ...noKey } = check()
		expect(PilotChecks.safeParse({ checks: [noKey] }).success).toBe(false)
		expect(PilotChecks.safeParse({ checks: [check({ kind: "sample" })] }).success).toBe(false)
	})

	it("refuses a sample ruled key stale: a sample has no key to be stale", () => {
		const { keyId: _keyId, ...noKey } = check({ kind: "sample", ruling: "keyStale" })
		expect(PilotChecks.safeParse({ checks: [noKey] }).success).toBe(false)
	})

	it("refuses two checks of one field, a long note and an unknown author", () => {
		expect(PilotChecks.safeParse({ checks: [check(), check({ ruling: "unclear" })] }).success).toBe(
			false
		)
		expect(PilotChecks.safeParse({ checks: [check({ note: "x".repeat(301) })] }).success).toBe(
			false
		)
		expect(PilotChecks.safeParse({ checks: [{ ...check(), by: "someone" }] }).success).toBe(false)
		expect(
			PilotChecks.safeParse({ checks: [check({ by: "proposed" }), check({ by: "me" })] }).success
		).toBe(true)
	})
})

describe("KnownWrong", () => {
	it("refuses a disagreement with no key row, a sample with one, and a repeated entry", () => {
		const { keyId: _keyId, ...noKey } = entry()
		expect(KnownWrong.safeParse({ entries: [noKey] }).success).toBe(false)
		expect(KnownWrong.safeParse({ entries: [entry({ kind: "sample" })] }).success).toBe(false)
		expect(KnownWrong.safeParse({ entries: [entry(), entry()] }).success).toBe(false)
		expect(KnownWrong.safeParse({ entries: [entry(), sample()] }).success).toBe(true)
	})
})

describe("readPilotChecks and readKnownWrong", () => {
	it("read a valid file", () => {
		const path = fileWith("known-wrong.json", JSON.stringify({ entries: [entry()] }))
		expect(readKnownWrong(path)).toEqual({ entries: [entry()] })
		const checks = fileWith("pilot-checks.json", JSON.stringify({ checks: [check()] }))
		expect(readPilotChecks(checks)).toEqual({ checks: [check()] })
	})

	it("name the file, never its text, when it is missing, broken or off the schema", () => {
		const dir = mkdtempSync(join(tmpdir(), "varde-checks-"))
		expect(() => readPilotChecks(join(dir, "pilot-checks.json"))).toThrow(
			new ChecksFileError("pilot-checks.json is missing")
		)
		const broken = fileWith("known-wrong.json", "{ Kari Nordmann")
		expect(() => readKnownWrong(broken)).toThrow("known-wrong.json is not valid JSON")
		const odd = fileWith(
			"known-wrong.json",
			JSON.stringify({ entries: [{ ...entry(), "Kari Nordmann": "62 00 00 00" }] })
		)
		let message = ""
		try {
			readKnownWrong(odd)
		} catch (err) {
			message = err instanceof ChecksFileError ? err.message : "not a ChecksFileError"
		}
		expect(message).toMatch(/^known-wrong\.json does not match its schema/)
		expect(message).not.toContain("Kari")
		expect(message).not.toContain("62 00 00 00")
	})
})

describe("ratchet", () => {
	const wrong = { keyId: 12, unitId: "org:999999999", field: "phone", fingerprint: RULED }

	it("passes a wrong value the list holds", () => {
		expect(ratchet([wrong], { entries: [entry()] })).toEqual({ unlisted: [], gone: [] })
	})

	it("gives a wrong value the list lacks, and a listed one that no longer occurs", () => {
		expect(ratchet([wrong], { entries: [] }).unlisted).toEqual([wrong])
		expect(ratchet([], { entries: [entry()] }).gone).toEqual([entry()])
	})

	it("matches on key row, unit and field together", () => {
		const other = entry({ keyId: 13 })
		expect(ratchet([wrong], { entries: [other] })).toEqual({
			unlisted: [wrong],
			gone: [other],
		})
	})

	it("leaves sample entries to goneSamples", () => {
		expect(ratchet([], { entries: [sample()] })).toEqual({ unlisted: [], gone: [] })
	})
})

const lockWith = (fields: LockUnit["fields"]): LockFile => ({
	kommune: "3405",
	inputs: testInputs(),
	units: [lockUnit({ fields })],
})

describe("goneSamples", () => {
	it("keeps a sample entry whose field is still accepted in a lock", () => {
		expect(goneSamples({ entries: [sample()] }, [lockWith({ phone: acceptedField() })])).toEqual([])
	})

	it("gives a sample entry whose field left accepted, or whose unit is gone", () => {
		const review = acceptedField({
			status: "review",
			reason: "agreement: 1 other source(s) disagree",
		})
		expect(goneSamples({ entries: [sample()] }, [lockWith({ phone: review })])).toEqual([sample()])
		expect(goneSamples({ entries: [sample({ unitId: "org:999999998" })] }, [lockWith({})])).toEqual(
			[sample({ unitId: "org:999999998" })]
		)
	})
})

describe("liveValues", () => {
	const wrong = { keyId: 12, unitId: "org:999999999", field: "phone", fingerprint: RULED }
	// lockWith gives kommune 3405; the sample drew the unit from there.
	const drawn = [{ kommune: "3405", unitId: "org:999999999" }]
	const in3401 = (phone: string) => ({
		...lockWith({ phone: acceptedField({ value: phone }) }),
		kommune: "3401",
	})

	it("gives each wrong value as a disagreement, and each accepted field of a drawn unit as a sample", () => {
		const lock = lockWith({
			phone: acceptedField({ value: "62 00 00 02" }),
			email: acceptedField({
				status: "review",
				value: "post@example.no",
				reason: "agreement: 1 other source(s) disagree",
			}),
		})
		expect(liveValues([wrong], [lock], drawn)).toEqual([
			{ kind: "disagreement", ...wrong },
			{
				kind: "sample",
				unitId: "org:999999999",
				field: "phone",
				fingerprint: valueFingerprint("phone", "62 00 00 02"),
			},
		])
	})

	it("reads the lock of the kommune the unit was drawn from only, as score does", () => {
		// A unit in two kommuners' locks: one ruling per place covers the sampled one's value.
		const live = liveValues(
			[],
			[in3401("62 00 00 09"), lockWith({ phone: acceptedField() })],
			drawn
		)
		expect(live.map((v) => v.fingerprint)).toEqual([valueFingerprint("phone", "62 00 00 00")])
	})

	it("gives nothing for a unit the sample did not draw", () => {
		expect(liveValues([], [lockWith({ phone: acceptedField() })], [])).toEqual([])
	})
})

describe("staleChecks", () => {
	const place = {
		kind: "disagreement" as const,
		keyId: 12,
		unitId: "org:999999999",
		field: "phone",
		fingerprint: RULED,
	}
	const live = [place]

	it("passes a check of the value the lock holds now", () => {
		expect(staleChecks({ checks: [check()] }, live)).toEqual([])
	})

	it("gives a check whose place no longer occurs, with no new fingerprint", () => {
		expect(staleChecks({ checks: [check()] }, [])).toEqual([{ entry: 1, check: check() }])
	})

	it("gives a check of another value than the lock holds now, with the new fingerprint", () => {
		const later = valueFingerprint("phone", "62 00 00 02")
		const old = check({ fingerprint: later })
		expect(staleChecks({ checks: [old] }, live)).toEqual([{ entry: 1, check: old, now: RULED }])
	})

	it("holds a place that occurs twice to every value there, so one changed copy goes red", () => {
		const later = valueFingerprint("phone", "62 00 00 02")
		const twice = [...live, { ...place, fingerprint: later }]
		expect(staleChecks({ checks: [check()] }, twice)).toEqual([
			{ entry: 1, check: check(), now: later },
		])
		const twiceTheOtherWay = [{ ...place, fingerprint: later }, ...live]
		expect(staleChecks({ checks: [check()] }, twiceTheOtherWay)).toEqual([
			{ entry: 1, check: check(), now: later },
		])
		expect(staleChecks({ checks: [check()] }, [...live, ...live])).toEqual([])
	})

	it("holds a proposal and every ruling to the value it was ruled on, and counts entries from 1", () => {
		const proposal = check({
			by: "proposed",
			ruling: "keyStale",
			fingerprint: valueFingerprint("phone", "1"),
		})
		const { keyId: _keyId, ...sampled } = check({ kind: "sample", ruling: "right" })
		expect(staleChecks({ checks: [check(), proposal, sampled] }, live)).toEqual([
			{ entry: 2, check: proposal, now: RULED },
			{ entry: 3, check: sampled },
		])
	})
})

describe("checksAgree", () => {
	it("passes when every pipeline wrong ruling of mine is listed, and nothing else is", () => {
		expect(checksAgree({ checks: [check()] }, { entries: [entry()] })).toEqual([])
	})

	it("names a pipeline wrong ruling of mine that the list lacks", () => {
		expect(checksAgree({ checks: [check()] }, { entries: [] })).toEqual([
			"pilot-checks.json rules disagreement with key row 12, unit org:999999999, field phone pipeline wrong, and known-wrong.json does not list it",
		])
	})

	it("names a listed value with no pipeline wrong ruling of mine, a proposal included", () => {
		const problem =
			"known-wrong.json lists disagreement with key row 12, unit org:999999999, field phone, and pilot-checks.json has no pipeline wrong ruling of mine for it"
		expect(checksAgree({ checks: [] }, { entries: [entry()] })).toEqual([problem])
		expect(checksAgree({ checks: [check({ by: "proposed" })] }, { entries: [entry()] })).toEqual([
			problem,
		])
		expect(checksAgree({ checks: [check({ ruling: "right" })] }, { entries: [entry()] })).toEqual([
			problem,
		])
	})

	it("ignores a proposal and a ruling other than pipeline wrong when the list lacks them", () => {
		const checks = [check({ by: "proposed" }), check({ keyId: 13, ruling: "keyStale" })]
		expect(checksAgree({ checks }, { entries: [] })).toEqual([])
	})

	it("names a sample by unit and field", () => {
		const { keyId: _keyId, ...mine } = check({ kind: "sample" })
		expect(checksAgree({ checks: [mine] }, { entries: [] })).toEqual([
			"pilot-checks.json rules sample, unit org:999999999, field phone pipeline wrong, and known-wrong.json does not list it",
		])
	})
})

describe("keyIsWrong", () => {
	it("lets a value pass that I ruled key stale or right, never a proposal or unclear", () => {
		const w = { keyId: 12, unitId: "org:999999999", field: "phone" as const, fingerprint: RULED }
		expect(keyIsWrong({ checks: [check({ ruling: "keyStale" })] }, w)).toBe(true)
		expect(keyIsWrong({ checks: [check({ ruling: "right" })] }, w)).toBe(true)
		expect(keyIsWrong({ checks: [check({ ruling: "keyStale", by: "proposed" })] }, w)).toBe(false)
		expect(keyIsWrong({ checks: [check({ ruling: "unclear" })] }, w)).toBe(false)
	})

	it("holds for the value I ruled on only, never for a value the lock holds later", () => {
		const later = {
			keyId: 12,
			unitId: "org:999999999",
			field: "phone" as const,
			fingerprint: valueFingerprint("phone", "62 00 00 02"),
		}
		expect(keyIsWrong({ checks: [check({ ruling: "keyStale" })] }, later)).toBe(false)
		expect(keyIsWrong({ checks: [check({ ruling: "right" })] }, later)).toBe(false)
	})
})
