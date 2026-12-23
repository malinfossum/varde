import { useEffect, useState } from "react"
import { useArrivalFocus } from "../hooks/useArrivalFocus.ts"
import { fill } from "../i18n/fill.ts"
import { useLanguage, useTranslation } from "../i18n/LanguageProvider.tsx"
import { usePageData } from "../pageData.ts"
import { type KommuneEntry, loadIndex } from "../services/data.ts"
import { compareResources, matchesMunicipality } from "../services/query.ts"
import type { ResourceDto } from "../types/api.ts"
import { ErrorState } from "./ErrorState.tsx"
import { Link } from "./Link.tsx"
import { LoadingState } from "./LoadingState.tsx"
import { NotFoundState } from "./NotFoundState.tsx"
import { PageHead } from "./PageHead.tsx"
import { ResourceCard } from "./ResourceCard.tsx"

type Data = { entry: KommuneEntry; local: ResourceDto[]; national: ResourceDto[] }
type State =
	{ kind: "loading" } | { kind: "error" } | { kind: "notFound" } | { kind: "ready"; data: Data }

// Own resources and served resources both belong in "local". A shared krisesenter must appear
// in every kommune it serves, not only the one holding its address (mirrors query.ts's
// applyFilters, which does the same for the ?municipality= filter).
export function splitForKommune(entry: KommuneEntry, resources: ResourceDto[]): Data {
	const local = resources
		.filter((r) => !r.isNational && matchesMunicipality(r, entry.id))
		.sort(compareResources)
	const national = resources.filter((r) => r.isNational).sort(compareResources)
	return { entry, local, national }
}

export function KommunePage({ slug, arrival }: { slug: string; arrival: number }) {
	const t = useTranslation()
	const { lang } = useLanguage()
	const baked = usePageData().kommune
	const [state, setState] = useState<State>(() =>
		baked && baked.entry.slug === slug ? { kind: "ready", data: baked } : { kind: "loading" }
	)
	const [attempt, setAttempt] = useState(0)
	// NotFoundState has its own hook. After a Retry it would read the route arrival this page
	// already used on its error screen as a new one, so it gets none and this page's Retry
	// focuses its heading.
	const [retried, setRetried] = useState(false)
	// biome-ignore lint/correctness/useExhaustiveDependencies: attempt only forces a re-fetch
	useEffect(() => {
		if (baked && baked.entry.slug === slug) return
		let cancelled = false
		loadIndex(lang).then(
			(index) => {
				if (cancelled) return
				const entry = index.kommuner.find((k) => k.slug === slug)
				setState(
					entry
						? { kind: "ready", data: splitForKommune(entry, index.resources) }
						: { kind: "notFound" }
				)
			},
			() => {
				if (!cancelled) setState({ kind: "error" })
			}
		)
		return () => {
			cancelled = true
		}
	}, [slug, lang, baked, attempt])
	// Retry removes the button that has focus. Once the page loads it starts from its top with the
	// heading focused, as the arrival the failed load used up would have.
	const { ref, arriveAfterAnswer } = useArrivalFocus<HTMLHeadingElement>(
		arrival,
		state.kind === "ready",
		state.kind !== "loading"
	)

	if (state.kind === "loading") return <LoadingState />
	if (state.kind === "error")
		return (
			<ErrorState
				onRetry={() => {
					arriveAfterAnswer()
					setRetried(true)
					// Through loading, so a Retry that fails again settles anew and lands the
					// arrival on the new error heading (ResourceDetail's effect does the same).
					setState({ kind: "loading" })
					setAttempt((n) => n + 1)
				}}
			/>
		)
	if (state.kind === "notFound") return <NotFoundState arrival={retried ? 0 : arrival} />

	const { entry, local, national } = state.data
	const values = { name: entry.name, county: entry.county, n: local.length }
	const title = fill(t("kommune.title"), values)
	return (
		<article className="grid gap-10 wrap-anywhere">
			<PageHead
				title={`${title} – Varde`}
				description={fill(t("kommune.description"), values)}
				path={`/kommune/${slug}`}
			/>
			<div className="grid gap-3">
				<h1 ref={ref} tabIndex={-1} className="text-3xl md:text-4xl">
					{title}
				</h1>
				<p className="text-muted">{fill(t("kommune.description"), values)}</p>
			</div>
			<section aria-labelledby="kommune-local" className="grid gap-4">
				<h2 id="kommune-local" className="text-2xl">
					{fill(t("kommune.local"), values)}
				</h2>
				<ul
					// biome-ignore lint/a11y/noRedundantRoles: VoiceOver drops it when list-style is none
					role="list"
					className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2 xl:grid-cols-3 min-[100rem]:grid-cols-4"
				>
					{local.map((r) => (
						<ResourceCard key={r.id} resource={r} headingLevel={3} />
					))}
				</ul>
			</section>
			<section aria-labelledby="kommune-national" className="grid gap-4">
				<h2 id="kommune-national" className="text-2xl">
					{t("kommune.national")}
				</h2>
				<ul
					// biome-ignore lint/a11y/noRedundantRoles: VoiceOver drops it when list-style is none
					role="list"
					className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2 xl:grid-cols-3 min-[100rem]:grid-cols-4"
				>
					{national.map((r) => (
						<ResourceCard key={r.id} resource={r} headingLevel={3} />
					))}
				</ul>
			</section>
			<p>
				<Link to={`/sok?municipality=${entry.number}`} className="btn-secondary">
					{fill(t("kommune.refine"), values)}
				</Link>
			</p>
		</article>
	)
}
