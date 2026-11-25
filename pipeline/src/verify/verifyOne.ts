import type { KommuneDiscovery } from "../discover/types.ts"
import type { CrawlReport } from "../net/crawler.ts"
import type { ExtractionFile } from "../schema/extraction.ts"
import type { LockFailure, LockInputs } from "../schema/lock.ts"
import { failedCounts, failedKind, fetchSettled, writeFailedLock } from "./failed.ts"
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
// still gives it a normal lock. With no pages of its own, the crawl report has to settle every
// page first: after a fetch stopped with Ctrl+C the kommune is not finished, gets no lock, and
// score refuses it as never run. A dry run writes no file. failure is set for a kommune that came
// through with nothing.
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
	const verified = await verifyKommune(input)
	if (ownEmpty && verified.lock.units.length === 0) {
		const failure = o.dryRun
			? failedKind(k, o.report)
			: await writeFailedLock(o.dataDir, k, o.report, o.inputs)
		return { counts: failedCounts(k), failure }
	}
	return {
		counts: o.dryRun ? verified.counts : await writeVerified(o.dataDir, input, verified, o.inputs),
	}
}
