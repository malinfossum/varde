import { fillNodes } from "../i18n/fill.ts"
import { useTranslation } from "../i18n/LanguageProvider.tsx"
import { ReportAddress } from "./ReportAddress.tsx"

// The pipeline's user agent points here (VardeBot/1.0, +https://varde.pages.dev/kilder#vardebot).
// The block wraps instead of scrolling, so it fits a 320 px column at 200 % text: pre-wrap here,
// and wrap-anywhere inherited from the About article. The wrap is visual only: the text holds
// just its own line breaks (pinned in sources.test.tsx), so a copy stays valid robots.txt.
export function VardeBotSection() {
	const t = useTranslation()
	return (
		<section aria-labelledby="vardebot" className="grid gap-3">
			<h2 id="vardebot" className="text-2xl">
				{t("sources.botHeading")}
			</h2>
			<p>{t("sources.botWhat")}</p>
			<p>{t("sources.botRules")}</p>
			<p>{fillNodes(t("sources.botOptOut"), { address: <ReportAddress /> })}</p>
			<pre
				lang="en"
				className="rounded-lg border border-border bg-surface p-3 font-mono text-sm whitespace-pre-wrap"
			>
				<code>{t("sources.botRobots")}</code>
			</pre>
		</section>
	)
}
