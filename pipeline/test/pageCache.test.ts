import { existsSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import { PageCache } from "../src/io/pageCache.ts"
import type { Fetched } from "../src/net/crawler.ts"

const A = "https://www.eksempel.kommune.no/a/"
const B = "https://www.eksempel.kommune.no/b/"
const NOW = Date.parse("2026-11-03T12:00:00Z")

const page = (
	url: string,
	fetchedAt = "2026-11-03T12:00:00Z",
	body = "<main>Eksempel helsestasjon</main>"
): Fetched => ({
	ok: true,
	url,
	finalUrl: url,
	status: 200,
	contentType: "text/html",
	headers: {},
	body,
	fetchedAt,
})
const tmp = () => mkdtempSync(join(tmpdir(), "varde-pages-"))

describe("PageCache", () => {
	it("stores the page under a hashed name, with URL, status, final URL, fetch time and hash", () => {
		const dir = tmp()
		const cache = new PageCache(dir)
		const entry = cache.put(page(A), { adapter: "acos", textLength: 26 })
		expect(entry).toMatchObject({
			url: A,
			finalUrl: A,
			status: 200,
			fetchedAt: "2026-11-03T12:00:00Z",
			adapter: "acos",
			textLength: 26,
		})
		expect(entry.contentHash).toMatch(/^sha256:[0-9a-f]{64}$/)
		expect(entry.file).toMatch(/^[0-9a-f]{32}\.html$/)
		expect(cache.read(entry)).toBe("<main>Eksempel helsestasjon</main>")
		cache.save()
		expect(new PageCache(dir).get(A)).toEqual(entry)
	})

	it("keeps one entry per URL", () => {
		const cache = new PageCache(tmp())
		const first = cache.put(page(A))
		const second = cache.put(page(A, "2026-11-04T12:00:00Z", "<main>Ny tekst</main>"))
		expect(cache.entries()).toEqual([second])
		expect(second.contentHash).not.toBe(first.contentHash)
	})

	it("keeps page text out of the manifest", () => {
		const dir = tmp()
		const cache = new PageCache(dir)
		cache.put(page(A))
		cache.save()
		expect(readFileSync(join(dir, "manifest.json"), "utf8")).not.toContain("Eksempel helsestasjon")
	})

	it("writes nothing in a dry run", () => {
		const dir = join(tmp(), "pages")
		const cache = new PageCache(dir, { dryRun: true })
		cache.put(page(A))
		cache.save()
		expect(cache.purge(NOW)).toBe(0)
		expect(existsSync(dir)).toBe(false)
	})

	it("purges pages older than 90 days, and page files the manifest does not know", () => {
		const dir = tmp()
		const cache = new PageCache(dir)
		const old = cache.put(page(A, "2026-07-01T12:00:00Z"))
		const fresh = cache.put(page(B))
		writeFileSync(join(dir, `${"0".repeat(32)}.html`), "<main>gammel</main>")
		expect(cache.purge(NOW)).toBe(2)
		expect(cache.entries()).toEqual([fresh])
		expect(readdirSync(dir).sort()).toEqual([fresh.file, "manifest.jsonl"].sort())
		expect(cache.read(old)).toBeUndefined()
	})

	it("hides every page on or redirected onto an opted-out site from the moment it loads", () => {
		const dir = tmp()
		const writer = new PageCache(dir)
		const own = writer.put(page("https://post.xn--b-5ga.kommune.no/a/"))
		const redirected = writer.put({
			...page("https://www.annen.kommune.no/flyttet/"),
			finalUrl: "https://www.bø.kommune.no/ny/",
		})
		const kept = writer.put(page(A))
		writer.save()
		// A reader's dry run never purges, and still sees none of the opted-out pages.
		const optedOut = ["xn--b-5ga.kommune.no"]
		const reader = new PageCache(dir, { dryRun: true, optedOut })
		expect(reader.entries()).toEqual([kept])
		expect(reader.get(own.url)).toBeUndefined()
		expect(reader.get(redirected.url)).toBeUndefined()
		// The next purge deletes their files, and a cache loaded with no list keeps only the rest.
		const cache = new PageCache(dir, { optedOut })
		expect(cache.purge(NOW)).toBe(2)
		for (const gone of [own, redirected]) expect(cache.read(gone)).toBeUndefined()
		cache.save()
		expect(new PageCache(dir, { optedOut: [] }).entries()).toEqual([kept])
	})

	it("hides a journal line on an opted-out site, and the older line it replaces", () => {
		const dir = tmp()
		const writer = new PageCache(dir)
		writer.put(page("https://www.annen.kommune.no/side/"))
		writer.save()
		writer.put({
			...page("https://www.annen.kommune.no/side/"),
			finalUrl: "https://www.eksempel.no/side/",
		})
		expect(new PageCache(dir, { optedOut: ["eksempel.no"] }).entries()).toEqual([])
	})

	it("purges a page robots.txt now refuses, by its URL or its final URL", () => {
		const dir = tmp()
		const cache = new PageCache(dir)
		cache.put(page(A))
		cache.put({ ...page("https://www.eksempel.kommune.no/gammel/"), finalUrl: B })
		const kept = cache.put(page("https://www.eksempel.kommune.no/c/"))
		expect(cache.purge(NOW, { refused: new Set([A, B]) })).toBe(2)
		expect(cache.entries()).toEqual([kept])
	})

	it("refuses a page that no longer matches its manifest entry", () => {
		const dir = tmp()
		const cache = new PageCache(dir)
		const entry = cache.put(page(A))
		writeFileSync(join(dir, entry.file), "<main>Endret etter manifestet</main>")
		expect(cache.read(entry)).toBeUndefined()
	})

	it("starts over when the manifest does not parse", () => {
		const dir = tmp()
		writeFileSync(join(dir, "manifest.json"), "{ ikke json")
		expect(new PageCache(dir).entries()).toEqual([])
	})
})
