import { closeSync, mkdirSync, openSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { basename, join } from "node:path"

export const RUN_LOCK = "run.lock"
// Held for the few steps of a takeover, so only one process removes a stale lock.
export const TAKEOVER = `${RUN_LOCK}.takeover`

// The message names the lock file by its folder only, never a machine path: Actions logs are public.
export class CacheBusyError extends Error {
	constructor(dir: string, file = RUN_LOCK) {
		super(
			`another discover, fetch, extract or verify is running on this cache: ${basename(dir)}/${file} holds its process id. If none is running, delete that file and start again`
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

function pidIn(text: string | undefined): number | undefined {
	const t = text?.trim() ?? ""
	return /^\d{1,10}$/.test(t) && Number(t) > 0 ? Number(t) : undefined
}

// The "wx" flag creates the file only when it does not exist yet, in one step. false: it exists.
function create(path: string, text = `${process.pid}\n`): boolean {
	let fd: number
	try {
		fd = openSync(path, "wx")
	} catch (err) {
		if ((err as { code?: string }).code === "EEXIST") return false
		throw err
	}
	writeFileSync(fd, text)
	closeSync(fd)
	return true
}

// Takes over the stale lock whose text I read. Two processes can find one lock stale at once,
// and a remove followed by a create lets the slower one delete the lock the faster one just made.
// Moving the lock aside to look at it first is no cure: while it is away, a third process finds
// the place free and holds the cache beside the one whose lock is moved. So a takeover holds the
// guard file, and only its holder removes a lock, after it reads the same stale text again. A
// guard left by a crash in those few steps stays until I delete it, as its message says.
function takeOver(dir: string, path: string, stale: string | undefined): void {
	const guard = join(dir, TAKEOVER)
	if (!create(guard)) throw new CacheBusyError(dir, TAKEOVER)
	try {
		const now = readText(path)
		if (now !== undefined && now !== stale) throw new CacheBusyError(dir)
		if (now !== undefined) rmSync(path, { force: true })
		// A process that found the place free in between holds it now.
		if (!create(path)) throw new CacheBusyError(dir)
	} finally {
		rmSync(guard, { force: true })
	}
}

// One process per cache. Two fetch runs in two terminal tabs would interleave the journal and
// both write manifest.json at the end, so each stage holds run.lock in the cache folder while it
// runs. A lock whose process is gone (a closed tab, a crash) is taken over, and so is one with no
// process id I can read.
export function holdCache(
	dir: string,
	isAlive: (pid: number) => boolean = pidAlive
): { release: () => void } {
	mkdirSync(dir, { recursive: true })
	const path = join(dir, RUN_LOCK)
	if (!create(path)) {
		const text = readText(path)
		// Empty: its process has made it and not yet written its id.
		if (text === "") throw new CacheBusyError(dir)
		const pid = pidIn(text)
		if (pid !== undefined && isAlive(pid)) throw new CacheBusyError(dir)
		takeOver(dir, path, text)
	}
	let released = false
	return {
		release: () => {
			if (released) return
			released = true
			rmSync(path, { force: true })
		},
	}
}
