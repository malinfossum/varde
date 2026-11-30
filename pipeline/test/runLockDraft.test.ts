import { mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { describe, expect, it, vi } from "vitest"

// A draft and a takeover guard that cannot be removed, as when a virus scan holds a new file on
// Windows: a hard link shares the hold with its draft.
vi.mock("node:fs", async (original) => {
	const fs = await original<typeof import("node:fs")>()
	return {
		...fs,
		rmSync: (path: string, options?: Parameters<typeof fs.rmSync>[1]) => {
			const name = String(path)
			if (name.endsWith(".draft") || name.endsWith("run.lock.takeover")) {
				throw Object.assign(new Error("held by another process"), { code: "EPERM" })
			}
			fs.rmSync(path, options)
		},
	}
})

const { holdCache } = await import("../src/io/runLock.ts")

function pagesDir(): string {
	const dir = join(mkdtempSync(join(tmpdir(), "varde-runlock-")), "pages")
	mkdirSync(dir, { recursive: true })
	return dir
}

describe("holdCache with files that will not go", () => {
	it("still holds the lock it made, and leaves the draft behind", () => {
		const dir = pagesDir()
		const held = holdCache(dir)
		expect(readFileSync(join(dir, "run.lock"), "utf8")).toMatch(new RegExp(`^${process.pid} `))
		expect(readdirSync(dir).filter((f) => f.endsWith(".draft"))).toHaveLength(1)
		held.release()
	})

	it("still holds the lock it took over, and leaves the guard for the next takeover to name", () => {
		const dir = pagesDir()
		writeFileSync(join(dir, "run.lock"), "4242\n")
		const held = holdCache(dir, () => false)
		expect(readFileSync(join(dir, "run.lock"), "utf8")).toMatch(new RegExp(`^${process.pid} `))
		expect(readdirSync(dir)).toContain("run.lock.takeover")
		held.release()
	})
})
