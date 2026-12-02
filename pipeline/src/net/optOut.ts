// Sites whose owner asked by email that VardeBot stays off (data/README.md, "VardeBot opt-outs
// by email"). The crawler treats each as Disallow: / and reads nothing there, robots.txt
// included, and extract skips their cached pages. Varde can still link to the site, as it can
// after a robots.txt opt-out. An entry covers both www twins and every subdomain, so eksempel.no
// and www.eksempel.no mean the same. Each line gets a comment with the date of the email, never
// the sender's address. Like robots.txt, this sits outside the rule files.
export const OPTED_OUT_HOSTS: readonly string[] = []

const bare = (host: string) =>
	host
		.trim()
		.toLowerCase()
		.replace(/\.$/, "")
		.replace(/^www\./, "")

export function isOptedOutHost(
	host: string,
	optedOut: readonly string[] = OPTED_OUT_HOSTS
): boolean {
	const site = bare(host)
	return optedOut.some((entry) => {
		const out = bare(entry)
		return out !== "" && (site === out || site.endsWith(`.${out}`))
	})
}
