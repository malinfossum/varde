import { mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { afterEach, describe, expect, it, vi } from "vitest"

// A draft and a takeover guard that cannot be removed, as when a virus scan holds a new file on
// Windows: a hard link shares the hold with its draft. Each list holds the codes the next calls
// fail with, in turn: links, draft writes, and removes of run.lock.
const drive = vi.hoisted(() => ({
	fails: { link: [] as string[], draft: [] as string[], lockRm: [] as string[] },
}))
const failure = (code: string, what: string) =>
	Object.assign(new Error(`${code}: ${what}`), { code })
vi.mock("node:fs", async (original) => {
	const fs = await original<typeof import("node:fs")>()
	return {
		...fs,
		linkSync: (from: string, to: string) => {
			const code = drive.fails.link.shift()
			if (code !== undefined) throw failure(code, `link ${from}`)
			fs.linkSync(from, to)
		},
		writeFileSync: (...args: Parameters<typeof fs.writeFileSync>) => {
			const path = String(args[0])
			const code = path.endsWith(".draft") ? drive.fails.draft.shift() : undefined
			if (code !== undefined) throw failure(code, `open ${path}`)
			fs.writeFileSync(...args)
		},
		rmSync: (path: string, options?: Parameters<typeof fs.rmSync>[1]) => {
			const name = String(path)
			const code = name.endsWith("run.lock") ? drive.fails.lockRm.shift() : undefined
			if (code !== undefined) throw failure(code, `unlink ${name}`)
			if (name.endsWith(".draft") || name.endsWith("run.lock.takeover"))
				throw failure("EPERM", `unlink ${name}`)
			fs.rmSync(path, options)
		},
	}
})
// The waits between tries count, not their length.
vi.mock("../src/io/files.ts", async (original) => ({
	...(await original<typeof import("../src/io/files.ts")>()),
	pause: () => {},
}))

const { CacheLockError, holdCache } = await import("../src/io/runLock.ts")

const HARD_LINK_ADVICE =
	"the cache must sit on a drive that takes hard links, such as NTFS, ext4 or APFS"

afterEach(() => {
	drive.fails = { link: [], draft: [], lockRm: [] }
	vi.restoreAllMocks()
})

function pagesDir(): string {
	const dir = join(mkdtempSync(join(tmpdir(), "varde-runlock-")), "pages")
	mkdirSync(dir, { recursive: true })
	return dir
}

function expectMine(dir: string): void {
	expect(readFileSync(join(dir, "run.lock"), "utf8")).toMatch(new RegExp(`^${process.pid} `))
}

// The message of the CacheLockError take throws, so a stage prints it.
function lockMessage(take: () => unknown): string {
	try {
		take()
	} catch (err) {
		expect(err).toBeInstanceOf(CacheLockError)
		return (err as Error).message
	}
	throw new Error("holdCache did not throw")
}

// A stale lock with no live process behind it, and the warnings its takeover gives kept quiet.
function staleLock(): string {
	const dir = pagesDir()
	writeFileSync(join(dir, "run.lock"), "4242\n")
	vi.spyOn(console, "warn").mockImplementation(() => {})
	return dir
}

describe("holdCache with files that will not go", () => {
	it("still holds the lock it made, and leaves the draft behind", () => {
		const dir = pagesDir()
		const held = holdCache(dir)
		expectMine(dir)
		expect(readdirSync(dir).filter((f) => f.endsWith(".draft"))).toHaveLength(1)
		held.release()
	})

	it("still holds the lock it took over, and leaves the guard for the next takeover to name", () => {
		const dir = staleLock()
		const held = holdCache(dir, () => false)
		expectMine(dir)
		expect(readdirSync(dir)).toContain("run.lock.takeover")
		expect(console.warn).toHaveBeenCalledWith(
			"pages/run.lock.takeover could not be removed: delete it if no discover, fetch, extract or verify is running"
		)
		held.release()
	})

	it("names the folder and the need for hard links, never a machine path, on a drive without them", () => {
		for (const code of ["ENOTSUP", "EOPNOTSUPP", "EISDIR", "EINVAL", "ENOSYS"]) {
			drive.fails.link = [code]
			expect(lockMessage(() => holdCache(pagesDir()))).toBe(
				`could not make pages/run.lock (${code}): ${HARD_LINK_ADVICE}`
			)
		}
	})

	it("names the folder and the code only for a link failure that says nothing of hard links", () => {
		drive.fails.link = ["EIO"]
		expect(lockMessage(() => holdCache(pagesDir()))).toBe("could not make pages/run.lock (EIO)")
	})

	it("names the folder and the code only, never a machine path, when the draft cannot be written", () => {
		drive.fails.draft = ["ENOSPC"]
		expect(lockMessage(() => holdCache(pagesDir()))).toBe(
			"could not write a draft of pages/run.lock (ENOSPC)"
		)
	})

	it("waits out a stale lock a virus scan holds for a moment, and takes it over", () => {
		const dir = staleLock()
		drive.fails.lockRm = ["EBUSY", "EPERM"]
		const held = holdCache(dir, () => false)
		expectMine(dir)
		held.release()
	})

	it("names a stale lock that stays held as left by a process that is gone", () => {
		const dir = staleLock()
		drive.fails.lockRm = Array(5).fill("EBUSY")
		expect(lockMessage(() => holdCache(dir, () => false))).toBe(
			"pages/run.lock is left by a process that is gone, and could not be removed: delete it and start again"
		)
	})
})

describe("holdCache on a platform", () => {
	const platform = process.platform
	const on = (name: NodeJS.Platform) => Object.defineProperty(process, "platform", { value: name })
	afterEach(() => on(platform))

	it("waits out a link that a virus scan holds on Windows, whatever code it gives", () => {
		on("win32")
		for (const code of ["EPERM", "EBUSY", "EACCES"]) {
			drive.fails.link = [code, code]
			const dir = pagesDir()
			const held = holdCache(dir)
			expectMine(dir)
			held.release()
		}
	})

	it("gives up on a link Windows still holds after a few waits, with no hard-link advice", () => {
		on("win32")
		for (const code of ["EBUSY", "EPERM"]) {
			drive.fails.link = Array(5).fill(code)
			expect(lockMessage(() => holdCache(pagesDir()))).toBe(
				`could not make pages/run.lock (${code})`
			)
		}
	})

	it("reads EPERM off Windows as a drive without hard links, and never waits for it", () => {
		on("linux")
		drive.fails.link = ["EPERM"]
		expect(lockMessage(() => holdCache(pagesDir()))).toBe(
			`could not make pages/run.lock (EPERM): ${HARD_LINK_ADVICE}`
		)
		expect(drive.fails.link).toEqual([])
		drive.fails.link = ["EBUSY"]
		expect(lockMessage(() => holdCache(pagesDir()))).toBe("could not make pages/run.lock (EBUSY)")
	})
})
