import { randomUUID } from "node:crypto"
import {
	closeSync,
	mkdirSync,
	openSync,
	readFileSync,
	renameSync,
	rmSync,
	writeFileSync,
} from "node:fs"
import { basename, join } from "node:path"

export const RUN_LOCK = "run.lock"

// The message names the lock file by its folder only, never a machine path: Actions logs are public.
export class CacheBusyError extends Error {
	constructor(dir: string) {
		super(
			`another discover, fetch, extract or verify is running on this cache: ${basename(dir)}/${RUN_LOCK} holds its process id. If none is running, delete that file and start again`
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

// Takes over the stale lock whose text I read. Two processes can find one lock stale at once, and
// a remove followed by a create lets the slower one delete the lock the faster one just made. A
// rename is one step, so the lock moves aside under a name of my own first, and then I look at
// what moved: the stale text is removed and the place is mine to try; anything else is another
// process's new lock, which goes back unless a third process took the place in the meantime.
function takeOver(path: string, stale: string | undefined): boolean {
	const aside = `${path}.stale-${process.pid}-${randomUUID()}`
	try {
		renameSync(path, aside)
	} catch (err) {
		// Gone already: another process removed it, so the place is free to try.
		if ((err as { code?: string }).code === "ENOENT") return create(path)
		throw err
	}
	const moved = readText(aside)
	if (moved !== stale) {
		if (moved !== undefined) create(path, moved)
		rmSync(aside, { force: true })
		return false
	}
	rmSync(aside, { force: true })
	return create(path)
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
		const pid = pidIn(text)
		if (pid !== undefined && isAlive(pid)) throw new CacheBusyError(dir)
		// Another process took it over in between: it is busy after all.
		if (!takeOver(path, text)) throw new CacheBusyError(dir)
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
