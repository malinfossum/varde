import { fillNodes } from "../i18n/fill.ts"
import { useTranslation } from "../i18n/LanguageProvider.tsx"
import { ReportAddress } from "./ReportAddress.tsx"

// The Art. 14 notice for managers' phone numbers, the only personal data Varde collects about
// anyone else. The term in each pair is set apart from its value: smaller, bolder, muted. Each
// pair reads the keys privacy.notice<Pair>Term and privacy.notice<Pair>Text, for example
// privacy.noticeControllerTerm.
const pairs = [
	"Controller",
	"Purpose",
	"Basis",
	"Source",
	"Audience",
	"Storage",
	"Retention",
	"Rights",
	"Object",
	"Removal",
] as const

export function ManagerNotice() {
	const t = useTranslation()
	const nodes = {
		address: <ReportAddress />,
		datatilsynet: (
			<a href={t("privacy.datatilsynetUrl")} rel="noopener noreferrer">
				{t("privacy.datatilsynetName")}
			</a>
		),
	}
	return (
		<section aria-labelledby="personvern-ledere" className="grid gap-3">
			<h2 id="personvern-ledere" className="text-2xl">
				{t("privacy.managersHeading")}
			</h2>
			{/* The role word is Norwegian on both pages, so a screen reader says it in Norwegian. */}
			<p>
				{fillNodes(t("privacy.managersBody"), {
					role: <span lang="nb">{t("privacy.managersRoleExample")}</span>,
				})}
			</p>
			<p>{t("privacy.managersNames")}</p>
			<dl className="grid gap-4">
				{pairs.map((pair) => (
					<div key={pair} className="grid gap-1">
						<dt className="text-sm font-semibold text-muted">{t(`privacy.notice${pair}Term`)}</dt>
						<dd>{fillNodes(t(`privacy.notice${pair}Text`), nodes)}</dd>
					</div>
				))}
			</dl>
		</section>
	)
}
