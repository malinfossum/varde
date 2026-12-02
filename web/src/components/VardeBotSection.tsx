import { fillNodes } from "../i18n/fill.ts"
import { useTranslation } from "../i18n/LanguageProvider.tsx"
import { REPORT_ADDRESS } from "../services/contactActions.ts"

// The pipeline's user agent points here (VardeBot/1.0, +https://varde.pages.dev/om). The block
// wraps instead of scrolling, so it fits a 320 px column at 200 % text. The wrap is visual only:
// the text holds just its own line breaks (pinned in about.test.tsx), so a copy stays valid
// robots.txt.
export function VardeBotSection() {
	const t = useTranslation()
	return (
		<section aria-labelledby="vardebot" className="grid gap-2">
			<h2 id="vardebot" className="text-2xl">
				{t("about.botHeading")}
			</h2>
			<p>{t("about.botWhat")}</p>
			<p>{t("about.botRules")}</p>
			<p>
				{fillNodes(t("about.botOptOut"), {
					address: <strong className="select-all">{REPORT_ADDRESS}</strong>,
				})}
			</p>
			<pre
				lang="en"
				className="rounded-lg border border-border bg-surface p-3 font-mono text-sm whitespace-pre-wrap wrap-anywhere"
			>
				<code>{t("about.botRobots")}</code>
			</pre>
		</section>
	)
}
