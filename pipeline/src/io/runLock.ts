import { randomUUID } from "node:crypto"
import { linkSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { basename, join } from "node:path"
import { pause, RETRYABLE } from "./files.ts"

export const RUN_LOCK = "run.lock"
// Held for the few steps of a takeover, so only one process removes a stale lock.
const TAKEOVER = `${RUN_LOCK}.takeover`

// Every error holdCache throws on purpose, so each stage prints its message. The message names
// the lock file by its folder only, never a machine path: Actions logs are public.
export class CacheLockError extends Error {
	constructor(message: string) {
		super(message)
		this.name = "CacheLockError"
	}
}

export class CacheBusyError extends CacheLockError {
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
		return codeOf(err) === "EPERM"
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

// On Windows a removed file can linger for a moment while another process still reads it, and a
// new file of its name then fails with EPERM. A virus scan that holds the draft makes its link fail
// with EBUSY or EACCES. A few short waits let it go (RETRYABLE in files.ts names the three codes);
// a failure that stays is a real one.
const HELD_TRIES = 5
const HARD_LINK_ADVICE =
	"the cache must sit on a drive that takes hard links, such as NTFS, ext4 or APFS"

// The link failures that mean the drive takes no hard links: ENOTSUP and EOPNOTSUPP, EISDIR (FAT
// and exFAT on Windows), EINVAL, ENOSYS (a FUSE mount with no link), and EPERM off Windows (vfat on
// Linux). On Windows EPERM is a file held too long.
const NO_LINK_CODES = ["ENOTSUP", "EOPNOTSUPP", "EISDIR", "EINVAL", "ENOSYS"]
function noHardLinks(code: string): boolean {
	return NO_LINK_CODES.includes(code) || (code === "EPERM" && process.platform !== "win32")
}

// An error's code, never its message: the message holds a machine path, and Actions logs are public.
function codeOf(err: unknown): string {
	return (err as { code?: string }).code ?? "no code"
}

// A lock is born whole: its text goes into a draft file of its own first, and a hard link then
// gives the draft the lock's name in one step, which fails when the name is taken. So no process
// ever reads a lock that is empty or half written. undefined: the name is taken. The text, which
// this gives back, is my process id and a token of this hold, so a later process that gets the
// same id from the system never writes the text of the stale lock it takes over. The draft never
// ends in .tmp: the page cache's purge removes those, and could take one from under me.
function create(dir: string, name: string): string | undefined {
	const text = `${process.pid} ${randomUUID()}\n`
	const draft = join(dir, `${name}.${randomUUID()}.draft`)
	const shown = `${basename(dir)}/${name}`
	try {
		writeFileSync(draft, text, { flag: "wx" })
	} catch (err) {
		removeOrLeave(draft)
		throw new CacheLockError(`could not write a draft of ${shown} (${codeOf(err)})`)
	}
	try {
		for (let tries = 1; ; tries++) {
			try {
				linkSync(draft, join(dir, name))
				return text
			} catch (err) {
				const code = codeOf(err)
				if (code === "EEXIST") return undefined
				const held = process.platform === "win32" && RETRYABLE.has(code)
				if (!held || tries === HELD_TRIES)
					throw new CacheLockError(
						`could not make ${shown} (${code})${noHardLinks(code) ? `: ${HARD_LINK_ADVICE}` : ""}`
					)
				pause(20)
			}
		}
	} finally {
		removeOrLeave(draft)
	}
}

// A virus scan on Windows can hold a new file for a moment, and a hard link shares the hold with
// its draft. So a file I am done with is removed with a few tries, and then let go: a remove that
// fails must never hide a lock I took. A leftover draft does no harm. A leftover guard makes the
// next takeover refuse with its name, and a leftover lock of mine is taken over once I am gone;
// both are named on the way out, so the refusal later has a cause. false: it was left.
function removeOrLeave(path: string): boolean {
	for (let tries = 1; tries <= HELD_TRIES; tries++) {
		try {
			rmSync(path, { force: true })
			return true
		} catch {
			if (tries < HELD_TRIES) pause(20)
		}
	}
	return false
}

// The folder and file only, never a machine path, as CacheBusyError does.
function removeOrWarn(dir: string, file: string): void {
	if (!removeOrLeave(join(dir, file)))
		console.warn(
			`${basename(dir)}/${file} could not be removed: delete it if no discover, fetch, extract or verify is running`
		)
}

// Takes over the stale lock whose text I read, and gives back the text of mine. Two processes can
// find one lock stale at once, and a remove followed by a create lets the slower one delete the
// lock the faster one just made. Moving the lock aside to look at it first is no cure: while it is
// away, a third process finds the place free and holds the cache beside the one whose lock is
// moved. So a takeover holds the guard file, and only its holder removes a lock, after it reads
// the same stale text again. A guard a crash left in those few steps stays until I delete it, as
// its message says: clearing it by its age is a remove followed by a create again.
function takeOver(dir: string, path: string, stale: string | undefined): string {
	if (create(dir, TAKEOVER) === undefined) throw new CacheBusyError(dir, TAKEOVER)
	try {
		// Every hold writes a text of its own, so the same text is the same stale lock.
		const now = readText(path)
		if (now !== undefined) {
			if (now !== stale) throw new CacheBusyError(dir)
			// A virus scan can hold the stale lock for a moment, so the remove takes a few tries.
			if (!removeOrLeave(path))
				throw new CacheLockError(
					`${basename(dir)}/${RUN_LOCK} is left by a process that is gone, and could not be removed: delete it and start again`
				)
		}
		// A process that found the place free in between holds it now.
		const mine = create(dir, RUN_LOCK)
		if (mine === undefined) throw new CacheBusyError(dir)
		return mine
	} finally {
		removeOrWarn(dir, TAKEOVER)
	}
}

// One process per cache. Two fetch runs in two terminal tabs would interleave the journal and
// both write manifest.json at the end, so each stage holds run.lock in the cache folder while it
// runs. A lock whose process is gone (a closed tab, a crash) is taken over, and so is one with no
// process id I can read: an empty one included, since a lock is never empty while it is made.
export function holdCache(
	dir: string,
	isAlive: (pid: number) => boolean = pidAlive
): { release: () => void } {
	mkdirSync(dir, { recursive: true })
	const path = join(dir, RUN_LOCK)
	let mine = create(dir, RUN_LOCK)
	if (mine === undefined) {
		const text = readText(path)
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
			if (readText(path) === text) removeOrWarn(dir, RUN_LOCK)
		},
	}
}
