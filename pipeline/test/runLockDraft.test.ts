import { mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { describe, expect, it, vi } from "vitest"

// A draft and a takeover guard that cannot be removed, as when a virus scan holds a new file on
// Windows: a hard link shares the hold with its draft. noLinks: a drive that takes no hard links.
const drive = vi.hoisted(() => ({ noLinks: false }))
vi.mock("node:fs", async (original) => {
	const fs = await original<typeof import("node:fs")>()
	return {
		...fs,
		linkSync: (from: string, to: string) => {
			if (drive.noLinks)
				throw Object.assign(new Error(`ENOTSUP: link ${from}`), { code: "ENOTSUP" })
			fs.linkSync(from, to)
		},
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
		const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
		const held = holdCache(dir, () => false)
		expect(readFileSync(join(dir, "run.lock"), "utf8")).toMatch(new RegExp(`^${process.pid} `))
		expect(readdirSync(dir)).toContain("run.lock.takeover")
		expect(warn).toHaveBeenCalledWith(
			"pages/run.lock.takeover could not be removed: delete it if no discover, fetch, extract or verify is running"
		)
		warn.mockRestore()
		held.release()
	})

	it("names the folder and the need for hard links, never a machine path, on a drive without them", () => {
		const dir = pagesDir()
		drive.noLinks = true
		try {
			expect(() => holdCache(dir)).toThrow(
				"could not make pages/run.lock (ENOTSUP): the cache must sit on a drive that takes hard links, such as NTFS, ext4 or APFS"
			)
		} finally {
			drive.noLinks = false
		}
	})
})
