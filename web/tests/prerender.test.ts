import { createHash } from "node:crypto"
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { afterEach, expect, test, vi } from "vitest"
import { escapeJson, pageHash, prerenderSite, urlList, websiteLd } from "../scripts/prerender.mjs"
import { splitForKommune } from "../src/components/KommunePage.tsx"
import type { PageData } from "../src/pageData.ts"
import { familyOf } from "../src/services/family.ts"
import { buildKommuneIndex } from "../src/services/kommuneIndex.ts"
import type { ResourceDto } from "../src/types/api.ts"

const dirs: string[] = []
afterEach(() => {
	for (const d of dirs) rmSync(d, { recursive: true, force: true })
})

const template = `<!doctype html><html lang="nb"><head><meta charset="UTF-8" /><script>/* init */</script><!--app-head--></head><body><div id="root"><!--app-html--></div><!--app-data--><script type="module" src="/assets/main.js"></script></body></html>`

function setup(resources: object[], kommuner: object[]) {
	const dir = mkdtempSync(join(tmpdir(), "varde-prerender-"))
	dirs.push(dir)
	const dataDir = join(dir, "data")
	const distDir = join(dir, "dist")
	mkdirSync(dataDir)
	mkdirSync(distDir)
	writeFileSync(join(dataDir, "resources.nb.json"), JSON.stringify(resources))
	writeFileSync(join(dataDir, "resources.en.json"), JSON.stringify(resources))
	writeFileSync(join(dataDir, "kommuner.json"), JSON.stringify(kommuner))
	writeFileSync(join(distDir, "index.html"), template)
	return { dataDir, distDir }
}

const row = {
	id: 5,
	name: "NAV Hamar",
	description: "x</script><b>y",
	municipalityId: 1,
	servedMunicipalityIds: [],
	isNational: false,
	phone: "12345678",
	website: null,
	email: null,
	address: null,
	municipalityName: "Hamar",
}
const hamar = { id: 1, slug: "hamar", name: "Hamar", county: "Innlandet", number: "3403" }

// prerenderSite takes a required `split` option (the server bundle's splitForKommune) instead
// of computing the kommune local/national split itself. This stub mirrors its shape.
const stubSplit = (entry: object, resources: object[]) => ({
	entry,
	local: resources,
	national: [],
})

// prerenderSite takes the server bundle's familyOf the same way; pages in these older tests
// have no parents or children.
const stubIndex = () => ({ groups: [], national: 0 })
const noFamily = () => ({ parent: null, children: [] })
const realFamily = (resource: object, resources: object[]) =>
	familyOf(resource as ResourceDto, resources as ResourceDto[])

test("escapeJson cannot close a script block", () => {
	expect(escapeJson({ d: "</script>" })).toBe('{"d":"\\u003c/script>"}')
	expect(escapeJson({ d: "a\u2028b" })).toBe('{"d":"a\\u2028b"}')
})

test("urlList covers landing, search, every resource and kommune in both languages", () => {
	const urls = urlList([hamar], { nb: [row], en: [row] }).map((u) => u.url)
	expect(urls).toEqual([
		"/",
		"/sok",
		"/om",
		"/personvern",
		"/kilder",
		"/kommune",
		"/resources/5",
		"/kommune/hamar",
		"/en/",
		"/en/sok",
		"/en/om",
		"/en/personvern",
		"/en/kilder",
		"/en/kommune",
		"/en/resources/5",
		"/en/kommune/hamar",
	])
})

test("writes every page as a file (except / and /en/) with head, data block, lang, sitemap, robots and 404", async () => {
	const { dataDir, distDir } = setup([row], [hamar])
	const render = vi.fn(async (url: string, data: { resource?: { name: string } }) => ({
		html: `<main>${url} ${data.resource?.name ?? ""}</main>`,
		head: {
			title: `T ${url}`,
			description: "D",
			path: url.replace(/^\/en/, "") || "/",
			lang: url.startsWith("/en") ? "en" : "nb",
		},
	}))
	const result = await prerenderSite({
		dataDir,
		distDir,
		render,
		split: stubSplit,
		kommuneIndex: stubIndex,
		pickHelplines: () => [],
		family: noFamily,
		siteOrigin: "https://varde.pages.dev",
		log: () => {},
	})
	expect(result.pages).toHaveLength(16)
	const detail = readFileSync(join(distDir, "en/resources/5.html"), "utf8")
	expect(detail).toContain('<html lang="en">')
	expect(detail).toContain("<title>T /en/resources/5</title>")
	expect(detail).toContain('<link rel="canonical" href="https://varde.pages.dev/en/resources/5" />')
	expect(detail).toContain('hreflang="x-default" href="https://varde.pages.dev/resources/5"')
	expect(detail).toContain('<script type="application/json" id="varde-data">')
	expect(detail).not.toContain("</script><b>")
	expect(detail).toContain('<script type="application/ld+json">')
	expect(detail).toContain('"@type":"Organization"')
	expect(readFileSync(join(distDir, "index.html"), "utf8")).toContain("<main>/ </main>")
	expect(readFileSync(join(distDir, "en/index.html"), "utf8")).toContain("<main>/en/ </main>")
	const sitemap = readFileSync(join(distDir, "sitemap.xml"), "utf8")
	expect(sitemap).toContain("<loc>https://varde.pages.dev/kommune/hamar</loc>")
	expect(sitemap).toContain('hreflang="en" href="https://varde.pages.dev/en/kommune/hamar"')
	expect(readFileSync(join(distDir, "robots.txt"), "utf8")).toBe(
		"User-agent: *\nAllow: /\nDisallow: /sok?\nDisallow: /en/sok?\nDisallow: /data/\nSitemap: https://varde.pages.dev/sitemap.xml\n"
	)
	const notFound = readFileSync(join(distDir, "404.html"), "utf8")
	expect(notFound).toContain('<div id="root"></div>')
	expect(notFound).toContain("<noscript>")
	expect(notFound).toContain("Fant ikke siden / Page not found")
	expect(existsSync(join(distDir, "kommune/hamar.html"))).toBe(true)
	expect(existsSync(join(distDir, "om.html"))).toBe(true)
	expect(existsSync(join(distDir, "en/om.html"))).toBe(true)
	expect(readFileSync(join(distDir, "sitemap.xml"), "utf8")).toContain(
		"<loc>https://varde.pages.dev/om</loc>"
	)
	for (const file of ["personvern.html", "kilder.html", "en/personvern.html", "en/kilder.html"])
		expect(existsSync(join(distDir, file)), file).toBe(true)
	for (const path of ["/personvern", "/kilder", "/en/personvern", "/en/kilder"])
		expect(sitemap).toContain(`<loc>https://varde.pages.dev${path}</loc>`)
})

test("a trailing slash on siteOrigin never doubles up in a canonical URL", async () => {
	const { dataDir, distDir } = setup([row], [hamar])
	const render = vi.fn(async (url: string) => ({
		html: `<main>${url}</main>`,
		head: { title: "T", description: "D", path: url, lang: "nb" as const },
	}))
	await prerenderSite({
		dataDir,
		distDir,
		render,
		split: stubSplit,
		kommuneIndex: stubIndex,
		pickHelplines: () => [],
		family: noFamily,
		siteOrigin: "https://varde.pages.dev/",
		log: () => {},
	})
	const detail = readFileSync(join(distDir, "resources/5.html"), "utf8")
	expect(detail).toContain('<link rel="canonical" href="https://varde.pages.dev/resources/5" />')
	expect(detail).not.toContain("pages.dev//")
	expect(readFileSync(join(distDir, "robots.txt"), "utf8")).toContain(
		"Sitemap: https://varde.pages.dev/sitemap.xml"
	)
})

// react-dom/static's prerender() can "outline" a Suspense boundary as a completion
// <template> plus an inline <script>$RC(...)</script>, which index.html's CSP (script-src
// 'self') blocks. A page whose rendered HTML carries one of those markers must fail the build
// loudly instead of shipping a page stuck on its loading fallback.
test("rejects a page whose render() output carries an outlined Suspense boundary", async () => {
	const { dataDir, distDir } = setup([], [])
	const render = vi.fn(async (url: string) => ({
		html: url === "/sok" ? "<main><script>x</script></main>" : "<main>ok</main>",
		head: { title: "T", description: "D", path: url, lang: "nb" as const },
	}))
	await expect(
		prerenderSite({
			dataDir,
			distDir,
			render,
			split: stubSplit,
			kommuneIndex: stubIndex,
			pickHelplines: () => [],
			family: noFamily,
			siteOrigin: "https://varde.pages.dev",
			log: () => {},
		})
	).rejects.toThrow("/sok")
})

// Important (review round 1): String.replace's second argument treats `$&`, `` $` ``, `$'` and
// `$$` as substitution patterns when it's a plain string. `$&` re-inserts the whole matched
// marker, `` $` ``/`$'` splice in the template text before/after the match. A resource's
// free-text description can contain any of these, so fillTemplate must pass a function to every
// `.replace` instead of a string, which is used verbatim with no pattern parsing.
test("a $-replacement-pattern sequence in a resource's description renders unchanged, not duplicated", async () => {
	const weird = { ...row, id: 9, description: "$& $' $$" }
	const { dataDir, distDir } = setup([weird], [])
	const render = vi.fn(async (url: string, data: { resource?: { description: string } }) => ({
		html: `<main>${data.resource?.description ?? ""}</main>`,
		head: {
			title: `T ${url}`,
			description: "D",
			path: url.replace(/^\/en/, "") || "/",
			lang: url.startsWith("/en") ? "en" : "nb",
		},
	}))
	await prerenderSite({
		dataDir,
		distDir,
		render,
		split: stubSplit,
		kommuneIndex: stubIndex,
		pickHelplines: () => [],
		family: noFamily,
		siteOrigin: "https://varde.pages.dev",
		log: () => {},
	})
	const detail = readFileSync(join(distDir, "resources/9.html"), "utf8")
	expect(detail).toContain("<main>$& $' $$</main>")
	// The exact sequence appears three times, unchanged and undamaged: once in the rendered
	// <main>, once in the #varde-data JSON block (the resource object), once in the
	// application/ld+json block (jsonLd also copies the description). A naive string-replace
	// would instead duplicate the matched marker or splice in surrounding template bytes.
	const occurrences = detail.split("$& $' $$").length - 1
	expect(occurrences).toBe(3)
	expect(detail).not.toContain("<!--app-")
	expect(detail.match(/<!doctype html>/gi) ?? []).toHaveLength(1)
})

// Route components are lazy(), so without a hint the browser learns about a page's chunk only
// after the entry has run, which is one extra round-trip before anything on /sok can render. With
// Vite's build manifest the prerender can announce the chunk (and the chunks it imports) in
// the head. The entry and what it already pulls in are left out: they are loaded regardless.
test("a prerendered route page preloads its lazy chunk and that chunk's imports, never the entry", async () => {
	const { dataDir, distDir } = setup([row], [hamar])
	const manifest = {
		"src/main.tsx": { file: "assets/index-e.js", isEntry: true, imports: ["_shared-s.js"] },
		"_shared-s.js": { file: "assets/shared-s.js" },
		"src/components/ListPage.tsx": {
			file: "assets/ListPage-l.js",
			imports: ["src/main.tsx", "_ResourceCard-c.js"],
		},
		"_ResourceCard-c.js": { file: "assets/ResourceCard-c.js", imports: ["_shared-s.js"] },
		"src/components/ResourceDetail.tsx": { file: "assets/ResourceDetail-d.js" },
		"src/components/KommunePage.tsx": { file: "assets/KommunePage-k.js" },
	}
	await prerenderSite({
		dataDir,
		distDir,
		render: async () => ({ html: "<main></main>", head: null }),
		split: stubSplit,
		kommuneIndex: stubIndex,
		pickHelplines: () => [],
		family: noFamily,
		siteOrigin: "https://varde.pages.dev",
		manifest,
		log: () => {},
	})
	const sok = readFileSync(join(distDir, "sok.html"), "utf8")
	expect(sok).toContain('<link rel="modulepreload" crossorigin href="/assets/ListPage-l.js" />')
	expect(sok).toContain('<link rel="modulepreload" crossorigin href="/assets/ResourceCard-c.js" />')
	expect(sok).not.toContain("index-e.js")
	expect(sok).not.toContain("shared-s.js")
	expect(readFileSync(join(distDir, "en/resources/5.html"), "utf8")).toContain(
		"ResourceDetail-d.js"
	)
	expect(readFileSync(join(distDir, "kommune/hamar.html"), "utf8")).toContain("KommunePage-k.js")
	expect(readFileSync(join(distDir, "index.html"), "utf8")).not.toContain("modulepreload")
})

test("every page carries the share-card tags, absolute and escaped", async () => {
	const { dataDir, distDir } = setup([row], [hamar])
	const render = vi.fn(async (url: string) => ({
		html: `<main>${url}</main>`,
		head: {
			title: 'Tittel "A" <b> & C',
			description: "D & E",
			path: url.replace(/^\/en/, "") || "/",
			lang: url.startsWith("/en") ? "en" : "nb",
		},
	}))
	const { pages } = await prerenderSite({
		dataDir,
		distDir,
		render,
		split: stubSplit,
		kommuneIndex: stubIndex,
		pickHelplines: () => [],
		family: noFamily,
		siteOrigin: "https://varde.pages.dev",
		log: () => {},
	})
	expect(pages).toHaveLength(16)
	for (const url of pages) {
		const file = url.endsWith("/") ? join(distDir, url, "index.html") : `${join(distDir, url)}.html`
		const html = readFileSync(file, "utf8")
		const en = url.startsWith("/en")
		const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1]
		expect(canonical, url).toBeDefined()
		const tag = (property: string, content: string) =>
			`<meta property="${property}" content="${content}" />`
		expect(html).toContain(tag("og:url", canonical as string))
		expect(html).toContain(tag("og:type", "website"))
		expect(html).toContain(tag("og:site_name", "Varde"))
		expect(html).toContain(tag("og:title", "Tittel &quot;A&quot; &lt;b&gt; &amp; C"))
		expect(html).toContain(tag("og:description", "D &amp; E"))
		expect(html).toContain(tag("og:locale", en ? "en_US" : "nb_NO"))
		expect(html).toContain(tag("og:image", "https://varde.pages.dev/og.png"))
		expect(html).toContain(tag("og:image:width", "1200"))
		expect(html).toContain(tag("og:image:height", "630"))
		expect(html).toContain(
			tag(
				"og:image:alt",
				en
					? "The Varde logo, a cairn on a mountain top, with the Norwegian tagline Finn riktig hjelp, der du bor."
					: "Varde-logoen, en varde på en fjelltopp, og teksten Finn riktig hjelp, der du bor."
			)
		)
		expect(html).toContain('<meta name="twitter:card" content="summary_large_image" />')
		expect(html).not.toContain('content="Tittel "A"')
	}
})

test("rejects a page whose markup carries a style attribute, which the CSP would drop", async () => {
	const { dataDir, distDir } = setup([row], [hamar])
	const render = vi.fn(async () => ({ html: '<main style="color: red">x</main>', head: null }))
	await expect(
		prerenderSite({
			dataDir,
			distDir,
			render,
			split: stubSplit,
			kommuneIndex: stubIndex,
			pickHelplines: () => [],
			family: noFamily,
			siteOrigin: "https://varde.pages.dev",
			log: () => {},
		})
	).rejects.toThrow(/style=/)
})

test("the landing pages bake their helplines, in their own language", async () => {
	const { dataDir, distDir } = setup([row], [hamar])
	const render = vi.fn(async () => ({ html: "<main>x</main>", head: null }))
	await prerenderSite({
		dataDir,
		distDir,
		render,
		split: stubSplit,
		kommuneIndex: stubIndex,
		pickHelplines: () => [{ id: 1, name: "Hjelpetelefonen", phone: "116 123", chatUrl: null }],
		family: noFamily,
		siteOrigin: "https://varde.pages.dev",
		log: () => {},
	})
	expect(readFileSync(join(distDir, "index.html"), "utf8")).toContain(
		'{"lang":"nb","helplines":[{"id":1'
	)
	expect(readFileSync(join(distDir, "en/index.html"), "utf8")).toContain(
		'{"lang":"en","helplines":['
	)
	expect(readFileSync(join(distDir, "sok.html"), "utf8")).not.toContain("helplines")
})

test("a helpline id missing from the export fails the whole build", async () => {
	const { dataDir, distDir } = setup([row], [hamar])
	const render = vi.fn(async () => ({ html: "<main>x</main>", head: null }))
	await expect(
		prerenderSite({
			dataDir,
			distDir,
			render,
			split: stubSplit,
			kommuneIndex: stubIndex,
			pickHelplines: () => {
				throw new Error("helpline id 121 is missing from the data")
			},
			family: noFamily,
			siteOrigin: "https://varde.pages.dev",
			log: () => {},
		})
	).rejects.toThrow("helpline id 121")
})

test("each landing page bakes the helplines from its own language's export", async () => {
	const { dataDir, distDir } = setup([row], [hamar])
	writeFileSync(
		join(dataDir, "resources.en.json"),
		JSON.stringify([{ ...row, name: "NAV Hamar EN" }])
	)
	const render = vi.fn(async () => ({ html: "<main>x</main>", head: null }))
	await prerenderSite({
		dataDir,
		distDir,
		render,
		split: stubSplit,
		kommuneIndex: stubIndex,
		pickHelplines: (rows) =>
			(rows as { id: number; name: string }[]).map((r) => ({
				id: r.id,
				name: r.name,
				phone: null,
				chatUrl: null,
			})),
		family: noFamily,
		siteOrigin: "https://varde.pages.dev",
		log: () => {},
	})
	expect(readFileSync(join(distDir, "en/index.html"), "utf8")).toContain("NAV Hamar EN")
	expect(readFileSync(join(distDir, "index.html"), "utf8")).not.toContain("NAV Hamar EN")
})

test("a detail page bakes its parent and children from its own language's export", async () => {
	const parent = { ...row, id: 1, name: "Hjelpetelefonen (Mental Helse)", parentId: null }
	const work = { ...row, id: 9, name: "Arbeidslivstelefonen (Mental Helse)", parentId: 1 }
	const chat = { ...row, id: 122, name: "Sidetmedord (Mental Helse)", parentId: 1 }
	const { dataDir, distDir } = setup([chat, parent, work], [hamar])
	const render = vi.fn(async (_url: string, _data: Record<string, unknown>) => ({
		html: "<main>x</main>",
		head: null,
	}))
	await prerenderSite({
		dataDir,
		distDir,
		render,
		split: stubSplit,
		kommuneIndex: stubIndex,
		pickHelplines: () => [],
		family: realFamily,
		siteOrigin: "https://varde.pages.dev",
		log: () => {},
	})
	const dataFor = (url: string) =>
		render.mock.calls.find(([called]) => called === url)?.[1] as PageData | undefined
	for (const prefix of ["", "/en"]) {
		expect(dataFor(`${prefix}/resources/1`)?.family?.children.map((c) => c.id)).toEqual([9, 122])
		expect(dataFor(`${prefix}/resources/9`)?.family?.parent).toEqual({
			id: 1,
			name: "Hjelpetelefonen (Mental Helse)",
		})
	}
	expect(dataFor("/")?.family).toBeUndefined()
})

const echoRender = async (url: string, data: object) => ({
	html: `<main>${url} ${JSON.stringify(data)}</main>`,
	head: {
		title: `T ${url}`,
		description: "D",
		path: url.replace(/^\/en/, "") || "/",
		lang: url.startsWith("/en") ? "en" : "nb",
	},
})

test("/kommune is written as kommune.html with its baked index, beside the kommune folder", async () => {
	const { dataDir, distDir } = setup([row], [hamar])
	await prerenderSite({
		dataDir,
		distDir,
		render: echoRender,
		split: stubSplit,
		kommuneIndex: (kommuner: object[], resources: object[]) => ({
			groups: [{ county: "Innlandet", kommuner }],
			national: resources.length,
		}),
		pickHelplines: () => [],
		family: noFamily,
		siteOrigin: "https://varde.pages.dev",
		log: () => {},
	})
	const page = readFileSync(join(distDir, "kommune.html"), "utf8")
	expect(page).toContain('"kommuneIndex":{"groups":[{"county":"Innlandet"')
	expect(existsSync(join(distDir, "kommune", "hamar.html"))).toBe(true)
	expect(existsSync(join(distDir, "en", "kommune.html"))).toBe(true)
	const sitemap = readFileSync(join(distDir, "sitemap.xml"), "utf8")
	expect(sitemap).toContain("<loc>https://varde.pages.dev/kommune</loc>")
	expect(sitemap).toContain("<loc>https://varde.pages.dev/en/kommune</loc>")
})

test("only the two front pages carry WebSite JSON-LD", async () => {
	const { dataDir, distDir } = setup([row], [hamar])
	await prerenderSite({
		dataDir,
		distDir,
		render: echoRender,
		split: stubSplit,
		kommuneIndex: stubIndex,
		pickHelplines: () => [],
		family: noFamily,
		siteOrigin: "https://varde.pages.dev",
		log: () => {},
	})
	expect(websiteLd("en", "https://varde.pages.dev")).toEqual({
		"@context": "https://schema.org",
		"@type": "WebSite",
		name: "Varde",
		url: "https://varde.pages.dev/en/",
		inLanguage: "en",
	})
	const front = readFileSync(join(distDir, "index.html"), "utf8")
	expect(front).toContain('"@type":"WebSite"')
	expect(front).toContain('"url":"https://varde.pages.dev/"')
	expect(readFileSync(join(distDir, "en", "index.html"), "utf8")).toContain('"inLanguage":"en"')
	for (const file of ["sok.html", "om.html", "kommune.html", "resources/5.html"])
		expect(readFileSync(join(distDir, file), "utf8")).not.toContain('"@type":"WebSite"')
})

test("pageHash is a sha256 of the page's own content", () => {
	const parts = { head: "<title>T</title>", html: "<main>x</main>", data: { a: 1 }, ld: null }
	const expected = createHash("sha256")
		.update(JSON.stringify([parts.head, parts.html, parts.data, parts.ld]))
		.digest("hex")
	expect(pageHash(parts)).toBe(expected)
	expect(pageHash({ ...parts, html: "<main>y</main>" })).not.toBe(expected)
})

async function manifestFor(
	resources: object[],
	kommuner: object[],
	options: { template?: string; manifest?: object } = {}
) {
	const { dataDir, distDir } = setup(resources, kommuner)
	if (options.template) writeFileSync(join(distDir, "index.html"), options.template)
	await prerenderSite({
		dataDir,
		distDir,
		render: echoRender,
		split: splitForKommune as never,
		kommuneIndex: buildKommuneIndex as never,
		pickHelplines: () => [],
		family: realFamily,
		siteOrigin: "https://varde.pages.dev",
		manifest: (options.manifest ?? null) as never,
		log: () => {},
	})
	return JSON.parse(readFileSync(join(distDir, "page-hashes.json"), "utf8")) as Record<
		string,
		string
	>
}

const rowB = { ...row, id: 6, name: "Krisesenteret", municipalityId: 9, servedMunicipalityIds: [1] }

test("the manifest lists every page once, keys sorted, values sha256 hex, no 404", async () => {
	const hashes = await manifestFor([row, rowB], [hamar])
	const keys = Object.keys(hashes)
	expect(keys).toEqual([...keys].sort())
	expect(keys).toHaveLength(18)
	expect(keys).toContain("/kommune")
	expect(keys).not.toContain("/404")
	for (const value of Object.values(hashes)) expect(value).toMatch(/^[a-f0-9]{64}$/)
})

test("the same data in another order gives the same manifest", async () => {
	const a = await manifestFor([row, rowB], [hamar])
	const b = await manifestFor([rowB, row], [hamar])
	expect(b).toEqual(a)
})

test("a changed asset link or template keeps every hash", async () => {
	const a = await manifestFor([row], [hamar])
	const b = await manifestFor([row], [hamar], {
		template: template.replace("/assets/main.js", "/assets/main-NEWHASH.js"),
		manifest: {
			"src/main.tsx": { file: "assets/main-NEWHASH.js", isEntry: true },
			"src/components/KommuneIndexPage.tsx": { file: "assets/KommuneIndexPage-NEW.js" },
		},
	})
	expect(b).toEqual(a)
})

test("changed content changes only that page's hash", async () => {
	const a = await manifestFor([row], [hamar])
	const b = await manifestFor([{ ...row, description: "new text" }], [hamar])
	const changed = Object.keys(a).filter((k) => a[k] !== b[k])
	// The row shows on its own page and on the kommune pages; nothing else moved.
	expect(changed.sort()).toEqual(
		["/en/kommune/hamar", "/en/resources/5", "/kommune/hamar", "/resources/5"].sort()
	)
})
