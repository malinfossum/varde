// Follows the links on each kommune's own cached pages to the units Brreg knows there (Recall
// Fix 2), and adds those pages to the discovery files and their hosts to hosts.json. A second
// fetch --resume then caches them.
//   node src/cli/links.ts [--only 3405,0301|pilot] [--cache <dir>]
// Prints counts only, never a URL, host or unit name: Actions logs are public.
import { parseArgs } from "node:util"
import { DiscoverError } from "../discover/discover.ts"
import { formatLinksSummary, runLinks } from "../discover/linksRun.ts"
import { DEFAULT_CACHE_DIR } from "../io/pageCache.ts"
import { CacheLockError } from "../io/runLock.ts"
import { parseOnly } from "../pilot/list.ts"

const USAGE = "usage: links [--only 3405,0301|pilot] [--cache <dir>]"
const { values } = parseArgs({ options: { only: { type: "string" }, cache: { type: "string" } } })
const only = parseOnly(values.only)
if (only === undefined) {
	console.error(USAGE)
	process.exit(2)
}
try {
	console.log(formatLinksSummary(runLinks({ root: values.cache ?? DEFAULT_CACHE_DIR, only })))
} catch (err) {
	if (err instanceof DiscoverError || err instanceof CacheLockError) {
		console.error(err.message)
		process.exit(2)
	}
	console.error("links stopped on an unexpected error")
	process.exit(1)
}
