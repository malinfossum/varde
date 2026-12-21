import { useId } from "react"
import { useDismissibleTips } from "../hooks/useDismissibleTips.ts"
import { useLanguage, useTranslation } from "../i18n/LanguageProvider.tsx"
import { emergencyLines, telHref } from "../services/emergency.ts"
import { pathFor } from "../services/urlState.ts"
import type { AboutPageId } from "./AboutNav.tsx"
import { BrandMark } from "./BrandMark.tsx"
import { FlagIcon, GitHubIcon } from "./icons.tsx"
import { Link } from "./Link.tsx"
import { ThemePill } from "./ThemePill.tsx"
import type { ThemeApi } from "./ThemeRows.tsx"

// 113 comes from emergency.ts, which tests/emergency.test.ts checks against the seed.
const ambulance = emergencyLines.find((line) => line.id === "ambulanse")

// The footer (spec: docs/superpowers/specs/2026-12-18-varde-footer-redesign-design.md). Four
// groups in one DOM order at every width: the brand with the liability line, Om nettstedet,
// Personvern, then the toolbar. main.css lays them out: two columns on a phone, three from
// 768 px, one row from 1024 px, and the card lists' four columns from 1600 px. Every control is
// 44 px; the column links are 44 px rows too, 32 px with only a mouse from 1024 px (issue #215).
// The two link columns line up: equal rows below 1024 px, a shared subgrid from 1024 px.
export function Footer({ theme, current }: { theme: ThemeApi; current: AboutPageId | null }) {
	const t = useTranslation()
	const { lang } = useLanguage()
	const tips = useDismissibleTips()
	const aboutId = useId()
	const privacyId = useId()
	const here = (id: AboutPageId) => (current === id ? "page" : undefined)
	return (
		<footer className="mt-6 border-t border-border lg:mt-4">
			<div
				data-tips={tips.hidden ? "hidden" : undefined}
				className="footer-row mx-auto page-width px-4 text-sm text-muted"
			>
				<div className="footer-brand">
					<p className="footer-mark">
						<BrandMark className="size-6 text-accent" />
						<span className="footer-label">© Varde</span>
					</p>
					{/* The 113 link keeps the text tight (a normal word space each side) and gets its
					    44 x 44 px target from an ::after box centered on the number. */}
					<p className="footer-liability">
						{t("footer.liability")}{" "}
						{ambulance && (
							<a
								href={telHref(ambulance.phone)}
								className="relative inline-block font-semibold after:absolute after:top-1/2 after:left-1/2 after:size-11 after:-translate-x-1/2 after:-translate-y-1/2"
							>
								{ambulance.phone}
							</a>
						)}
						.
					</p>
				</div>
				{/* Each column is its own nav, named by its visible label. Both names differ from the
				    side nav's «Sider om Varde»: two landmarks may not share one. */}
				<nav aria-labelledby={aboutId} className="footer-col footer-col-about">
					<span id={aboutId} className="footer-label">
						{t("footer.label")}
					</span>
					<Link to="/om" className="footer-link" aria-current={here("about")}>
						{t("footer.about")}
					</Link>
					<Link to="/kilder" className="footer-link" aria-current={here("sources")}>
						{t("footer.sources")}
					</Link>
				</nav>
				<nav aria-labelledby={privacyId} className="footer-col footer-col-privacy">
					<span id={privacyId} className="footer-label">
						{t("footer.privacy")}
					</span>
					{/* The visible words never say "personvern", so a hidden suffix names the page and
					    the link list still finds it by name (WCAG 2.5.3). */}
					<Link to="/personvern" className="footer-link" aria-current={here("privacy")}>
						<span>
							{t("footer.noTracking")} {t("footer.noCookies")}
							<span className="visually-hidden"> ({t("footer.privacy").toLowerCase()})</span>
						</span>
					</Link>
					{/* A plain anchor, not <Link>: Link navigates by pathname and search only, so the
					    hash would be lost. A full load of the prerendered page lands on the heading. */}
					<a href={`${pathFor(lang, "/personvern")}#slett-historikk`} className="footer-link">
						{t("footer.history")}
					</a>
				</nav>
				<div className="footer-bar">
					<span className="footer-icons">
						{/* Named by hidden text plus the tooltip, as the GitHub icon is. A plain anchor for
						    the hash; on /om it is a same-page jump, which the router's click listener
						    handles. */}
						<a
							href={`${pathFor(lang, "/om")}#meld-feil`}
							onPointerEnter={tips.show}
							onFocus={tips.show}
							className="footer-tip-host inline-flex size-11 items-center justify-center text-muted hover:text-fg"
						>
							<FlagIcon />
							<span className="visually-hidden">{t("footer.report")}</span>
							<span className="footer-tip footer-tip-start" aria-hidden="true">
								<span className="footer-tip-bubble">{t("footer.report")}</span>
							</span>
						</a>
						<a
							href="https://github.com/malinfossum/varde"
							rel="noopener noreferrer"
							onPointerEnter={tips.show}
							onFocus={tips.show}
							className="footer-tip-host inline-flex size-11 items-center justify-center text-muted hover:text-fg"
						>
							<GitHubIcon />
							<span className="visually-hidden">{t("footer.source")}</span>
							<span className="footer-tip footer-tip-github" aria-hidden="true">
								<span className="footer-tip-bubble">{t("footer.source")}</span>
							</span>
						</a>
					</span>
					<span className="footer-divider" aria-hidden="true" />
					<ThemePill theme={theme} onTip={tips.show} />
				</div>
			</div>
		</footer>
	)
}
