import { useArrivalFocus } from "../hooks/useArrivalFocus.ts"
import { useTranslation } from "../i18n/LanguageProvider.tsx"
import { generalReportHref, REPORT_ADDRESS } from "../services/contactActions.ts"
import { CREDITS } from "../services/credits.ts"
import { CreditsSection } from "./CreditsSection.tsx"
import { ManagerNotice } from "./ManagerNotice.tsx"
import { PageHead } from "./PageHead.tsx"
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

const introSections = [
	["what", "about.whatHeading", "about.whatBody"],
	["not", "about.notHeading", "about.notBody"],
	["sources", "about.sourcesHeading", "about.sourcesBody"],
] as const

function PlainSection({ id, heading, body }: { id: string; heading: string; body: string }) {
	const t = useTranslation()
	return (
		<section aria-labelledby={`about-${id}`} className="grid gap-2">
			<h2 id={`about-${id}`} className="text-2xl">
				{t(heading)}
			</h2>
			<p>{t(body)}</p>
		</section>
	)
}

export function AboutPage({ arrival }: { arrival: number }) {
	const t = useTranslation()
	const { ref } = useArrivalFocus<HTMLHeadingElement>(arrival, true)
	const [beforeAddress, afterAddress] = t("about.reportBody").split("{address}")
	return (
		<article className="about mx-auto grid max-w-prose gap-6 wrap-anywhere">
			<PageHead title={t("about.pageTitle")} description={t("about.description")} path="/om" />
			<h1 ref={ref} tabIndex={-1} className="text-4xl">
				{t("about.heading")}
			</h1>
			{introSections.map(([id, heading, body]) => (
				<PlainSection key={id} id={id} heading={heading} body={body} />
			))}
			<CreditsSection credits={CREDITS} />
			<VardeBotSection />
			<PlainSection id="liability" heading="about.liabilityHeading" body="about.liabilityBody" />
			{/* The footer's "Meld feil" link lands here. The address is plain text so it can be
			    copied on a device with no mail app, where a bare mailto: link does nothing. */}
			<section aria-labelledby="meld-feil" className="grid gap-2">
				<h2 id="meld-feil" className="text-2xl">
					{t("about.reportHeading")}
				</h2>
				<p>
					{beforeAddress}
					<strong className="select-all">{REPORT_ADDRESS}</strong>
					{afterAddress}
				</p>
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
				<h3 className="text-lg font-semibold">{t("about.privacyUseHeading")}</h3>
				<p>{t("about.privacyBody")}</p>
				<ManagerNotice />
			</section>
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
				{t("about.updated").replace("{date}", displayDate(ABOUT_UPDATED))}
			</p>
		</article>
	)
}
