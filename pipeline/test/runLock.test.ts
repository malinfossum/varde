import {
	existsSync,
	mkdirSync,
	mkdtempSync,
	readdirSync,
	readFileSync,
	rmSync,
	statSync,
	utimesSync,
	writeFileSync,
} from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import { CacheBusyError, holdCache, pidAlive } from "../src/io/runLock.ts"

// A pages folder inside a fresh temporary folder, so the message names "pages/run.lock".
function pagesDir(): string {
	const dir = join(mkdtempSync(join(tmpdir(), "varde-runlock-")), "pages")
	mkdirSync(dir, { recursive: true })
	return dir
}
const lockOf = (dir: string) => join(dir, "run.lock")
// My process id, then a token of this hold, so a later holder with the same id never writes the same text.
const MINE = new RegExp(`^${process.pid} [0-9a-f-]{36}\\n$`)
// Past the age at which an empty lock or a guard file counts as left by a crash.
const ageOut = (path: string) =>
	utimesSync(path, new Date(Date.now() - 60_000), new Date(Date.now() - 60_000))

describe("holdCache", () => {
	it("writes run.lock with my process id, and removes it on release", () => {
		const dir = pagesDir()
		const held = holdCache(dir)
		expect(readFileSync(lockOf(dir), "utf8")).toMatch(MINE)
		held.release()
		expect(existsSync(lockOf(dir))).toBe(false)
	})

	it("refuses a second fetch on a held cache, and names the lock file", () => {
		const dir = pagesDir()
		const held = holdCache(dir)
		expect(() => holdCache(dir)).toThrow(CacheBusyError)
		expect(() => holdCache(dir)).toThrow("pages/run.lock")
		expect(() => holdCache(dir)).toThrow("another discover, fetch, extract or verify is running")
		held.release()
	})

	it("refuses a lock whose process is alive, and leaves it as it was", () => {
		const dir = pagesDir()
		writeFileSync(lockOf(dir), "4242\n")
		expect(() => holdCache(dir, (pid) => pid === 4242)).toThrow(CacheBusyError)
		expect(readFileSync(lockOf(dir), "utf8")).toBe("4242\n")
	})

	it("takes over a lock whose process is gone", () => {
		const dir = pagesDir()
		writeFileSync(lockOf(dir), "4242\n")
		const held = holdCache(dir, () => false)
		expect(readFileSync(lockOf(dir), "utf8")).toMatch(MINE)
		held.release()
	})

	it("never takes a lock another process took over from the same stale one in between", () => {
		const dir = pagesDir()
		writeFileSync(lockOf(dir), "4242\n")
		// While I check 4242, a second process finds it gone too and takes the lock over first.
		const isAlive = (pid: number) => {
			if (pid === 4242) {
				rmSync(lockOf(dir))
				writeFileSync(lockOf(dir), "5151\n")
				return false
			}
			return pid === 5151
		}
		expect(() => holdCache(dir, isAlive)).toThrow(CacheBusyError)
		expect(readFileSync(lockOf(dir), "utf8")).toBe("5151\n")
		expect(readdirSync(dir)).toEqual(["run.lock"])
	})

	it("never moves a lock another process took over in between, so a third one cannot slip in", () => {
		const dir = pagesDir()
		writeFileSync(lockOf(dir), "4242\n")
		let fileOf5151: bigint | undefined
		const isAlive = (pid: number) => {
			if (pid === 4242) {
				rmSync(lockOf(dir))
				writeFileSync(lockOf(dir), "5151\n")
				fileOf5151 = statSync(lockOf(dir), { bigint: true }).ino
				return false
			}
			return pid === 5151
		}
		expect(() => holdCache(dir, isAlive)).toThrow(CacheBusyError)
		// The same file, never moved aside and put back: while it is away, a third process would
		// find the place free and hold the cache beside 5151.
		expect(statSync(lockOf(dir), { bigint: true }).ino).toBe(fileOf5151)
	})

	it("refuses while another process takes a stale lock over, and names its guard file", () => {
		const dir = pagesDir()
		writeFileSync(lockOf(dir), "4242\n")
		writeFileSync(join(dir, "run.lock.takeover"), "5151\n")
		expect(() => holdCache(dir, () => false)).toThrow("pages/run.lock.takeover")
		expect(readFileSync(lockOf(dir), "utf8")).toBe("4242\n")
		expect(readdirSync(dir).sort()).toEqual(["run.lock", "run.lock.takeover"])
	})

	it("removes its guard file after a takeover", () => {
		const dir = pagesDir()
		writeFileSync(lockOf(dir), "4242\n")
		const held = holdCache(dir, () => false)
		expect(readdirSync(dir)).toEqual(["run.lock"])
		held.release()
	})

	it("refuses an empty lock: its process has made it and not yet written its id", () => {
		const dir = pagesDir()
		writeFileSync(lockOf(dir), "")
		expect(() => holdCache(dir, () => false)).toThrow(CacheBusyError)
		// Not the usual advice: deleting it now would let a second process in.
		expect(() => holdCache(dir, () => false)).toThrow(
			"pages/run.lock is empty: another discover, fetch, extract or verify is starting. Try again in a few seconds: one a crash left is taken over after 10 seconds"
		)
		expect(readFileSync(lockOf(dir), "utf8")).toBe("")
	})

	it("takes over an empty lock its process left behind, once it is past its age", () => {
		const dir = pagesDir()
		writeFileSync(lockOf(dir), "")
		ageOut(lockOf(dir))
		const held = holdCache(dir, () => false)
		expect(readFileSync(lockOf(dir), "utf8")).toMatch(MINE)
		held.release()
	})

	it("takes over an empty lock whose time lies ahead of the clock, which can never age", () => {
		const dir = pagesDir()
		writeFileSync(lockOf(dir), "")
		const ahead = new Date(Date.now() + 3_600_000)
		utimesSync(lockOf(dir), ahead, ahead)
		const held = holdCache(dir, () => false)
		expect(readFileSync(lockOf(dir), "utf8")).toMatch(MINE)
		held.release()
	})

	it("leaves an old guard file for me to delete: clearing it could let two takeovers in", () => {
		const dir = pagesDir()
		writeFileSync(lockOf(dir), "4242\n")
		writeFileSync(join(dir, "run.lock.takeover"), "5151\n")
		ageOut(join(dir, "run.lock.takeover"))
		expect(() => holdCache(dir, () => false)).toThrow("pages/run.lock.takeover")
		expect(readFileSync(join(dir, "run.lock.takeover"), "utf8")).toBe("5151\n")
	})

	it("removes on release only the lock it wrote, never one another process holds now", () => {
		const dir = pagesDir()
		const held = holdCache(dir)
		writeFileSync(lockOf(dir), "5151 another-hold\n")
		held.release()
		expect(readFileSync(lockOf(dir), "utf8")).toBe("5151 another-hold\n")
	})

	it("writes another text for each hold, so a reused process id never looks like the stale lock", () => {
		const dir = pagesDir()
		const first = holdCache(dir)
		const text = readFileSync(lockOf(dir), "utf8")
		first.release()
		const second = holdCache(dir)
		expect(readFileSync(lockOf(dir), "utf8")).not.toBe(text)
		second.release()
	})

	it("takes over a lock it cannot read a process id from", () => {
		const dir = pagesDir()
		writeFileSync(lockOf(dir), "Kari Nordmann")
		const held = holdCache(dir, () => true)
		expect(readFileSync(lockOf(dir), "utf8")).toMatch(MINE)
		held.release()
	})

	it("releases once, and never removes a later holder's lock", () => {
		const dir = pagesDir()
		const first = holdCache(dir)
		first.release()
		const second = holdCache(dir)
		first.release()
		expect(existsSync(lockOf(dir))).toBe(true)
		second.release()
		expect(existsSync(lockOf(dir))).toBe(false)
	})

	it("creates the folder when it does not exist yet", () => {
		const dir = join(mkdtempSync(join(tmpdir(), "varde-runlock-")), "ny", "pages")
		const held = holdCache(dir)
		expect(existsSync(lockOf(dir))).toBe(true)
		held.release()
	})
})

describe("pidAlive", () => {
	it("finds my own process alive", () => {
		expect(pidAlive(process.pid)).toBe(true)
	})
})
