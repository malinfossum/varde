import { useTranslation } from "../i18n/LanguageProvider.tsx"
import { AboutLayout } from "./AboutLayout.tsx"
import { HistoryGuide } from "./HistoryGuide.tsx"
import { ManagerNotice } from "./ManagerNotice.tsx"

// The day the /personvern text last changed, as ISO. Bump it in the same commit as any edit to
// the privacy.* strings (in both languages) or to REPORT_ADDRESS. tests/privacy.test.tsx pins a
// hash of both and fails until the date and the hash are updated together.
export const PRIVACY_UPDATED = "2026-12-18"

export function PrivacyPage({ arrival }: { arrival: number }) {
	const t = useTranslation()
	return (
		<AboutLayout
			arrival={arrival}
			current="privacy"
			path="/personvern"
			title={t("privacy.pageTitle")}
			description={t("privacy.description")}
			heading={t("privacy.heading")}
			updated={PRIVACY_UPDATED}
		>
			<section aria-labelledby="personvern-bruk" className="grid gap-3">
				<h2 id="personvern-bruk" className="text-2xl">
					{t("privacy.useHeading")}
				</h2>
				<p>{t("privacy.useBody")}</p>
			</section>
			<HistoryGuide />
			<ManagerNotice />
		</AboutLayout>
	)
}
