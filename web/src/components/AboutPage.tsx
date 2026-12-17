import type { ReactNode } from "react"
import { fillNodes } from "../i18n/fill.ts"
import { useLanguage, useTranslation } from "../i18n/LanguageProvider.tsx"
import { generalReportHref } from "../services/contactActions.ts"
import { pathFor } from "../services/urlState.ts"
import { AboutLayout } from "./AboutLayout.tsx"
import { Link } from "./Link.tsx"
import { ReportAddress } from "./ReportAddress.tsx"

// The day the /om text last changed, as ISO. Bump it in the same commit as any edit to the
// about.* strings (in both languages) or to REPORT_ADDRESS. tests/about.test.tsx pins a hash of
// both and fails until the date and the hash are updated together.
export const ABOUT_UPDATED = "2026-12-17"

// A heading and one paragraph, read from about.<id>Heading and about.<id>Body, for example
// about.whatHeading. `children` adds paragraphs after the body.
type PlainId = "what" | "not" | "sources" | "liability"

function PlainSection({ id, children }: { id: PlainId; children?: ReactNode }) {
	const t = useTranslation()
	return (
		<section aria-labelledby={`about-${id}`} className="grid gap-3">
			<h2 id={`about-${id}`} className="text-2xl">
				{t(`about.${id}Heading`)}
			</h2>
			<p>{t(`about.${id}Body`)}</p>
			{children}
		</section>
	)
}

export function AboutPage({ arrival }: { arrival: number }) {
	const t = useTranslation()
	const { lang } = useLanguage()
	return (
		<AboutLayout
			arrival={arrival}
			current="about"
			path="/om"
			title={t("about.pageTitle")}
			description={t("about.description")}
			heading={t("about.heading")}
			updated={ABOUT_UPDATED}
			notes={
				<>
					{/* A plain anchor, not <Link>: Link drops the hash. A full load of the prerendered
					    /kilder page lets the browser scroll to the heading itself. */}
					<p className="text-sm text-muted">
						{fillNodes(t("about.vardeBotLine"), {
							link: <a href={`${pathFor(lang, "/kilder")}#vardebot`}>{t("about.vardeBotLink")}</a>,
						})}
					</p>
					{/* Keeps «Personvern» visible on phones, where the side nav is hidden. */}
					<p className="text-sm text-muted">
						{fillNodes(t("about.privacyLine"), {
							link: <Link to="/personvern">{t("about.privacyLink")}</Link>,
						})}
					</p>
				</>
			}
		>
			<PlainSection id="what" />
			<PlainSection id="not" />
			<PlainSection id="sources">
				<p>
					<Link to="/kilder" className="inline-flex min-h-11 items-center">
						{t("about.sourcesLink")}
					</Link>
				</p>
			</PlainSection>
			{/* The footer's "Meld feil" link lands here. */}
			<section aria-labelledby="meld-feil" className="grid gap-3">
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
			<PlainSection id="liability" />
		</AboutLayout>
	)
}
