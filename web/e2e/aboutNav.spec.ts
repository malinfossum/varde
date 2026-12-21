import { expect, type Locator, type Page, test } from "@playwright/test"
import { axeViolations, hydrated, noHorizontalScroll, setTheme, settle, THEMES } from "./helpers.ts"

const PATHS = ["/om", "/en/om", "/personvern", "/en/personvern", "/kilder", "/en/kilder"]
const nav = (page: Page) => page.getByRole("navigation", { name: "Sider om Varde" })

async function open(page: Page, path: string, width: number, height = 900) {
	await page.setViewportSize({ width, height })
	await page.goto(path)
	await settle(page)
	await hydrated(page)
}

// The nav lines up with the header brand; from 1600 px the text starts at card column 2
// (measured in the brainstorm: 444 px at 1600, 524 px at 1920).
for (const width of [1024, 1280, 1600, 1920]) {
	test(`at ${width} px the side nav starts at the brand's left edge`, async ({ page }) => {
		await open(page, "/personvern", width)
		const m = await page.evaluate(() => {
			const brand = document.querySelector("header .header-row > a") as HTMLElement
			const navEl = document.querySelector(".about-nav") as HTMLElement
			const article = document.querySelector(".about-article") as HTMLElement
			const main = document.querySelector("main") as HTMLElement
			const cs = getComputedStyle(main)
			const padL = Number.parseFloat(cs.paddingLeft)
			const padR = Number.parseFloat(cs.paddingRight)
			const contentLeft = main.getBoundingClientRect().left + padL
			const col = (main.clientWidth - padL - padR - 3 * 16) / 4
			return {
				brand: brand.getBoundingClientRect().left,
				nav: navEl.getBoundingClientRect().left,
				text: article.getBoundingClientRect().left,
				col2: contentLeft + col + 16,
			}
		})
		expect(Math.abs(m.nav - m.brand)).toBeLessThanOrEqual(1)
		if (width >= 1600) {
			expect(Math.abs(m.text - m.col2)).toBeLessThanOrEqual(1)
			expect(Math.round(m.text)).toBe(width === 1600 ? 444 : 524)
		}
	})
}

// Each link row is a 44 px target (spec, Layout), measured on the rendered rows.
for (const width of [1024, 1600]) {
	test(`at ${width} px every side-nav row is 44 px tall`, async ({ page }) => {
		await open(page, "/personvern", width)
		const heights = await nav(page)
			.getByRole("link")
			.evaluateAll((links) => links.map((a) => a.getBoundingClientRect().height))
		expect(heights).toEqual([44, 44, 44])
	})
}

for (const width of [375, 768]) {
	test(`at ${width} px the side nav is not in the accessibility tree`, async ({ page }) => {
		await open(page, "/personvern", width)
		await expect(nav(page)).toHaveCount(0)
		await expect(page.locator(".about-nav")).toBeHidden()
	})
}

// Rhythm: 48 px between the h1, each section and the bottom lines.
for (const width of [375, 1280]) {
	test(`at ${width} px every section gap on /om is 48 px`, async ({ page }) => {
		await open(page, "/om", width)
		const gaps = await page.evaluate(() => {
			const kids = [...(document.querySelector(".about-article") as HTMLElement).children]
			return kids.slice(1).map((el, i) => {
				const prev = (kids[i] as HTMLElement).getBoundingClientRect()
				return Math.round(el.getBoundingClientRect().top - prev.bottom)
			})
		})
		expect(gaps.length).toBeGreaterThan(4)
		for (const gap of gaps) expect(gap).toBe(48)
	})
}

test("a side-nav click moves focus to the new page's h1", async ({ page }) => {
	await open(page, "/om", 1280)
	await nav(page).getByRole("link", { name: "Personvern" }).click()
	await expect(page).toHaveURL(/\/personvern$/)
	await expect(page.getByRole("heading", { level: 1, name: "Personvern" })).toBeFocused()
})

// Pressing the current page's link adds no history entry, scrolls to the top and focuses the h1.
// Review Focus 5: Enter does the same as a click.
for (const how of ["click", "Enter"] as const) {
	test(`the current page's link (${how}) goes to the top without a new history entry`, async ({
		page,
	}) => {
		await open(page, "/personvern", 1280, 720)
		await page.evaluate(() => window.scrollTo(0, 800))
		await expect.poll(() => page.evaluate(() => Math.round(window.scrollY))).toBeGreaterThan(0)
		const before = await page.evaluate(() => history.length)
		const current = nav(page).getByRole("link", { name: "Personvern" })
		if (how === "click") await current.click()
		else {
			await current.focus()
			await page.keyboard.press("Enter")
		}
		await expect(page.getByRole("heading", { level: 1, name: "Personvern" })).toBeFocused()
		expect(await page.evaluate(() => Math.round(window.scrollY))).toBe(0)
		expect(await page.evaluate(() => history.length)).toBe(before)
		await expect(page).toHaveURL(/\/personvern$/)
	})
}

// Whether the link has a layout box and sits inside the viewport, read in the browser.
const shownOnScreen = (link: Locator) =>
	link.evaluate((a) => {
		const box = a.getBoundingClientRect()
		return (
			a.checkVisibility() &&
			box.bottom >= 0 &&
			box.top <= window.innerHeight &&
			box.right >= 0 &&
			box.left <= window.innerWidth
		)
	})

// Review Focus 4: Back returns to the page left, with focus on the link the visitor followed
// (the router's return-to-link rule), never on <body>. /om links to /personvern and /kilder from
// the side nav, the article and the footer; issue #211 was Back picking the first visible one.
const followed = [
	{
		name: "a side-nav link",
		width: 1280,
		link: (page: Page) => nav(page).getByRole("link", { name: "Personvern" }),
		to: /\/personvern$/,
		earlier: undefined,
	},
	{
		name: "the article's sources link, below the side nav's",
		width: 1280,
		link: (page: Page) =>
			page.locator(".about-article").getByRole("link", { name: "Se alle kilder og lisenser" }),
		to: /\/kilder$/,
		earlier: (page: Page) => nav(page).getByRole("link", { name: "Kilder og lisenser" }),
	},
	{
		name: "the footer's privacy note, below the article's privacy line",
		width: 375,
		link: (page: Page) =>
			page.getByRole("contentinfo").getByRole("link", { name: /Ingen sporing/ }),
		to: /\/personvern$/,
		earlier: (page: Page) =>
			page.locator(".about-article").getByRole("link", { name: "Personvern", exact: true }),
	},
]
// `earlier` is a link with the same href before the followed one in the DOM. It must be on screen
// after Back too, or the old first-on-screen rule would pass the case without the fix.
for (const { name, width, link, to, earlier } of followed) {
	test(`at ${width} px Back after ${name} focuses that same link on /om`, async ({ page }) => {
		await open(page, "/om", width)
		await link(page).click()
		await expect(page).toHaveURL(to)
		await page.goBack()
		await expect(page).toHaveURL(/\/om$/)
		await expect(link(page)).toBeFocused()
		expect(await shownOnScreen(link(page))).toBe(true)
		if (earlier) expect(await shownOnScreen(earlier(page))).toBe(true)
	})
}

test("under forced colors only the current link keeps its bar", async ({ page }) => {
	await page.emulateMedia({ forcedColors: "active" })
	await open(page, "/kilder", 1280)
	const bars = await nav(page)
		.getByRole("link")
		.evaluateAll((links) =>
			links.map((a) => {
				const s = getComputedStyle(a)
				return {
					current: a.getAttribute("aria-current") === "page",
					style: s.borderInlineStartStyle,
					width: Number.parseFloat(s.borderInlineStartWidth),
				}
			})
		)
	expect(bars).toEqual([
		{ current: false, style: "none", width: 0 },
		{ current: false, style: "none", width: 0 },
		{ current: true, style: "solid", width: 3 },
	])
})

// Full axe in a real browser, where contrast and link-in-text-block can be measured. It includes
// landmark-unique: every navigation landmark has its own name (the footer's «Om nettstedet», the
// header's «Hovedmeny», the side nav's «Sider om Varde»).
for (const theme of THEMES) {
	for (const width of [375, 1280]) {
		for (const path of PATHS) {
			test(`${path} at ${width} px (${theme}) passes axe`, async ({ page }) => {
				await setTheme(page, theme)
				await open(page, path, width)
				const violations = await axeViolations(page)
				expect(violations).toEqual([])
			})
		}
	}
}

// 200 % text, not zoom: the 15rem nav takes 480 px, and nothing may scroll sideways.
for (const width of [1024, 1280]) {
	for (const path of PATHS) {
		test(`${path} at ${width} px with a 32 px root font never scrolls sideways`, async ({
			page,
		}) => {
			await open(page, path, width)
			await page.addStyleTag({ content: "html { font-size: 32px }" })
			await page.evaluate(() => document.fonts.ready)
			expect(await noHorizontalScroll(page)).toBe(true)
		})
	}
}

// The history guide (spec: The history guide).
for (const width of [320, 375, 1280]) {
	test(`at ${width} px every browser row in the guide is at least 44 px tall`, async ({ page }) => {
		await open(page, "/personvern", width)
		const heights = await page
			.locator("section[aria-labelledby='slett-historikk'] summary")
			.evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height))
		expect(heights).toHaveLength(4)
		for (const h of heights) expect(h).toBeGreaterThanOrEqual(44)
	})
}

test("under reduced motion the guide's chevron does not animate", async ({ page }) => {
	await page.emulateMedia({ reducedMotion: "reduce" })
	await open(page, "/personvern", 1280)
	const durations = await page
		.locator(".history-chevron")
		.evaluateAll((els) => els.map((el) => getComputedStyle(el).transitionDuration))
	expect(durations).toEqual(["0s", "0s", "0s", "0s"])
})

// The checks above run with every block closed, and axe skips what does not render. Open them
// all so the muted h3s, the steps and the source links are measured too.
for (const theme of THEMES) {
	for (const width of [320, 1280]) {
		test(`the guide with every block open at ${width} px (${theme}) passes axe and never scrolls sideways`, async ({
			page,
		}) => {
			await setTheme(page, theme)
			await open(page, "/personvern", width)
			await page
				.locator("section[aria-labelledby='slett-historikk'] details")
				.evaluateAll((els) => {
					for (const el of els) (el as HTMLDetailsElement).open = true
				})
			expect(await noHorizontalScroll(page)).toBe(true)
			expect(await axeViolations(page)).toEqual([])
		})
	}
}
