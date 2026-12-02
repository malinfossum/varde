import { fillNodes } from "../i18n/fill.ts"
import { useTranslation } from "../i18n/LanguageProvider.tsx"
import { REPORT_ADDRESS } from "../services/contactActions.ts"

// The Art. 14 notice for managers' phone numbers, the only personal data Varde collects about
// anyone else. The term in each pair is set apart from its value: smaller, bolder, muted. Each
// pair reads the keys about.notice<Pair>Term and about.notice<Pair>Text, for example
// about.noticeControllerTerm.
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
		address: <strong className="select-all">{REPORT_ADDRESS}</strong>,
		datatilsynet: (
			<a href={t("about.datatilsynetUrl")} rel="noopener noreferrer">
				{t("about.datatilsynetName")}
			</a>
		),
	}
	return (
		<>
			{/* mt-2: a subsection that follows body text gets more room above it than a paragraph. */}
			<h3 id="personvern-ledere" className="mt-2 text-lg font-semibold">
				{t("about.managersHeading")}
			</h3>
			{/* The role word is Norwegian on both pages, so a screen reader says it in Norwegian. */}
			<p>
				{fillNodes(t("about.managersBody"), {
					role: <span lang="nb">{t("about.managersRoleExample")}</span>,
				})}
			</p>
			<p>{t("about.managersNames")}</p>
			<dl className="grid gap-4">
				{pairs.map((pair) => (
					<div key={pair} className="grid gap-1">
						<dt className="text-sm font-semibold text-muted">{t(`about.notice${pair}Term`)}</dt>
						<dd>{fillNodes(t(`about.notice${pair}Text`), nodes)}</dd>
					</div>
				))}
			</dl>
		</>
	)
}
