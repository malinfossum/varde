import { fillNodes } from "../i18n/fill.ts"
import { useTranslation } from "../i18n/LanguageProvider.tsx"
import type { Credit } from "../services/credits.ts"

// The link text is the host without www.
function linkText(link: string): string {
	return new URL(link).host.replace(/^www\./, "")
}

// The credits on /kilder: the lines from data/credits.json in file order, then the two licenses
// and the changes note, directly under the h1 (an h2 would repeat the page name). The lines are
// Norwegian on both language pages, so the list is lang="nb". With no lines the block is left
// out, so no intro points at an empty list.
export function CreditsSection({ credits }: { credits: readonly Credit[] }) {
	const t = useTranslation()
	if (credits.length === 0) return null
	const license = (name: string, url: string) => (
		<a href={t(url)} rel="noopener noreferrer">
			{t(name)}
		</a>
	)
	return (
		<div className="grid gap-3">
			<p>{t("sources.creditsIntro")}</p>
			<ul
				// biome-ignore lint/a11y/noRedundantRoles: VoiceOver drops it when list-style is none
				role="list"
				lang="nb"
				className="grid border-t border-border"
			>
				{credits.map((credit) => (
					<li
						key={`${credit.line} ${credit.link}`}
						className="grid justify-items-start gap-1 border-b border-border py-3"
					>
						<p>{credit.line}</p>
						<a
							href={credit.link}
							rel="noopener noreferrer"
							// min-w-11 keeps a short host like ssb.no a 44 px target.
							className="inline-flex min-h-11 min-w-11 items-center"
						>
							{linkText(credit.link)}
						</a>
					</li>
				))}
			</ul>
			<p>
				{fillNodes(t("sources.creditsLicenses"), {
					nlod: license("sources.nlodName", "sources.nlodUrl"),
					ccBy: license("sources.ccByName", "sources.ccByUrl"),
				})}
			</p>
			<p>{t("sources.creditsChanges")}</p>
		</div>
	)
}
