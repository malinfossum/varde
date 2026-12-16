import { useTranslation } from "../i18n/LanguageProvider.tsx"
import { CREDITS } from "../services/credits.ts"
import { AboutLayout } from "./AboutLayout.tsx"
import { CreditsSection } from "./CreditsSection.tsx"
import { VardeBotSection } from "./VardeBotSection.tsx"

// The day the /kilder text last changed, as ISO. Bump it in the same commit as any edit to the
// sources.* strings (in both languages), to a credit's line or link in data/credits.json, or to
// REPORT_ADDRESS. tests/sources.test.tsx pins a hash of all three and fails until the date and
// the hash are updated together.
export const SOURCES_UPDATED = "2026-12-16"

export function SourcesPage({ arrival }: { arrival: number }) {
	const t = useTranslation()
	return (
		<AboutLayout
			arrival={arrival}
			current="sources"
			path="/kilder"
			title={t("sources.pageTitle")}
			description={t("sources.description")}
			heading={t("sources.heading")}
			updated={SOURCES_UPDATED}
		>
			<CreditsSection credits={CREDITS} />
			<VardeBotSection />
			<section aria-labelledby="kildekode" className="grid gap-3">
				<h2 id="kildekode" className="text-2xl">
					{t("sources.codeHeading")}
				</h2>
				<p>{t("sources.codeBody")}</p>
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
		</AboutLayout>
	)
}
