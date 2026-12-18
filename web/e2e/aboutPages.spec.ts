import { expect, test } from "@playwright/test"
import { hydrated, settle } from "./helpers.ts"

// The VardeBot line on /om is a plain anchor with a fragment (spec: Routes and pages), so a
// click is a full load of /kilder that lands on the heading, below the sticky header.
test("the VardeBot line on /om lands on the VardeBot heading on /kilder", async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 720 })
	await page.goto("/om")
	await hydrated(page)
	await page.getByRole("article").getByRole("link", { name: "Les om VardeBot" }).click()
	await expect(page).toHaveURL(/\/kilder#vardebot$/)
	await page.evaluate(() => document.fonts.ready)
	const header = await page.getByRole("banner").boundingBox()
	const heading = await page.locator("#vardebot").boundingBox()
	if (!header || !heading) throw new Error("no box")
	expect(heading.y).toBeGreaterThanOrEqual(header.y + header.height)
	expect(heading.y).toBeLessThan(720)
})

// Review Focus 3: the old anchors on /om are gone. An old bookmark lands at the top of /om,
// whose bottom lines link both new pages.
for (const hash of ["#vardebot", "#kilder-og-lisenser", "#personvern-ledere"]) {
	test(`an old bookmark /om${hash} lands at the top of /om with links to both new pages`, async ({
		page,
	}) => {
		const errors: string[] = []
		page.on("pageerror", (error) => errors.push(error.message))
		await page.setViewportSize({ width: 375, height: 812 })
		await page.goto(`/om${hash}`)
		await settle(page)
		await hydrated(page)
		await expect(page.getByRole("heading", { level: 1, name: "Om Varde og ansvar" })).toBeVisible()
		expect(await page.evaluate(() => Math.round(window.scrollY))).toBe(0)
		const article = page.getByRole("article")
		await expect(article.getByRole("link", { name: "Les om VardeBot" })).toHaveAttribute(
			"href",
			"/kilder#vardebot"
		)
		await expect(article.getByRole("link", { name: "Se alle kilder og lisenser" })).toHaveAttribute(
			"href",
			"/kilder"
		)
		expect(errors).toEqual([])
	})
}
