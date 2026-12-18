import { load } from "cheerio/slim"

// Script types a browser treats as data and never runs. Nav office pages carry their office data
// in <script id="__NEXT_DATA__" type="application/json">, which extract reads from the cache.
const DATA_TYPES = /^application\/(ld\+)?json$/i
const INERT = "text/x-varde-stripped"
// Browsers ignore whitespace and control characters inside a URL scheme ("java\tscript:").
const RUNS_CODE = /^(javascript|vbscript)/i
const DATA_URL = /^data:/i
// The attributes a browser loads or sends a URL from. A data: URL there can carry a whole page, or
// an SVG with its own scripts, whatever type it names.
const URL_ATTRIBUTES: ReadonlySet<string> = new Set(["src", "data", "href", "action", "formaction"])
// Elements that load another document into the page. Extraction drops iframe and object anyway
// (adapters/clean.ts), and none of them holds text it reads.
const FRAMES = "iframe, object, embed, frame"

function dropped(name: string, value: string): boolean {
	const lower = name.toLowerCase()
	// srcdoc is a whole page in an attribute.
	if (lower.startsWith("on") || lower === "srcdoc") return true
	// biome-ignore lint/suspicious/noControlCharactersInRegex: browsers drop these from a scheme
	const url = value.replace(/[\s\u0000-\u001f]/g, "")
	// A namespaced attribute loads its URL as the bare one does: xlink:href on an SVG link is href.
	const bare = lower.slice(lower.lastIndexOf(":") + 1)
	return RUNS_CODE.test(url) || (URL_ATTRIBUTES.has(bare) && DATA_URL.test(url))
}

// A page as the cache keeps it: nothing a browser could run or be sent away by. Extraction drops
// scripts anyway (adapters/clean.ts), so nothing it reads is lost. A hijacked site's malware then
// never lands on disk, where it sets off the virus scanner and runs if the file is opened in a
// browser. Pages fetched before this kept their scripts until the cache ages them out.
export function stripScripts(html: string): string {
	const $ = load(html)
	// The tag stays with its code removed and a type no browser runs or loads a src for: the CMS
	// adapters know a site by words in its script addresses ("acos-shared-components").
	$("script").each((_, el) => {
		if (!DATA_TYPES.test(($(el).attr("type") ?? "").trim())) $(el).empty().attr("type", INERT)
	})
	$("meta[http-equiv]").each((_, el) => {
		if (($(el).attr("http-equiv") ?? "").trim().toLowerCase() === "refresh") $(el).remove()
	})
	$(FRAMES).remove()
	// An SVG animation can set a URL attribute at run time (to, from, values, by), so one that targets
	// a URL attribute goes whole. It holds no text extraction reads.
	$("set, animate").each((_, el) => {
		const target = Object.entries(el.attribs).find(([n]) => n.toLowerCase() === "attributename")
		const name = (target?.[1] ?? "").trim().toLowerCase()
		if (URL_ATTRIBUTES.has(name.slice(name.lastIndexOf(":") + 1))) $(el).remove()
	})
	$("*").each((_, el) => {
		if (!("attribs" in el)) return
		for (const [name, value] of Object.entries(el.attribs)) {
			if (dropped(name, value)) $(el).removeAttr(name)
		}
	})
	return $.html()
}
