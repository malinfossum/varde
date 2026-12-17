// Turns the built app into one HTML file per URL. Runs after `vite build` (client) and
// `vite build --ssr` (server); reads public/data/ written by export-data.mjs. No shebang here
// (unlike export-data.mjs): this file's CLI block does a non-literal `import()`, and Vite's
// vitest transform mis-parses a leading `#!` on any file whose dynamic import it can't
// statically resolve. Confirmed by bisection. It only ever runs as `node scripts/prerender.mjs`
// (see package.json's `prerender` script), never `./prerender.mjs`, so the shebang added nothing.
import { createHash } from "node:crypto"
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

const LANGS = ["nb", "en"]
const prefix = (lang) => (lang === "en" ? "/en" : "")

// JSON that can sit inside <script>: '<' can never start '</script>', and the two line
// separators JSON allows but JavaScript source does not are escaped as well.
export function escapeJson(value) {
	return JSON.stringify(value)
		.replace(/</g, "\\u003c")
		.replace(/\u2028/g, "\\u2028")
		.replace(/\u2029/g, "\\u2029")
}

export function jsonLd(resource, lang, siteOrigin) {
	const out = {
		"@context": "https://schema.org",
		"@type": "Organization",
		name: resource.name,
		description: resource.description,
		url: resource.website ?? `${siteOrigin}${prefix(lang)}/resources/${resource.id}`,
		areaServed: resource.municipalityName ?? "Norge",
	}
	if (resource.phone) out.telephone = resource.phone
	if (resource.email) out.email = resource.email
	if (resource.address) out.address = { "@type": "PostalAddress", streetAddress: resource.address }
	return out
}

// The front page tells search engines the site's name (spec 2026-11-06). No SearchAction:
// Google retired the sitelinks search box, and /sok? is blocked in robots.txt.
export function websiteLd(lang, siteOrigin) {
	return {
		"@context": "https://schema.org",
		"@type": "WebSite",
		name: "Varde",
		url: `${siteOrigin}${prefix(lang)}/`,
		inLanguage: lang,
	}
}

// A page's own content, hashed for IndexNow (spec 2026-11-06): head tags, markup, baked data and
// JSON-LD. The template and the hashed asset links are left out, so a code-only deploy changes
// no hash and pings nothing.
export function pageHash({ head, html, data, ld }) {
	return createHash("sha256")
		.update(JSON.stringify([head, html, data, ld ?? null]))
		.digest("hex")
}

// The kommune local/national split lives only in src/components/KommunePage.tsx
// (splitForKommune), re-exported by entry-server.tsx. No MJS copy of it here. urlList stays
// pure and hands back the raw kommune entry; prerenderSite calls the caller's `split` (the
// server bundle's splitForKommune) to build the actual page data.
// The lazy() route components of src/App.tsx, keyed the way Vite's build manifest keys them.
// The landing page lives in the entry and needs no hint.
const CHUNKS = {
	list: "src/components/ListPage.tsx",
	detail: "src/components/ResourceDetail.tsx",
	kommune: "src/components/KommunePage.tsx",
	about: "src/components/AboutPage.tsx",
	privacy: "src/components/PrivacyPage.tsx",
	sources: "src/components/SourcesPage.tsx",
	kommuneIndex: "src/components/KommuneIndexPage.tsx",
}

// A route page names its lazy chunk (and the chunks that one imports) up front, so the browser
// fetches them alongside the entry instead of one round-trip after it has run. Whatever the
// entry already pulls in is skipped. It is on its way regardless.
export function modulepreloadTags(manifest, key) {
	if (!manifest || !key) return ""
	const collect = (k, into) => {
		const chunk = manifest[k]
		if (!chunk || into.has(chunk.file)) return into
		into.add(chunk.file)
		for (const dep of chunk.imports ?? []) collect(dep, into)
		return into
	}
	const viaEntry = new Set()
	for (const k of Object.keys(manifest)) if (manifest[k].isEntry) collect(k, viaEntry)
	return [...collect(key, new Set())]
		.filter((file) => !viaEntry.has(file))
		.map((file) => `<link rel="modulepreload" crossorigin href="/${file}" />`)
		.join("\n\t\t")
}

export function urlList(kommuner, resourcesByLang) {
	const out = []
	for (const lang of LANGS) {
		const p = prefix(lang)
		out.push({ url: `${p}/`, data: {}, lang, landing: true })
		out.push({ url: `${p}/sok`, data: {}, lang, chunk: CHUNKS.list })
		out.push({ url: `${p}/om`, data: {}, lang, chunk: CHUNKS.about })
		out.push({ url: `${p}/personvern`, data: {}, lang, chunk: CHUNKS.privacy })
		out.push({ url: `${p}/kilder`, data: {}, lang, chunk: CHUNKS.sources })
		out.push({
			url: `${p}/kommune`,
			data: {},
			lang,
			kommuneIndex: true,
			chunk: CHUNKS.kommuneIndex,
		})
		for (const r of resourcesByLang[lang])
			out.push({ url: `${p}/resources/${r.id}`, data: { resource: r }, lang, chunk: CHUNKS.detail })
		for (const k of kommuner)
			out.push({ url: `${p}/kommune/${k.slug}`, data: {}, lang, kommune: k, chunk: CHUNKS.kommune })
	}
	return out
}

// One share card for every page in both languages: the service and its name are Norwegian.
// Every value goes through escapeHtml, because titles and descriptions come from service names.
const OG_LOCALE = { nb: "nb_NO", en: "en_US" }
const OG_IMAGE_ALT = {
	nb: "Varde-logoen, en varde på en fjelltopp, og teksten Finn riktig hjelp, der du bor.",
	en: "The Varde logo, a cairn on a mountain top, with the Norwegian tagline Finn riktig hjelp, der du bor.",
}

function headTags(head, siteOrigin) {
	if (!head) return ""
	const abs = (lang, path) => `${siteOrigin}${prefix(lang)}${path}`
	const canonical = abs(head.lang, head.path)
	const og = (property, content) =>
		`<meta property="${property}" content="${escapeHtml(content)}" />`
	return [
		`<title>${escapeHtml(head.title)}</title>`,
		`<meta name="description" content="${escapeHtml(head.description)}" />`,
		`<link rel="canonical" href="${canonical}" />`,
		`<link rel="alternate" hreflang="nb" href="${abs("nb", head.path)}" />`,
		`<link rel="alternate" hreflang="en" href="${abs("en", head.path)}" />`,
		`<link rel="alternate" hreflang="x-default" href="${abs("nb", head.path)}" />`,
		og("og:type", "website"),
		og("og:site_name", "Varde"),
		og("og:title", head.title),
		og("og:description", head.description),
		og("og:url", canonical),
		og("og:locale", OG_LOCALE[head.lang]),
		og("og:image", `${siteOrigin}/og.png`),
		og("og:image:width", "1200"),
		og("og:image:height", "630"),
		og("og:image:alt", OG_IMAGE_ALT[head.lang]),
		`<meta name="twitter:card" content="summary_large_image" />`,
	].join("\n\t\t")
}

function escapeHtml(text) {
	return String(text)
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;")
}

function fillTemplate(template, { lang, head, html, data, ld }) {
	const blocks = []
	if (data && Object.keys(data).length)
		blocks.push(`<script type="application/json" id="varde-data">${escapeJson(data)}</script>`)
	if (ld) blocks.push(`<script type="application/ld+json">${escapeJson(ld)}</script>`)
	const dataBlock = blocks.join("\n\t\t")
	// Every value below can carry free-text database fields (names, descriptions) that a real
	// resource can put anything into, including `$&`, `` $` ``, `$'` or `$$`. String.replace's
	// SECOND argument treats those as substitution patterns when it's a string. `$&` re-inserts
	// the whole matched marker, `` $` `` and `$'` splice in everything before/after the match,
	// so a resource description containing one could silently duplicate or corrupt the page.
	// Passing a function instead means the replacement is used verbatim, no pattern parsing.
	return template
		.replace('<html lang="nb">', () => `<html lang="${lang}">`)
		.replace("<!--app-head-->", () => head)
		.replace("<!--app-html-->", () => html)
		.replace("<!--app-data-->", () => dataBlock)
}

function sitemap(pages, siteOrigin) {
	const byPath = new Map()
	for (const page of pages) {
		const path = page.url.replace(/^\/en(?=\/)/, "") || "/"
		byPath.set(path, true)
	}
	const entries = [...byPath.keys()].flatMap((path) =>
		LANGS.map((lang) => {
			const alternates = LANGS.map(
				(l) =>
					`<xhtml:link rel="alternate" hreflang="${l}" href="${siteOrigin}${prefix(l)}${path}" />`
			).join("")
			return `<url><loc>${siteOrigin}${prefix(lang)}${path}</loc>${alternates}</url>`
		})
	)
	return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join("\n")}\n</urlset>\n`
}

// react-dom/static's prerender() can "outline" a Suspense boundary that DOES resolve.
// It is written out-of-band as a completion <template> plus an inline <script>$RC(...)</script> that
// moves it into place. index.html's CSP hashes exactly one inline script (the theme init), so an
// outlined boundary would sit inert until React hydrates client-side: exactly the SEO/first-
// paint regression prerendering exists to avoid. Fail the whole build rather than ship it.
function assertNoOutlinedBoundary(html, url) {
	for (const marker of ["<script", "<template", "<!--$?-->"]) {
		if (html.includes(marker)) {
			throw new Error(
				`prerendered page ${url} contains ${marker} — an outlined Suspense boundary the CSP would block`
			)
		}
	}
}

// index.html's CSP allows only hashed inline styles, so a style="..." attribute in prerendered
// markup is silently dropped by the browser. Inline styles belong in effects, after mount.
function assertNoStyleAttribute(html, url) {
	if (/<[^>]+\sstyle=/.test(html)) {
		throw new Error(`prerendered page ${url} contains a style= attribute, which the CSP would drop`)
	}
}

export async function prerenderSite({
	dataDir,
	distDir,
	render,
	split,
	kommuneIndex,
	pickHelplines,
	family,
	siteOrigin,
	manifest = null,
	log = console.log,
}) {
	// A trailing slash would double up with every path concatenated onto it below (canonical,
	// hreflang, sitemap, robots' Sitemap: line), with `${siteOrigin}/sok` becoming `https://host//sok`.
	siteOrigin = siteOrigin.replace(/\/$/, "")
	const read = (name) => JSON.parse(readFileSync(join(dataDir, name), "utf8"))
	const kommuner = read("kommuner.json")
	const resourcesByLang = { nb: read("resources.nb.json"), en: read("resources.en.json") }
	const template = readFileSync(join(distDir, "index.html"), "utf8")
	for (const marker of ["<!--app-head-->", "<!--app-html-->", "<!--app-data-->"]) {
		if (!template.includes(marker)) throw new Error(`index.html lacks ${marker}`)
	}
	const pages = urlList(kommuner, resourcesByLang)
	const hashes = {}
	for (const page of pages) {
		const content = page.kommune
			? { kommune: split(page.kommune, resourcesByLang[page.lang]) }
			: page.kommuneIndex
				? { kommuneIndex: kommuneIndex(kommuner, resourcesByLang[page.lang]) }
				: page.landing
					? { helplines: pickHelplines(resourcesByLang[page.lang]) }
					: page.data.resource
						? { ...page.data, family: family(page.data.resource, resourcesByLang[page.lang]) }
						: page.data
		// Tagged with the page's language so the browser drops it after a switch (issue #79). A
		// page with nothing baked stays empty, so it writes no data block at all.
		const data = Object.keys(content).length ? { lang: page.lang, ...content } : content
		const { html, head } = await render(page.url, data)
		assertNoOutlinedBoundary(html, page.url)
		assertNoStyleAttribute(html, page.url)
		const ld = data.resource
			? jsonLd(data.resource, page.lang, siteOrigin)
			: page.landing
				? websiteLd(page.lang, siteOrigin)
				: null
		const pageHead = headTags(head, siteOrigin)
		hashes[page.url] = pageHash({ head: pageHead, html, data, ld })
		const file = fillTemplate(template, {
			lang: page.lang,
			head: [pageHead, modulepreloadTags(manifest, page.chunk)].filter(Boolean).join("\n\t\t"),
			html,
			data,
			ld,
		})
		// File form, not folder form: Cloudflare Pages' asset server 308s a folder-form request
		// (`/resources/12` -> `/resources/12/`) when only `resources/12/index.html` exists, and
		// the strict router parses the slashed URL as notFound, so every deep link 404s. File form
		// (`resources/12.html`) serves `/resources/12` directly and 308s the slashed form back to
		// it, which the router accepts. `/` and `/en/` keep index.html since they ARE folder
		// roots already.
		const target = page.url.endsWith("/")
			? join(distDir, page.url, "index.html")
			: `${join(distDir, page.url)}.html`
		mkdirSync(dirname(target), { recursive: true })
		writeFileSync(target, file)
	}
	const notFound = fillTemplate(template, {
		lang: "nb",
		head: "<title>Fant ikke siden – Varde</title>",
		html: "",
		data: {},
		ld: null,
	}).replace(
		'<div id="root"></div>',
		() => '<noscript><p>Fant ikke siden / Page not found</p></noscript>\n\t\t<div id="root"></div>'
	)
	writeFileSync(join(distDir, "404.html"), notFound)
	writeFileSync(join(distDir, "sitemap.xml"), sitemap(pages, siteOrigin))
	const sorted = Object.fromEntries(Object.entries(hashes).sort(([a], [b]) => (a < b ? -1 : 1)))
	writeFileSync(join(distDir, "page-hashes.json"), `${JSON.stringify(sorted, null, "\t")}\n`)
	writeFileSync(
		join(distDir, "robots.txt"),
		`User-agent: *\nAllow: /\nDisallow: /sok?\nDisallow: /en/sok?\nDisallow: /data/\nSitemap: ${siteOrigin}/sitemap.xml\n`
	)
	log(`prerendered ${pages.length} pages`)
	return { pages: pages.map((p) => p.url) }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
	const here = dirname(fileURLToPath(import.meta.url))
	const webDir = join(here, "..")
	const siteOrigin = (process.env.VITE_SITE_ORIGIN ?? "http://localhost:5173").replace(/\/$/, "")
	const server = await import(pathToFileURL(join(webDir, "dist-server", "entry-server.mjs")).href)
	// vite.config.ts turns on build.manifest for the client build; the manifest is a build-time
	// input only, so its folder is removed before dist/ is uploaded.
	const manifestDir = join(webDir, "dist", ".vite")
	const manifest = JSON.parse(readFileSync(join(manifestDir, "manifest.json"), "utf8"))
	await prerenderSite({
		dataDir: join(webDir, "public", "data"),
		distDir: join(webDir, "dist"),
		render: server.render,
		split: server.splitForKommune,
		kommuneIndex: server.buildKommuneIndex,
		pickHelplines: server.pickHelplines,
		family: server.familyOf,
		siteOrigin,
		manifest,
	})
	rmSync(manifestDir, { recursive: true, force: true })
	rmSync(join(webDir, "dist-server"), { recursive: true, force: true })
}
