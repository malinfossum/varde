import { mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { afterEach, describe, expect, it, vi } from "vitest"

// A draft and a takeover guard that cannot be removed, as when a virus scan holds a new file on
// Windows: a hard link shares the hold with its draft. linkFails: the code each of the next links
// fails with, in turn. draftFails: the code the draft's write fails with. lockFails: the code each
// of the next removes of run.lock fails with, in turn.
const drive = vi.hoisted(() => ({
	linkFails: [] as string[],
	draftFails: undefined as string | undefined,
	lockFails: [] as string[],
}))
vi.mock("node:fs", async (original) => {
	const fs = await original<typeof import("node:fs")>()
	return {
		...fs,
		linkSync: (from: string, to: string) => {
			const code = drive.linkFails.shift()
			if (code !== undefined) throw Object.assign(new Error(`${code}: link ${from}`), { code })
			fs.linkSync(from, to)
		},
		writeFileSync: (...args: Parameters<typeof fs.writeFileSync>) => {
			const path = String(args[0])
			if (drive.draftFails !== undefined && path.endsWith(".draft"))
				throw Object.assign(new Error(`${drive.draftFails}: open ${path}`), {
					code: drive.draftFails,
				})
			fs.writeFileSync(...args)
		},
		rmSync: (path: string, options?: Parameters<typeof fs.rmSync>[1]) => {
			const name = String(path)
			const code = name.endsWith("run.lock") ? drive.lockFails.shift() : undefined
			if (code !== undefined) throw Object.assign(new Error(`${code}: unlink ${name}`), { code })
			if (name.endsWith(".draft") || name.endsWith("run.lock.takeover")) {
				throw Object.assign(new Error("held by another process"), { code: "EPERM" })
			}
			fs.rmSync(path, options)
		},
	}
})

const { CacheLockError, holdCache } = await import("../src/io/runLock.ts")

afterEach(() => {
	drive.linkFails = []
	drive.draftFails = undefined
	drive.lockFails = []
})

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
		for (const code of ["ENOTSUP", "EOPNOTSUPP", "EISDIR", "EINVAL", "ENOSYS"]) {
			drive.linkFails = [code]
			const take = () => holdCache(pagesDir())
			expect(take).toThrow(CacheLockError)
			drive.linkFails = [code]
			expect(take).toThrow(
				`could not make pages/run.lock (${code}): the cache must sit on a drive that takes hard links, such as NTFS, ext4 or APFS`
			)
		}
	})

	it("names the folder and the code only for a link failure that says nothing of hard links", () => {
		drive.linkFails = ["EIO"]
		expect(() => holdCache(pagesDir())).toThrow(CacheLockError)
		drive.linkFails = ["EIO"]
		expect(() => holdCache(pagesDir())).toThrow(/^could not make pages\/run\.lock \(EIO\)$/)
	})

	it("names the folder and the code only, never a machine path, when the draft cannot be written", () => {
		drive.draftFails = "ENOSPC"
		expect(() => holdCache(pagesDir())).toThrow(CacheLockError)
		expect(() => holdCache(pagesDir())).toThrow(
			/^could not write a draft of pages\/run\.lock \(ENOSPC\)$/
		)
	})

	it("waits out a stale lock a virus scan holds for a moment, and takes it over", () => {
		const dir = pagesDir()
		writeFileSync(join(dir, "run.lock"), "4242\n")
		drive.lockFails = ["EBUSY", "EPERM"]
		const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
		const held = holdCache(dir, () => false)
		expect(readFileSync(join(dir, "run.lock"), "utf8")).toMatch(new RegExp(`^${process.pid} `))
		warn.mockRestore()
		held.release()
	})

	it("names a stale lock that stays held, as one to delete", () => {
		const dir = pagesDir()
		writeFileSync(join(dir, "run.lock"), "4242\n")
		drive.lockFails = Array(5).fill("EBUSY")
		const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
		expect(() => holdCache(dir, () => false)).toThrow(
			"another discover, fetch, extract or verify is running on this cache: pages/run.lock holds its process id. If none is running, delete that file and start again"
		)
		warn.mockRestore()
	})
})

describe("holdCache on a platform", () => {
	const platform = process.platform
	const on = (name: NodeJS.Platform) => Object.defineProperty(process, "platform", { value: name })
	afterEach(() => on(platform))

	it("waits out a link that a virus scan holds on Windows, whatever code it gives", () => {
		on("win32")
		for (const code of ["EPERM", "EBUSY", "EACCES"]) {
			drive.linkFails = [code, code]
			const dir = pagesDir()
			const held = holdCache(dir)
			expect(readFileSync(join(dir, "run.lock"), "utf8")).toMatch(new RegExp(`^${process.pid} `))
			held.release()
		}
	})

	it("gives up on a link Windows still holds after a few waits, with no hard-link advice", () => {
		on("win32")
		drive.linkFails = Array(5).fill("EBUSY")
		expect(() => holdCache(pagesDir())).toThrow(/^could not make pages\/run\.lock \(EBUSY\)$/)
		drive.linkFails = Array(5).fill("EPERM")
		expect(() => holdCache(pagesDir())).toThrow(/^could not make pages\/run\.lock \(EPERM\)$/)
	})

	it("reads EPERM off Windows as a drive without hard links, and never waits for it", () => {
		on("linux")
		drive.linkFails = ["EPERM"]
		expect(() => holdCache(pagesDir())).toThrow(
			"could not make pages/run.lock (EPERM): the cache must sit on a drive that takes hard links, such as NTFS, ext4 or APFS"
		)
		expect(drive.linkFails).toEqual([])
		drive.linkFails = ["EBUSY"]
		expect(() => holdCache(pagesDir())).toThrow(/^could not make pages\/run\.lock \(EBUSY\)$/)
	})
})
