import { expect, type Page, test } from "@playwright/test"
import { forceInstalled, hydrated, settle } from "./helpers.ts"

// Spec 2026-12-18 (Pressing a link to the page you are on): every Link to the page already shown
// adds no history entry, shows the page from its top and focuses its heading.
async function open(page: Page, path: string, width: number, height = 900) {
	await page.setViewportSize({ width, height })
	await page.goto(path)
	await settle(page)
	await hydrated(page)
	await page.evaluate(() => window.scrollTo(0, 600))
}

async function expectArrivalInPlace(page: Page, press: () => Promise<void>, heading: RegExp) {
	// The page must have scrolled, or the scroll-to-top check below proves nothing.
	expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0)
	const before = await page.evaluate(() => history.length)
	const url = page.url()
	await press()
	await expect(page.getByRole("heading", { level: 1, name: heading })).toBeFocused()
	expect(await page.evaluate(() => Math.round(window.scrollY))).toBe(0)
	expect(await page.evaluate(() => history.length)).toBe(before)
	expect(page.url()).toBe(url)
}

test("the side nav's current link at 1280 px", async ({ page }) => {
	await open(page, "/personvern", 1280)
	const nav = page.getByRole("navigation", { name: "Sider om Varde" })
	await expectArrivalInPlace(
		page,
		() => nav.getByRole("link", { name: "Personvern" }).click(),
		/^Personvern$/
	)
})

for (const [path, heading] of [
	["/", /^Finn riktig hjelp/],
	["/en/", /^Find the right help/],
] as const) {
	test(`the brand on ${path}`, async ({ page }) => {
		await open(page, path, 1280, 700)
		const brand = page.locator("header .header-row > a").first()
		await expectArrivalInPlace(page, () => brand.click(), heading)
	})
}

test("«Alle tjenester» on /sok", async ({ page }) => {
	await open(page, "/sok", 1280, 700)
	const nav = page.locator(".header-nav")
	await expectArrivalInPlace(
		page,
		() => nav.getByRole("link", { name: "Alle tjenester" }).click(),
		/treff$/
	)
})

test("«Kommuner» on /kommune in the desktop nav", async ({ page }) => {
	await open(page, "/kommune", 1280, 400)
	const nav = page.locator(".header-nav")
	await expectArrivalInPlace(
		page,
		() => nav.getByRole("link", { name: "Kommuner" }).click(),
		/^Hjelpetjenester per kommune$/
	)
})

// Review Focus 5: the Meny closes and focus lands on the heading, not on the trigger.
test("«Kommuner» on /kommune in the Meny", async ({ page }) => {
	await open(page, "/kommune", 375, 700)
	const menu = page.locator("details.header-menu")
	await menu.locator("summary").click()
	await expectArrivalInPlace(
		page,
		() => menu.getByRole("link", { name: "Kommuner" }).click(),
		/^Hjelpetjenester per kommune$/
	)
	await expect(menu).not.toHaveAttribute("open")
})

test("the acute strip on /sok?category=nodtjenester", async ({ page }) => {
	await open(page, "/sok?category=nodtjenester", 1280, 700)
	await expectArrivalInPlace(
		page,
		() => page.getByRole("link", { name: "Alle nødtjenester" }).click(),
		/treff$/
	)
})

// The press writes nothing on the entry, so the entries ahead survive: Forward stays enabled,
// which also catches a pushed entry (history.length cannot here, since a push would replace the
// entry ahead). It is still an arrival: the page shows from its top and the URL stays /om (#216).
test("on /om after a Back, Forward is still enabled after the press", async ({ page }) => {
	await forceInstalled(page)
	await open(page, "/om", 375, 800)
	const bar = page.locator(".history-bar")
	const menu = page.locator("details.header-menu")
	await menu.locator("summary").click()
	await menu.getByRole("link", { name: "Kommuner" }).click()
	await expect(page).toHaveURL(/\/kommune$/)
	await bar.getByRole("button", { name: "Tilbake" }).click()
	await expect(page).toHaveURL(/\/om$/)
	// Back's own arrival scrolls to the top and focuses the heading; wait for it, or it could undo
	// the scroll below.
	await expect(page.getByRole("heading", { level: 1, name: /^Om Varde og ansvar$/ })).toBeFocused()
	await page.evaluate(() => window.scrollTo(0, 600))
	await expectArrivalInPlace(
		page,
		() => page.getByRole("contentinfo").getByRole("link", { name: "Om Varde og ansvar" }).click(),
		/^Om Varde og ansvar$/
	)
	await expect(bar.getByRole("button", { name: "Fremover" })).toBeEnabled()
})
