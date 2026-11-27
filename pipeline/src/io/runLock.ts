import { randomUUID } from "node:crypto"
import {
	closeSync,
	mkdirSync,
	openSync,
	readFileSync,
	rmSync,
	statSync,
	writeFileSync,
} from "node:fs"
import { basename, join } from "node:path"

export const RUN_LOCK = "run.lock"
// Held for the few steps of a takeover, so only one process removes a stale lock.
export const TAKEOVER = `${RUN_LOCK}.takeover`

// The message names the lock file by its folder only, never a machine path: Actions logs are public.
// An empty lock gets its own advice: its process is writing it, so deleting it by hand could let
// a second process in, and one a crash left is taken over by itself.
export class CacheBusyError extends Error {
	constructor(dir: string, file = RUN_LOCK, empty = false) {
		super(
			empty
				? `${basename(dir)}/${file} is empty: another discover, fetch, extract or verify is starting. Try again in a few seconds: one a crash left is taken over after 10 seconds`
				: `another discover, fetch, extract or verify is running on this cache: ${basename(dir)}/${file} holds its process id. If none is running, delete that file and start again`
		)
		this.name = "CacheBusyError"
	}
}

// Signal 0 checks that a process exists and sends nothing. EPERM means it exists but is not mine.
export function pidAlive(pid: number): boolean {
	try {
		process.kill(pid, 0)
		return true
	} catch (err) {
		return (err as { code?: string }).code === "EPERM"
	}
}

function readText(path: string): string | undefined {
	try {
		return readFileSync(path, "utf8")
	} catch {
		return undefined
	}
}

// The process id is the text's first word; the token of the hold follows it.
function pidIn(text: string | undefined): number | undefined {
	const t = text?.trim().split(/\s+/)[0] ?? ""
	return /^\d{1,10}$/.test(t) && Number(t) > 0 ? Number(t) : undefined
}

// An empty lock lives for the few steps between its creation and its text. Older than this, a
// crash left it. One I cannot read the age of is gone already, so it is not young either, and nor
// is one whose time lies ahead of the clock (a clock set back): it would never age.
const EMPTY_MS = 10_000
function young(path: string): boolean {
	try {
		const age = Date.now() - statSync(path).mtimeMs
		return age >= 0 && age <= EMPTY_MS
	} catch {
		return false
	}
}

// A young empty lock: its process is writing it.
function refuseEmpty(dir: string, path: string, text: string | undefined): void {
	if (text === "" && young(path)) throw new CacheBusyError(dir, RUN_LOCK, true)
}

// On Windows a removed file can linger for a moment while another process still reads it, and
// "wx" then fails with EPERM. A few short waits let it go; an EPERM that stays is a real one.
const EPERM_TRIES = 5
const pause = (ms: number) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms)

// The "wx" flag creates the file only when it does not exist yet, in one step. undefined: it
// exists. The text, which this gives back, is my process id and a token of this hold, so a later
// process that gets the same id from the system never writes the text of the stale lock it takes
// over.
function create(path: string): string | undefined {
	let fd: number | undefined
	for (let tries = 1; fd === undefined; tries++) {
		try {
			fd = openSync(path, "wx")
		} catch (err) {
			const code = (err as { code?: string }).code
			if (code === "EEXIST") return undefined
			if (code !== "EPERM" || process.platform !== "win32" || tries === EPERM_TRIES) throw err
			pause(20)
		}
	}
	const text = `${process.pid} ${randomUUID()}\n`
	try {
		writeFileSync(fd, text)
	} finally {
		closeSync(fd)
	}
	return text
}

// Takes over the stale lock whose text I read, and gives back the text of mine. Two processes can
// find one lock stale at once, and a remove followed by a create lets the slower one delete the
// lock the faster one just made. Moving the lock aside to look at it first is no cure: while it is
// away, a third process finds the place free and holds the cache beside the one whose lock is
// moved. So a takeover holds the guard file, and only its holder removes a lock, after it reads
// the same stale text again. A guard a crash left in those few steps stays until I delete it, as
// its message says: clearing it by its age is a remove followed by a create again.
function takeOver(dir: string, path: string, stale: string | undefined): string {
	const guard = join(dir, TAKEOVER)
	if (create(guard) === undefined) throw new CacheBusyError(dir, TAKEOVER)
	try {
		const now = readText(path)
		// The same empty text can be a new process's lock, made since I read the old one.
		refuseEmpty(dir, path, now)
		if (now !== undefined && now !== stale) throw new CacheBusyError(dir)
		if (now !== undefined) rmSync(path, { force: true })
		// A process that found the place free in between holds it now.
		const mine = create(path)
		if (mine === undefined) throw new CacheBusyError(dir)
		return mine
	} finally {
		rmSync(guard, { force: true })
	}
}

// One process per cache. Two fetch runs in two terminal tabs would interleave the journal and
// both write manifest.json at the end, so each stage holds run.lock in the cache folder while it
// runs. A lock whose process is gone (a closed tab, a crash) is taken over, and so is one with no
// process id I can read. An empty one is still being written, unless it is past its age.
export function holdCache(
	dir: string,
	isAlive: (pid: number) => boolean = pidAlive
): { release: () => void } {
	mkdirSync(dir, { recursive: true })
	const path = join(dir, RUN_LOCK)
	let mine = create(path)
	if (mine === undefined) {
		const text = readText(path)
		// Empty: its process has made it and not yet written its id, unless a crash left it.
		refuseEmpty(dir, path, text)
		const pid = pidIn(text)
		if (pid !== undefined && isAlive(pid)) throw new CacheBusyError(dir)
		mine = takeOver(dir, path, text)
	}
	const text = mine
	let released = false
	return {
		// Only the lock this hold wrote: never one another process holds now.
		release: () => {
			if (released) return
			released = true
			if (readText(path) === text) rmSync(path, { force: true })
		},
	}
}
