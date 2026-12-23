import { expect, test } from "@playwright/test"
import { noHorizontalScroll } from "./helpers.ts"

// The title, the intro, the sections and the search button each need air, at every width.
const WIDTHS = [320, 768, 1024, 1280, 1600, 1920]

for (const width of WIDTHS) {
	test(`the kommune page has air between its parts at ${width} px`, async ({ page }) => {
		await page.setViewportSize({ width, height: 900 })
		await page.goto("/kommune/hamar")
		await expect(page.locator("#kommune-national")).toBeVisible()
		const m = await page.evaluate(() => {
			const box = (selector: string) => {
				const el = document.querySelector(selector)
				if (!el) throw new Error(`no ${selector}`)
				return el.getBoundingClientRect()
			}
			const size = (selector: string) =>
				Number.parseFloat(getComputedStyle(document.querySelector(selector) as Element).fontSize)
			const local = "section[aria-labelledby='kommune-local']"
			const national = "section[aria-labelledby='kommune-national']"
			return {
				titleToIntro: box("article h1 + p").top - box("article h1").bottom,
				introToSection: box("#kommune-local").top - box("article h1 + p").bottom,
				localToCards: box(`${local} ul`).top - box("#kommune-local").bottom,
				cardsToNational: box("#kommune-national").top - box(`${local} ul`).bottom,
				nationalToCards: box(`${national} ul`).top - box("#kommune-national").bottom,
				cardsToButton: box("article > p .btn-secondary").top - box(`${national} ul`).bottom,
				h1: size("article h1"),
				h2: size("#kommune-local"),
				h3: size(`${local} h3`),
			}
		})
		expect(m.titleToIntro).toBeGreaterThanOrEqual(12)
		expect(m.introToSection).toBeGreaterThanOrEqual(32)
		expect(m.localToCards).toBeGreaterThanOrEqual(16)
		expect(m.cardsToNational).toBeGreaterThanOrEqual(32)
		expect(m.nationalToCards).toBeGreaterThanOrEqual(16)
		expect(m.cardsToButton).toBeGreaterThanOrEqual(32)
		expect(m.h1).toBeGreaterThan(m.h2)
		expect(m.h2).toBeGreaterThan(m.h3)
		expect(await noHorizontalScroll(page)).toBe(true)
	})
}

for (const width of WIDTHS) {
	test(`the kommune index has the same heading sizes and gaps at ${width} px`, async ({ page }) => {
		await page.setViewportSize({ width, height: 900 })
		await page.goto("/kommune")
		await expect(page.locator("#fylke-0")).toBeVisible()
		const m = await page.evaluate(() => {
			const get = (selector: string) => document.querySelector(selector) as Element
			const size = (selector: string) => Number.parseFloat(getComputedStyle(get(selector)).fontSize)
			const box = (selector: string) => get(selector).getBoundingClientRect()
			return {
				titleToSection: box("#fylke-0").top - box("article h1").bottom,
				headingToList: box("section[aria-labelledby='fylke-0'] ul").top - box("#fylke-0").bottom,
				h1: size("article h1"),
				h2: size("#fylke-0"),
				row: size(".kommune-name"),
			}
		})
		expect(m.titleToSection).toBeGreaterThanOrEqual(32)
		expect(m.headingToList).toBeGreaterThanOrEqual(16)
		expect(m.h1).toBeGreaterThan(m.h2)
		expect(m.h2).toBeGreaterThan(m.row)
	})
}
