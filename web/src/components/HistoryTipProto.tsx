// THROWAWAY PROTOTYPE: the copy source for the history guide (Personvern page). Firefox dropped
// 2026-12-15 (labels unverifiable). Strings move to nb.json/en.json in the real build; delete this file then.
import { useLanguage } from "../i18n/LanguageProvider.tsx"

type Block = { title: string; note?: string; one: string[] | string; all: string[]; priv: string; source: string; href: string }
type Copy = {
	heading: string
	intro: string
	private: string
	labels: { one: string; all: string; priv: string; source: string; external: string }
	blocks: Block[]
	closing: string
}

const nb: Copy = {
	heading: "Slik sletter du historikken",
	intro:
		"«Forlat siden» tar deg til Google og bytter ut siden du var på, så Tilbake-knappen ikke viser den. Sidene du så før den, og alt i historikken til nettleseren, ligger fortsatt der. Det kan ingen nettside slette for deg, men du kan gjøre det selv. Velg nettleseren din under.",
	private:
		"Vil du ikke legge igjen spor neste gang, kan du bruke privat nettlesing. Da lagrer ikke nettleseren hvilke sider du har vært på. Den skjuler deg ikke for den som styrer nettverket, for eksempel jobb, skole eller internettleverandør. Filer du laster ned, blir liggende på enheten.",
	labels: { one: "Slett bare Varde", all: "Slett alt", priv: "Privat nettlesing", source: "Kilde", external: "(åpnes i ny fane)" },
	blocks: [
		{
			title: "Chrome på Android",
			one: [
				"Åpne Chrome. Trykk på «Mer» og så «Logg». Ligger adresselinjen nederst, sveiper du opp på den først.",
				"Hold fingeren på en Varde-side til den får en hake, og trykk på de andre Varde-sidene.",
				"Trykk på «Fjern» øverst til høyre.",
			],
			all: [
				"Trykk på «Mer» og så «Slett nettlesingsdata».",
				"Velg «Alle datoer» under «Tidsperiode», kryss av for «Nettleserlogg» og trykk på «Slett data».",
			],
			priv: "Trykk på «Mer» og så «Åpne i et nytt inkognitovindu».",
			source: "Google Chrome Hjelp",
			href: "https://support.google.com/chrome/answer/95589?hl=no&co=GENIE.Platform%3DAndroid",
		},
		{
			title: "Chrome på datamaskin",
			one: [
				"Åpne Chrome. Velg «Mer» øverst til høyre, så «Logg» og «Logg» igjen.",
				"Søk etter Varde i søkefeltet øverst, og kryss av for hver Varde-side.",
				"Velg «Slett» øverst til høyre og så «Fjern».",
			],
			all: [
				"Velg «Mer» og så «Slett nettlesingsdata».",
				"Velg «Alle datoer», kryss av for «Nettleserlogg» og velg «Slett data».",
			],
			note: "Er du logget inn i Chrome og synkroniserer loggen, slettes den også på de andre enhetene dine.",
			priv: "Velg «Mer» og så «Nytt inkognitovindu», eller trykk Ctrl + Shift + N (⌘ + Shift + N på Mac).",
			source: "Google Chrome Hjelp",
			href: "https://support.google.com/chrome/answer/95589?hl=no&co=GENIE.Platform%3DDesktop",
		},
		{
			title: "Safari på iPhone",
			one: [
				"Åpne Safari og gå til startsiden.",
				"Trykk på Logg-knappen og så Mer-knappen.",
				"Trykk på «Velg nettsteder», velg Varde og trykk på papirkurvknappen.",
			],
			all: [
				"Gå til «Innstillinger», «Apper» og «Safari».",
				"Trykk på «Tøm logg og nettstedsdata», bekreft tidsrommet og trykk på «Tøm logg».",
			],
			priv: "Trykk på Faner-knappen. Sveip til høyre på fanelinjen nederst til Privat nettlesing åpnes, og trykk på «Lås opp».",
			source: "Apple Kundestøtte",
			href: "https://support.apple.com/no-no/105082",
		},
		{
			title: "Edge på datamaskin",
			one: "Microsoft beskriver ikke hvordan du sletter én side, bare hvordan du sletter alt.",
			all: [
				"Velg «Innstillinger og mer», så «Innstillinger» og «Personvern, søk og tjenester».",
				"Velg «Fjern nettleserdata» og så «Velg hva du vil fjerne» ved «Fjern nettleserdata nå».",
				"Velg «Tidsintervall», kryss av for det du vil fjerne og velg «Fjern nå».",
			],
			note: "Ctrl + Shift + Delete tar deg rett til steg 3. Synkroniserer du, fjernes det også på de andre enhetene dine.",
			priv: "Velg «Innstillinger og mer» og så «Nytt InPrivate-vindu», eller trykk Ctrl + Shift + N.",
			source: "Microsoft Support",
			href: "https://support.microsoft.com/nb-no/microsoft-edge/view-and-delete-browser-history-in-microsoft-edge-00cf7943-a9e1-975a-a33d-ac10ce454ca4",
		},
	],
	closing:
		"Stegene er hentet fra hjelpesidene til Google, Apple og Microsoft. Ser noe annerledes ut hos deg, kan nettleseren ha endret seg. Kildelenken viser siste versjon.",
}

const en: Copy = {
	heading: "How to clear your history",
	intro:
		"“Leave this page” takes you to Google and replaces the page you were on, so the Back button does not show it. The pages you saw before it, and everything in your browser’s history, are still there. No website can delete them for you, but you can do it yourself. Choose your browser below.",
	private:
		"If you do not want to leave traces next time, use private browsing. Your browser then does not save which pages you visited. It does not hide you from whoever runs the network, such as your work, school or internet provider. Files you download stay on the device.",
	labels: { one: "Delete only Varde", all: "Delete everything", priv: "Private browsing", source: "Source", external: "(opens in a new tab)" },
	blocks: [
		{
			title: "Chrome on Android",
			one: [
				"Open Chrome. Tap “More” and then “History”. If the address bar is at the bottom, swipe up on it first.",
				"Touch and hold a Varde page until it gets a checkmark, then tap the other Varde pages.",
				"Tap “Remove” at the top right.",
			],
			all: [
				"Tap “More” and then “Delete browsing data”.",
				"Next to “Time range” choose “All time”, tick “Browsing history” and tap “Delete data”.",
			],
			priv: "Tap “More” and then “Open in a new Incognito window”.",
			source: "Google Chrome Help",
			href: "https://support.google.com/chrome/answer/95589?hl=en&co=GENIE.Platform%3DAndroid",
		},
		{
			title: "Chrome on a computer",
			one: [
				"Open Chrome. At the top right, select “More”, then “History” and “History” again.",
				"Search for Varde in the search bar at the top, and tick each Varde page.",
				"At the top right, select “Delete” and then “Remove”.",
			],
			all: [
				"Select “More” and then “Delete browsing data”.",
				"Choose “All time”, tick “Browsing history” and select “Delete data”.",
			],
			note: "If you are signed in to Chrome and sync your history, it is also deleted on your other devices.",
			priv: "Select “More” and then “New Incognito window”, or press Ctrl + Shift + N (⌘ + Shift + N on a Mac).",
			source: "Google Chrome Help",
			href: "https://support.google.com/chrome/answer/95589?hl=en&co=GENIE.Platform%3DDesktop",
		},
		{
			title: "Safari on iPhone",
			one: [
				"Open Safari and go to the Start Page.",
				"Tap the History button and then the More button.",
				"Tap “Select Websites”, select Varde and tap the Trash button.",
			],
			all: [
				"Go to “Settings”, “Apps” and “Safari”.",
				"Tap “Clear History and Website Data”, confirm the timeframe and tap “Clear History”.",
			],
			priv: "Tap the Tabs button. Swipe right on the tab bar at the bottom until Private Browsing opens, then tap “Unlock”.",
			source: "Apple Support",
			href: "https://support.apple.com/en-us/105082",
		},
		{
			title: "Edge on a computer",
			one: "Microsoft does not describe how to delete a single page, only how to delete everything.",
			all: [
				"Select “Settings and more”, then “Settings” and “Privacy, search, and services”.",
				"Select “Clear browsing data” and then “Choose what to clear” next to “Clear browsing data now”.",
				"Choose a “Time range”, tick what to clear and select “Clear now”.",
			],
			note: "Ctrl + Shift + Delete takes you straight to step 3. If you sync, it is also cleared on your other devices.",
			priv: "Select “Settings and more” and then “New InPrivate window”, or press Ctrl + Shift + N.",
			source: "Microsoft Support",
			href: "https://support.microsoft.com/en-us/microsoft-edge/view-and-delete-browser-history-in-microsoft-edge-00cf7943-a9e1-975a-a33d-ac10ce454ca4",
		},
	],
	closing:
		"These steps come from the help pages of Google, Apple and Microsoft. If something looks different on your device, your browser may have changed. The source link shows the latest version.",
}

export function HistoryTipProto() {
	const { lang } = useLanguage()
	const c = lang === "en" ? en : nb
	return (
		<section id="slett-historikk" aria-labelledby="slett-historikk-h" className="grid gap-2">
			<h2 id="slett-historikk-h" className="text-2xl">
				{c.heading}
			</h2>
			<p>{c.intro}</p>
			<p>{c.private}</p>
			<div className="grid border-b border-border">
				{c.blocks.map((b) => (
					<details key={b.title} className="history-browser group border-t border-border">
						<summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 font-semibold [&::-webkit-details-marker]:hidden">{b.title}<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0 transition-transform group-open:rotate-180"><path d="m6 9 6 6 6-6" /></svg></summary>
						<div className="grid gap-2 pb-4">
							{Array.isArray(b.one) ? (
								<>
									<h3 className="font-semibold text-muted">{c.labels.one}</h3>
									<ol className="grid list-decimal gap-1 pl-6">
										{b.one.map((s) => (
											<li key={s}>{s}</li>
										))}
									</ol>
								</>
							) : (
								<p>{b.one}</p>
							)}
							<h3 className="font-semibold text-muted">{c.labels.all}</h3>
							<ol className="grid list-decimal gap-1 pl-6">
								{b.all.map((s) => (
									<li key={s}>{s}</li>
								))}
							</ol>
							{b.note && <p>{b.note}</p>}
							<h3 className="font-semibold text-muted">{c.labels.priv}</h3>
							<p>{b.priv}</p>
							<p>
								<a href={b.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center">
									{c.labels.source}: {b.source} <span aria-hidden="true">&nbsp;↗</span>
									<span className="visually-hidden">{c.labels.external}</span>
								</a>
							</p>
						</div>
					</details>
				))}
			</div>
			<p className="text-sm text-muted">{c.closing}</p>
		</section>
	)
}
