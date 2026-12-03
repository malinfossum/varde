import { getDomain } from "tldts"

// Sites whose owner asked by email that VardeBot stays off (data/README.md, "VardeBot opt-outs
// by email"). The crawler treats each as Disallow: / and reads nothing there, robots.txt
// included, and the page cache drops every page from it when discover or fetch purges, so no
// later stage can read one. Varde can still link to the site, as it can after a robots.txt
// opt-out. An entry covers both www twins and every subdomain, so eksempel.no and
// www.eksempel.no mean the same. Write each entry as optOutEntryProblem accepts it (a bare ASCII
// host, punycode for æ, ø and å, no www.), with a comment holding the date of the email, never
// the sender's address. Like robots.txt, this sits outside the rule files.
export const OPTED_OUT_HOSTS: readonly string[] = []

// A host the way the WHATWG URL parser writes it (lowercase, punycode), with no trailing dot
// and no leading www. undefined when it is no host at all.
export function bareHost(host: string): string | undefined {
	let hostname: string
	try {
		hostname = new URL(`https://${host.trim()}/`).hostname
	} catch {
		return undefined
	}
	const bare = hostname.replace(/\.$/, "").replace(/^www\./, "")
	return bare === "" ? undefined : bare
}

// Why an entry is not written as the list wants it, or undefined when it is. test/optOut.test.ts
// runs it on every entry of OPTED_OUT_HOSTS.
export function optOutEntryProblem(entry: string): string | undefined {
	// Each label is letters, digits and inner hyphens, so a leading dot (the cookie way of
	// writing "every subdomain") fails here instead of matching no host at all.
	const label = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/
	if (!entry.split(".").every((part) => label.test(part)))
		return "write a bare host in ASCII: lowercase, punycode, no leading or trailing dot"
	if (bareHost(entry) !== entry) return "drop the www."
	// Private suffixes count too: an entry covers every subdomain, so github.io would take every
	// site hosted there.
	if (getDomain(entry, { allowPrivateDomains: true }) === null)
		return "name a site, not a public suffix such as kommune.no or github.io"
	return undefined
}

export function isOptedOutHost(
	host: string,
	optedOut: readonly string[] = OPTED_OUT_HOSTS
): boolean {
	const site = bareHost(host)
	if (site === undefined) return false
	return optedOut.some((entry) => {
		const out = bareHost(entry)
		return out !== undefined && (site === out || site.endsWith(`.${out}`))
	})
}

// The same test for a whole URL, as the page cache stores it. A URL that does not parse is no
// opted-out page.
export function isOptedOutUrl(url: string, optedOut: readonly string[] = OPTED_OUT_HOSTS): boolean {
	try {
		return isOptedOutHost(new URL(url).hostname, optedOut)
	} catch {
		return false
	}
}
