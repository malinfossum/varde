import { expect, test } from "@playwright/test"
import { hydrated, settle } from "./helpers.ts"

// A directly loaded page hydrates its prerendered HTML in place. If the Suspense boundary
// around the lazy pages gets new children before its chunk has loaded (the shell's theme state
// lands in an effect right after hydration), React throws that HTML away and shows the
// fallback, so the page flashed "Laster …" over content that was already there. /sok is not
// here: its prerender is the loading state, and the list fills in after the index loads.
for (const path of [
	"/resources/102",
	"/en/resources/102",
	"/kommune/hamar",
	"/en/kommune/hamar",
	"/om",
	"/en/om",
	"/personvern",
	"/en/personvern",
	"/kilder",
	"/en/kilder",
	"/kommune",
	"/en/kommune",
]) {
	test(`${path} keeps its prerendered heading through hydration`, async ({ page }) => {
		await page.addInitScript(() => {
			const seen: string[] = []
			;(window as unknown as { seen: string[] }).seen = seen
			new MutationObserver(() => {
				const text = document.querySelector("main h1")?.textContent
				if (text && seen.at(-1) !== text) seen.push(text)
			}).observe(document, { subtree: true, childList: true, characterData: true })
		})
		await page.goto(path)
		// settle() reloads with a warm font cache, the same way the layout specs measure.
		await settle(page)
		await page.waitForTimeout(500)
		const seen = await page.evaluate(() => (window as unknown as { seen: string[] }).seen)
		expect(seen).toHaveLength(1)
	})
}

// A press on the footer's link to the page on screen counts as an arrival (spec 2026-12-18). If
// that lands while the page's chunk is still loading, it must wait for hydration instead of
// handing the dehydrated boundary new props, or the prerendered page flashes "Laster …".
test("a same-page footer press before /om's chunk loads keeps the prerendered heading", async ({
	page,
}) => {
	let release = () => {}
	const held = new Promise<void>((resolve) => {
		release = resolve
	})
	await page.route(/\/assets\/AboutPage-[^/]+\.js$/, async (route) => {
		await held
		await route.continue()
	})
	await page.addInitScript(() => {
		const seen: string[] = []
		;(window as unknown as { seen: string[] }).seen = seen
		new MutationObserver(() => {
			const text = document.querySelector("main h1")?.textContent
			if (text && seen.at(-1) !== text) seen.push(text)
		}).observe(document, { subtree: true, childList: true, characterData: true })
	})
	await page.goto("/om")
	await hydrated(page)
	await page.getByRole("contentinfo").getByRole("link", { name: "Om Varde og ansvar" }).click()
	await page.waitForTimeout(300)
	release()
	await expect(page.getByRole("heading", { level: 1, name: /^Om Varde/ })).toBeFocused()
	const seen = await page.evaluate(() => (window as unknown as { seen: string[] }).seen)
	expect(seen).toEqual(["Om Varde og ansvar"])
})
