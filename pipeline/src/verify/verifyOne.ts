import type { KommuneDiscovery } from "../discover/types.ts"
import { OfflineMissError } from "../io/offline.ts"
import type { CrawlReport } from "../net/crawler.ts"
import type { ExtractionFile } from "../schema/extraction.ts"
import type { LockFailure, LockInputs } from "../schema/lock.ts"
import {
	failedCounts,
	failedKind,
	fetchSettled,
	TRANSIENT_KINDS,
	writeFailedLock,
} from "./failed.ts"
import {
	findCuratedPath,
	readCuratedFile,
	type VerifyCounts,
	VerifyError,
	type VerifyInput,
	verifyKommune,
	writeVerified,
} from "./verify.ts"

// What every kommune of a run shares: the lookups, the registers and the clock. The kommune, its
// extraction and my curated answers are added per kommune.
export type VerifyShared = Omit<VerifyInput, "kommune" | "extraction" | "curated">

// One kommune, as the verify command runs it. A kommune whose own extraction holds no pages, and
// whose units no national page matches either, gets a failed lock saying why, with no units, and
// its curated file keeps my answers. A national page (a Nav office) that matches one of its units
// still gives it a normal lock, but only when the reason is lasting: a transient stop (a timeout, a
// network or server error) on its own site or any other page host always gets the failed lock, so
// score refuses the pilot until fetch --resume. An offline run that misses a lookup for such a
// kommune stops it as unfinished and writes nothing: the run that filled the cache may never have
// looked those answers up, and a guessed lock could differ from an online one. With no pages of
// its own, the crawl report has to settle every page first: after a fetch stopped with Ctrl+C the
// kommune is not finished, gets no lock, and score refuses it as never run. A dry run writes no
// file. failure is set for a kommune that came through with nothing.
export async function verifyOne(o: {
	kommune: KommuneDiscovery
	extraction: ExtractionFile
	shared: VerifyShared
	dataDir: string
	report: CrawlReport | undefined
	inputs: Omit<LockInputs, "curated">
	dryRun: boolean
}): Promise<{ counts: VerifyCounts; failure?: LockFailure }> {
	const k = o.kommune
	const ownEmpty = o.extraction.pages.length === 0
	if (ownEmpty && !fetchSettled(k, o.report)) {
		throw new VerifyError(
			`${k.kommune}: fetch did not settle every page: run fetch --resume, extract, then verify`
		)
	}
	const curatedAt = findCuratedPath(o.dataDir, k.kommune)
	const input: VerifyInput = {
		...o.shared,
		kommune: k,
		extraction: o.extraction,
		...(curatedAt === undefined ? {} : { curated: readCuratedFile(curatedAt, k.kommune) }),
	}
	const failed = async () => {
		const failure = o.dryRun
			? failedKind(k, o.report)
			: await writeFailedLock(o.dataDir, k, o.report, o.inputs)
		return { counts: failedCounts(k), failure }
	}
	if (ownEmpty && TRANSIENT_KINDS.includes(failedKind(k, o.report).kind)) return failed()
	let verified: Awaited<ReturnType<typeof verifyKommune>>
	try {
		verified = await verifyKommune(input)
	} catch (err) {
		// This message, like the miss's own text, names the kommune only: the search is page text.
		if (ownEmpty && err instanceof OfflineMissError) {
			throw new VerifyError(
				`${k.kommune}: offline: a lookup for a kommune with no pages of its own is not in the cache: run verify without --offline for it`
			)
		}
		throw err
	}
	if (ownEmpty && verified.lock.units.length === 0) return failed()
	return {
		counts: o.dryRun ? verified.counts : await writeVerified(o.dataDir, input, verified, o.inputs),
	}
}
