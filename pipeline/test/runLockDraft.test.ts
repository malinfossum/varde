import { mkdirSync, mkdtempSync, readdirSync, readFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { describe, expect, it, vi } from "vitest"

// A draft that cannot be removed, as when a virus scan holds the new file on Windows.
vi.mock("node:fs", async (original) => {
	const fs = await original<typeof import("node:fs")>()
	return {
		...fs,
		rmSync: (path: string, options?: Parameters<typeof fs.rmSync>[1]) => {
			if (String(path).endsWith(".draft")) {
				throw Object.assign(new Error("held by another process"), { code: "EPERM" })
			}
			fs.rmSync(path, options)
		},
	}
})

const { holdCache } = await import("../src/io/runLock.ts")

describe("holdCache with a draft that will not go", () => {
	it("still holds the lock it made, and leaves the draft behind", () => {
		const dir = join(mkdtempSync(join(tmpdir(), "varde-runlock-")), "pages")
		mkdirSync(dir, { recursive: true })
		const held = holdCache(dir)
		expect(readFileSync(join(dir, "run.lock"), "utf8")).toMatch(new RegExp(`^${process.pid} `))
		expect(readdirSync(dir).filter((f) => f.endsWith(".draft"))).toHaveLength(1)
		held.release()
	})
})
