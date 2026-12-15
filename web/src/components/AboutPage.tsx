import { useArrivalFocus } from "../hooks/useArrivalFocus.ts"
import { fill, fillNodes } from "../i18n/fill.ts"
import { useTranslation } from "../i18n/LanguageProvider.tsx"
import { generalReportHref } from "../services/contactActions.ts"
import { CREDITS } from "../services/credits.ts"
import { CreditsSection } from "./CreditsSection.tsx"
import { HistoryTipProto } from "./HistoryTipProto.tsx"
import { ManagerNotice } from "./ManagerNotice.tsx"
import { PageHead } from "./PageHead.tsx"
import { ReportAddress } from "./ReportAddress.tsx"
import { VardeBotSection } from "./VardeBotSection.tsx"

// The day the About text last changed, as ISO. Bump it in the same commit as any edit to the
// about.* strings (in both languages), to a credit's line or link in data/credits.json, or to
// REPORT_ADDRESS. tests/about.test.tsx pins a hash of all three and fails until the date and the
// hash are updated together.
export const ABOUT_UPDATED = "2026-12-01"

// 2026-11-04 → 04.11.2026, the date style the rest of Varde's UI uses.
function displayDate(iso: string): string {
	const [year, month, day] = iso.split("-")
	return `${day}.${month}.${year}`
}

// A heading and one paragraph, read from about.<id>Heading and about.<id>Body, for example
// about.whatHeading.
type PlainId = "what" | "not" | "sources" | "liability"

const introSections = ["what", "not", "sources"] as const satisfies readonly PlainId[]

function PlainSection({ id }: { id: PlainId }) {
	const t = useTranslation()
	return (
		<section aria-labelledby={`about-${id}`} className="grid gap-2">
			<h2 id={`about-${id}`} className="text-2xl">
				{t(`about.${id}Heading`)}
			</h2>
			<p>{t(`about.${id}Body`)}</p>
		</section>
	)
}

export function AboutPage({ arrival }: { arrival: number }) {
	const t = useTranslation()
	const { ref } = useArrivalFocus<HTMLHeadingElement>(arrival, true)
	return (
		<article className="about mx-auto grid max-w-prose gap-6 wrap-anywhere">
			<PageHead title={t("about.pageTitle")} description={t("about.description")} path="/om" />
			<h1 ref={ref} tabIndex={-1} className="text-4xl">
				{t("about.heading")}
			</h1>
			{introSections.map((id) => (
				<PlainSection key={id} id={id} />
			))}
			<CreditsSection credits={CREDITS} />
			<VardeBotSection />
			<PlainSection id="liability" />
			{/* The footer's "Meld feil" link lands here. */}
			<section aria-labelledby="meld-feil" className="grid gap-2">
				<h2 id="meld-feil" className="text-2xl">
					{t("about.reportHeading")}
				</h2>
				<p>{fillNodes(t("about.reportBody"), { address: <ReportAddress /> })}</p>
				<p>
					<a
						href={generalReportHref(t("about.reportSubject"))}
						className="inline-flex min-h-11 items-center"
					>
						{t("about.reportLink")}
					</a>
				</p>
			</section>
			<section aria-labelledby="about-privacy" className="grid gap-2">
				<h2 id="about-privacy" className="text-2xl">
					{t("about.privacyHeading")}
				</h2>
				<h3>{t("about.privacyUseHeading")}</h3>
				<p>{t("about.privacyBody")}</p>
				<ManagerNotice />
			</section>
			<HistoryTipProto />
			<section aria-labelledby="about-source" className="grid gap-2">
				<h2 id="about-source" className="text-2xl">
					{t("about.sourceHeading")}
				</h2>
				<p>{t("about.sourceBody")}</p>
				<p>
					<a
						href="https://github.com/malinfossum/varde"
						rel="noopener noreferrer"
						className="inline-flex min-h-11 items-center"
					>
						{t("footer.source")}
					</a>
				</p>
			</section>
			<p className="text-sm text-muted">
				{fill(t("about.updated"), { date: displayDate(ABOUT_UPDATED) })}
			</p>
		</article>
	)
}
