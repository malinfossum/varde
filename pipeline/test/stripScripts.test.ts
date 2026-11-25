import { load } from "cheerio/slim"
import { describe, expect, it } from "vitest"
import { stripScripts } from "../src/fetch/stripScripts.ts"

describe("stripScripts", () => {
	it("empties every runnable script and gives it a type no browser runs, keeping its src", () => {
		const out = stripScripts(
			[
				'<script src="https://cdn.example/acos-shared-components.js"></script>',
				'<script>alert("x")</script>',
				'<script type="module">import "x"</script>',
				'<script type=" text/javascript ">eval(atob("eA=="))</script>',
			].join("")
		)
		const $ = load(out)
		expect($("script").length).toBe(4)
		$("script").each((_, el) => {
			expect($(el).attr("type")).toBe("text/x-varde-stripped")
			expect($(el).text()).toBe("")
		})
		expect(out).toContain("acos-shared-components")
		for (const code of ["alert", "import", "eval"]) expect(out).not.toContain(code)
	})

	it("keeps JSON data blocks, which a browser never runs", () => {
		const next =
			'<script id="__NEXT_DATA__" type="application/json">{"office":"Nav Eksempel"}</script>'
		const ld = '<script type="application/ld+json">{"@type":"Organization"}</script>'
		const out = stripScripts(next + ld)
		expect(load(out)("script#__NEXT_DATA__").text()).toBe('{"office":"Nav Eksempel"}')
		expect(out).toContain('{"@type":"Organization"}')
	})

	it("drops event handlers, code URLs and a refresh redirect, and leaves the rest", () => {
		const out = stripScripts(
			[
				'<meta http-equiv="Refresh" content="0;url=https://scam.example/">',
				'<body onload="go()"><a href="java\tscript:go()" title="Kontakt">Kontakt</a>',
				'<iframe src="data:text/html,<b>x</b>"></iframe>',
				'<a href="https://eksempel.no/" onmouseover="go()">Eksempel</a></body>',
			].join("")
		)
		for (const gone of ["scam.example", "onload", "script:", "data:text", "onmouseover"]) {
			expect(out).not.toContain(gone)
		}
		expect(out).toContain('href="https://eksempel.no/"')
		expect(out).toContain('title="Kontakt"')
	})

	it("drops frames, objects, embeds, srcdoc and every data: URL a browser could load", () => {
		const svg = "data:image/svg+xml;base64,PHN2Zz48c2NyaXB0PmdvKCk8L3NjcmlwdD48L3N2Zz4="
		const out = stripScripts(
			[
				'<iframe srcdoc="&lt;script&gt;go()&lt;/script&gt;"></iframe>',
				`<object data="${svg}"></object>`,
				'<embed src="https://scam.example/x.swf">',
				'<frameset><frame src="https://scam.example/"></frameset>',
				`<img src="${svg}" alt="Logo">`,
				`<a href="${svg}">Last ned</a>`,
				`<form action="${svg}"><button formaction="${svg}">Send</button></form>`,
				'<div srcdoc="x">Tekst</div>',
			].join("")
		)
		const $ = load(out)
		expect($("iframe, object, embed, frame").length).toBe(0)
		for (const gone of ["srcdoc", "data:", "scam.example"]) expect(out).not.toContain(gone)
		expect($("img").attr("alt")).toBe("Logo")
		expect($("a").text()).toBe("Last ned")
		expect($("div").text()).toBe("Tekst")
	})

	it("drops a data: URL in a namespaced URL attribute such as xlink:href", () => {
		const page = "data:text/html,%3Cscript%3Ego()%3C/script%3E"
		const out = stripScripts(
			`<svg><a xlink:href="${page}"><text>Les mer</text></a><use xlink:href="#ikon"></use></svg>`
		)
		expect(out).not.toContain("data:")
		expect(load(out)("use").attr("xlink:href")).toBe("#ikon")
	})

	it("drops an SVG animation that sets a URL attribute, and keeps one that sets anything else", () => {
		const page = "data:text/html,%3Cscript%3Ego()%3C/script%3E"
		const out = stripScripts(
			[
				"<svg><a>",
				`<set attributeName="href" to="${page}"></set>`,
				`<animate attributeName="xlink:href" values="${page}"></animate>`,
				'<animate attributeName="opacity" from="0" to="1"></animate>',
				"<text>Les mer</text></a></svg>",
			].join("")
		)
		expect(out).not.toContain("data:")
		expect(load(out)("animate").length).toBe(1)
		expect(load(out)("text").text()).toBe("Les mer")
	})
})
