// Sites whose owner asked by email that VardeBot stays off (data/README.md, "VardeBot opt-outs
// by email"). The crawler treats each as Disallow: / and does not read its robots.txt. Varde
// can still link to the site, as it can after a robots.txt opt-out. A host goes with its
// subdomains, so eksempel.no covers www.eksempel.no. Each line gets a comment with the date of
// the email, never the sender's address. Like robots.txt, this sits outside the rule files.
export const OPTED_OUT_HOSTS: readonly string[] = []

export function isOptedOutHost(
	host: string,
	optedOut: readonly string[] = OPTED_OUT_HOSTS
): boolean {
	const lower = host.toLowerCase().replace(/\.$/, "")
	return optedOut.some((out) => lower === out || lower.endsWith(`.${out}`))
}
