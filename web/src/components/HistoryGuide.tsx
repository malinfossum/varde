import { useTranslation } from "../i18n/LanguageProvider.tsx"

// The history guide on /personvern (spec 2026-12-16, The history guide). The copy is the
// approved prototype's (285078b), word for word. A list of steps is one string joined with \n.
// Each browser is a closed <details>: Find in page opens it in Chrome 97+, Firefox 139+ and
// Safari 26.2+. Edge describes no way to delete one page, so its first part is a paragraph.
const BROWSERS = [
	{ id: "ChromeAndroid", oneIsList: true, note: false },
	{ id: "ChromeDesktop", oneIsList: true, note: true },
	{ id: "SafariIphone", oneIsList: true, note: false },
	{ id: "EdgeDesktop", oneIsList: false, note: true },
] as const

function Steps({ steps }: { steps: string }) {
	return (
		<ol className="history-steps">
			{steps.split("\n").map((step) => (
				<li key={step}>{step}</li>
			))}
		</ol>
	)
}

function Chevron() {
	return (
		<svg
			className="history-chevron"
			width="20"
			height="20"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			<path d="m6 9 6 6 6-6" />
		</svg>
	)
}

export function HistoryGuide() {
	const t = useTranslation()
	return (
		<section aria-labelledby="slett-historikk" className="grid gap-3">
			<h2 id="slett-historikk" className="text-2xl">
				{t("privacy.historyHeading")}
			</h2>
			<p>{t("privacy.historyIntro")}</p>
			<p>{t("privacy.historyPrivate")}</p>
			{/* A help page opened from here would leave the very trace the guide removes. */}
			<p>{t("privacy.historyHelpPages")}</p>
			<div className="grid border-b border-border">
				{BROWSERS.map(({ id, oneIsList, note }) => {
					const key = (part: string) => t(`privacy.history${id}${part}`)
					return (
						<details key={id} className="border-t border-border">
							<summary className="history-summary">
								{key("Title")}
								<Chevron />
							</summary>
							<div className="history-body">
								<h3>{t("privacy.historyOne")}</h3>
								{oneIsList ? <Steps steps={key("One")} /> : <p>{key("One")}</p>}
								<h3>{t("privacy.historyAll")}</h3>
								<Steps steps={key("All")} />
								{note && <p>{key("Note")}</p>}
								<h3>{t("privacy.historyPriv")}</h3>
								<p>{key("Priv")}</p>
								<p>
									<span className="text-muted">{t("privacy.historySource")}:</span>{" "}
									<a
										href={key("Href")}
										target="_blank"
										rel="noopener noreferrer"
										className="inline-flex min-h-11 items-center underline"
									>
										{key("Source")}
										<span aria-hidden="true">&nbsp;↗</span>
										<span className="visually-hidden">{t("privacy.historyNewTab")}</span>
									</a>
								</p>
							</div>
						</details>
					)
				})}
			</div>
			<p className="text-sm text-muted">{t("privacy.historyClosing")}</p>
		</section>
	)
}
