import { expect, type Page, test } from "@playwright/test"
import { hydrated, noHorizontalScroll, setTheme, settle, THEMES } from "./helpers.ts"

// 1920: the footer is one row there, so the 113 target must not reach the links.
const widths = [375, 1280, 1920]
const paths = ["/", "/en/"] as const

for (const width of widths) {
	for (const path of paths) {
		test(`${path} footer 113: tight word spacing, 44 px target at ${width} px`, async ({
			page,
		}) => {
			await page.setViewportSize({ width, height: 812 })
			await page.goto(path)
			await settle(page)
			const link = page.getByRole("contentinfo").getByRole("link", { name: "113", exact: true })
			await link.scrollIntoViewIfNeeded()
			const m = await link.evaluate((a) => {
				const glyphRange = document.createRange()
				glyphRange.selectNodeContents(a)
				const glyph = glyphRange.getBoundingClientRect()
				const prev = a.previousSibling as Text
				const next = a.nextSibling as Text
				const trimmed = document.createRange()
				trimmed.setStart(prev, 0)
				trimmed.setEnd(prev, prev.data.trimEnd().length)
				const prevRect = [...trimmed.getClientRects()].pop() as DOMRect
				const nextRange = document.createRange()
				nextRange.setStart(next, 0)
				nextRange.setEnd(next, 1)
				const nextRect = nextRange.getBoundingClientRect()
				// Walk outward from the number's centre while the point still hits the link.
				const hit = (x: number, y: number) => document.elementFromPoint(x, y) === a
				const cx = Math.round(glyph.x + glyph.width / 2)
				const cy = Math.round(glyph.y + glyph.height / 2)
				let left = cx
				let right = cx
				let top = cy
				let bottom = cy
				while (hit(left - 1, cy)) left--
				while (hit(right + 1, cy)) right++
				while (hit(cx, top - 1)) top--
				while (hit(cx, bottom + 1)) bottom++
				return {
					before: glyph.left - prevRect.right,
					after: nextRect.left - glyph.right,
					hitW: right - left + 1,
					hitH: bottom - top + 1,
				}
			})
			// A normal word space at 14 px is about 3.5 px; allow a little for kerning and rounding.
			expect(m.before).toBeLessThanOrEqual(6)
			expect(m.after).toBeLessThanOrEqual(2)
			// The scan has a one-pixel rounding tolerance at each edge.
			expect(m.hitW).toBeGreaterThanOrEqual(43)
			expect(m.hitH).toBeGreaterThanOrEqual(43)
		})
	}
}

type Box = { label: string; top: number; bottom: number; height: number; link: boolean }

function rowsOf(boxes: Box[]): Box[][] {
	const rows: Box[][] = []
	for (const box of [...boxes].sort((a, b) => a.top - b.top)) {
		const row = rows.find((r) => Math.abs(r[0].top - box.top) < 4)
		if (row) row.push(box)
		else rows.push([box])
	}
	return rows
}

// Every footer control except the 113 link (its 44 px target is an ::after box, checked above).
async function footerControls(page: Page): Promise<Box[]> {
	return page.evaluate(() =>
		[...document.querySelectorAll<HTMLElement>("footer a, footer button")]
			.filter((el) => !el.closest(".footer-liability"))
			.map((el) => {
				const r = el.getBoundingClientRect()
				return {
					// biome-ignore lint/performance/useDomNodeTextContent: the label is the rendered text, so innerText is the point
					label: el.innerText.trim() || el.querySelector(".visually-hidden")?.textContent || "",
					top: r.top,
					bottom: r.bottom,
					height: r.height,
					link: el.classList.contains("footer-link"),
				}
			})
	)
}

// Spec 2026-12-18 (Guards, Height), tightened for issue #215: one row of four groups from 1024 px,
// at most 120 px tall with a mouse (111 px, 119 px where the Personvern sentence wraps).
// Review Focus 4: both themes.
for (const width of [1024, 1280, 1600, 1920]) {
	for (const theme of THEMES) {
		for (const path of paths) {
			test(`footer ${path} at ${width} px (${theme}): one row, 120 px at most`, async ({
				page,
			}) => {
				await page.setViewportSize({ width, height: 950 })
				await setTheme(page, theme)
				await page.goto(path)
				await settle(page)
				const m = await page.locator(".footer-row").evaluate((row) => ({
					height: (row.closest("footer") as Element).getBoundingClientRect().height,
					tops: [...row.children].map((g) => Math.round(g.getBoundingClientRect().top)),
					lefts: [...row.children].map((g) => g.getBoundingClientRect().left),
				}))
				expect(m.height).toBeLessThanOrEqual(120)
				// Four groups side by side: each starts right of the one before it, and none starts
				// lower than the brand's top plus the toolbar's 10 px pull-up.
				for (let i = 1; i < 4; i++) expect(m.lefts[i]).toBeGreaterThan(m.lefts[i - 1])
				expect(Math.max(...m.tops) - Math.min(...m.tops)).toBeLessThanOrEqual(12)
			})
		}
	}
}

// My ruling 18.12: from 768 px the brand mark and the two column labels share one center line,
// and from 1024 px the toolbar's controls sit on it too.
for (const width of [768, 1024, 1280, 1600, 1920]) {
	for (const path of paths) {
		test(`footer ${path} at ${width} px: the mark, the labels and the toolbar share a center line`, async ({
			page,
		}) => {
			await page.setViewportSize({ width, height: 950 })
			await page.goto(path)
			await settle(page)
			const centers = await page.evaluate((wide) => {
				const selectors = [
					".footer-mark",
					".footer-col-about .footer-label",
					".footer-col-privacy .footer-label",
				]
				if (wide) selectors.push(".footer-bar .footer-tip-host")
				return selectors.map((s) => {
					const r = (document.querySelector(`footer ${s}`) as Element).getBoundingClientRect()
					return r.top + r.height / 2
				})
			}, width >= 1024)
			expect(Math.max(...centers) - Math.min(...centers)).toBeLessThanOrEqual(1)
		})
	}
}

// The stacked heights, measured on the build (Task 4 Step 2), within 2 px.
const STACKED = {
	"/": { 320: 283, 375: 283, 768: 149 },
	"/en/": { 320: 283, 375: 283, 768: 149 },
} as const
for (const path of paths) {
	for (const width of [320, 375, 768] as const) {
		test(`the footer on ${path} is ${STACKED[path][width]} px tall at ${width} px`, async ({
			page,
		}) => {
			await page.setViewportSize({ width, height: 900 })
			await page.goto(path)
			await settle(page)
			const h = await page.locator("footer").evaluate((f) => f.getBoundingClientRect().height)
			expect(Math.abs(h - STACKED[path][width])).toBeLessThanOrEqual(2)
		})
	}
}

// Every toolbar control is 44 px at every width. The column links are 44 px rows too, except
// with a mouse from 1024 px, where they are 32 px rows (issue #215); a link that wraps to two
// lines grows, and the two columns' rows share their bottom edges either way.
async function rowsAlign(page: Page, width: number, touch: boolean) {
	const linkRow = !touch && width >= 1024 ? 32 : 44
	const controls = (await footerControls(page)).filter((c) => !c.link)
	const links = await page.evaluate(() =>
		[...document.querySelectorAll("footer .footer-link")].map((a) => ({
			label: a.textContent?.trim() ?? "",
			height: a.getBoundingClientRect().height,
		}))
	)
	for (const row of rowsOf(controls)) {
		for (const box of row) expect(box.height, box.label).toBeCloseTo(44, 0)
		const bottoms = row.map((b) => b.bottom)
		expect(Math.max(...bottoms) - Math.min(...bottoms)).toBeLessThan(1)
	}
	for (const link of links) {
		expect(link.height, link.label).toBeGreaterThanOrEqual(linkRow - 0.5)
		// One line of text, or two where the Personvern sentence wraps (40 px of text).
		expect(link.height, link.label).toBeLessThanOrEqual(Math.max(linkRow, 40) + 1.5)
	}
	const cols = await page.evaluate(() =>
		[".footer-col-about", ".footer-col-privacy"].map((s) =>
			[...document.querySelectorAll(`${s} .footer-link`)].map(
				(a) => a.getBoundingClientRect().bottom
			)
		)
	)
	for (let i = 0; i < 2; i++) expect(Math.abs(cols[0][i] - cols[1][i])).toBeLessThan(1)
}

for (const width of [320, 375, 768, 1024, 1280, 1366, 1600, 1920]) {
	for (const path of paths) {
		test(`footer ${path} at ${width} px: 44 px controls, link rows line up across columns`, async ({
			page,
		}) => {
			await page.setViewportSize({ width, height: 900 })
			await page.goto(path)
			await settle(page)
			await rowsAlign(page, width, false)
		})
	}
}

test.describe("touch", () => {
	test.use({ hasTouch: true })
	for (const width of [1024, 1920]) {
		for (const path of paths) {
			test(`on a touch screen the footer ${path} at ${width} px keeps 44 px link rows`, async ({
				page,
			}) => {
				await page.setViewportSize({ width, height: 900 })
				await page.goto(path)
				await settle(page)
				await rowsAlign(page, width, true)
			})
		}
	}
})

for (const width of [320, 375, 768]) {
	test(`at ${width} px the flag glyph lines up with the text edge`, async ({ page }) => {
		await page.setViewportSize({ width, height: 812 })
		await page.goto("/")
		await settle(page)
		const m = await page.evaluate(() => ({
			glyph: (document.querySelector("footer .footer-bar a svg") as Element).getBoundingClientRect()
				.left,
			text: (document.querySelector("footer .footer-liability") as Element).getBoundingClientRect()
				.left,
		}))
		expect(Math.abs(m.glyph - m.text)).toBeLessThanOrEqual(1)
	})
}

// Spec: Tooltips. Above the control, at least 15 px from both viewport edges, hoverable, and
// Escape hides them. The centered English GitHub tip is the tight one.
for (const width of [320, 375, 768, 1024, 1920]) {
	for (const path of paths) {
		test(`footer tooltips on ${path} at ${width} px sit above their control, on screen`, async ({
			page,
		}) => {
			await page.setViewportSize({ width, height: 900 })
			await page.goto(path)
			await settle(page)
			const hosts = page.locator("footer .footer-tip-host")
			await expect(hosts).toHaveCount(5)
			for (let i = 0; i < 5; i++) {
				const host = hosts.nth(i)
				await host.hover()
				const tip = host.locator(".footer-tip")
				await expect(tip).toBeVisible()
				const m = await host.evaluate((el) => {
					const h = el.getBoundingClientRect()
					const b = (el.querySelector(".footer-tip-bubble") as Element).getBoundingClientRect()
					const t = (el.querySelector(".footer-tip") as Element).getBoundingClientRect()
					return {
						hostTop: h.top,
						hostLeft: h.left,
						hostRight: h.right,
						tipLeft: t.left,
						tipRight: t.right,
						tipBottom: t.bottom,
						left: b.left,
						right: b.right,
						vw: document.documentElement.clientWidth,
						hostX: h.left + h.width / 2,
						hostY: h.top + h.height / 2,
						bubbleX: b.left + b.width / 2,
						bubbleY: b.top + b.height / 2,
					}
				})
				expect(m.tipBottom).toBeLessThanOrEqual(m.hostTop + 1)
				// The hover area covers the whole top of the control, so straight up from any point
				// of it reaches the tooltip (WCAG 1.4.13).
				expect(m.tipLeft).toBeLessThanOrEqual(m.hostLeft + 1)
				expect(m.tipRight).toBeGreaterThanOrEqual(m.hostRight - 1)
				expect(m.left).toBeGreaterThanOrEqual(15)
				expect(m.right).toBeLessThanOrEqual(m.vw - 15)
				// The tooltip must stay open at every step of the path, not only at its end, so one that
				// flickers closed on the way fails (#216). isVisible() reads the state now, no retry. Steps
				// are 2 px apart at most, so the path cannot jump the tooltip's 6 px hover bridge.
				const along = async (x0: number, y0: number, x1: number, y1: number) => {
					const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 2))
					for (let s = 1; s <= steps; s++) {
						await page.mouse.move(x0 + ((x1 - x0) * s) / steps, y0 + ((y1 - y0) * s) / steps)
						expect(await tip.isVisible(), `step ${s} of ${steps} to (${x1}, ${y1})`).toBe(true)
					}
				}
				// Up from the control first, then along the bubble: the wide GitHub bubble sits right of
				// its 44 px host, so a straight diagonal would leave the host past its corner.
				await along(m.hostX, m.hostY, m.hostX, m.bubbleY)
				await along(m.hostX, m.bubbleY, m.bubbleX, m.bubbleY)
				// Straight up from the left edge of the square flag and GitHub boxes, whose bubbles start
				// 12 px in. The pill buttons are circles, so their corners are not part of the control.
				if (i < 2) {
					await host.hover({ position: { x: 2, y: 22 } })
					await expect(tip).toBeVisible()
					await along(m.hostLeft + 2, m.hostTop + 22, m.hostLeft + 2, m.bubbleY)
				}
			}
			await page.keyboard.press("Escape")
			await expect(hosts.nth(4).locator(".footer-tip")).toBeHidden()
		})
	}
}

// Keyboard users get the tooltip on :focus-visible. Shift+Tab from GitHub is a real keyboard move
// onto the flag.
test("the flag tooltip shows on keyboard focus", async ({ page }) => {
	await page.setViewportSize({ width: 1920, height: 950 })
	await page.goto("/")
	await settle(page)
	await page.getByRole("contentinfo").getByRole("link", { name: "Kildekode på GitHub" }).focus()
	await page.keyboard.press("Shift+Tab")
	const flag = page.getByRole("contentinfo").getByRole("link", { name: "Meld feil" })
	await expect(flag).toBeFocused()
	await expect(flag.locator(".footer-tip")).toBeVisible()
})

// A one-line column link's box is as wide as its text; a wrapped one never wider than its column.
for (const width of [320, 1280]) {
	test(`at ${width} px each column link hugs its text`, async ({ page }) => {
		await page.setViewportSize({ width, height: 900 })
		await page.goto("/")
		await settle(page)
		const links = await page.evaluate(() =>
			[...document.querySelectorAll<HTMLElement>("footer .footer-link")].map((a) => {
				const range = document.createRange()
				range.selectNodeContents(a)
				const lines = new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size
				return {
					// biome-ignore lint/performance/useDomNodeTextContent: the rendered text names it
					label: a.innerText,
					lines,
					box: a.getBoundingClientRect().width,
					text: range.getBoundingClientRect().width,
					col: (a.parentElement as Element).getBoundingClientRect().width,
				}
			})
		)
		for (const l of links) {
			if (l.lines === 1) expect(Math.abs(l.box - l.text), l.label).toBeLessThanOrEqual(1)
			else expect(l.box, l.label).toBeLessThanOrEqual(l.col + 0.5)
		}
	})
}

// From 1600 px the footer uses the page's four 16 px-gap columns, the grid /personvern lays out
// (main.css, .about-layout): groups 1 to 3 start at columns 1 to 3, the toolbar ends at the
// content box's right edge. /sok is not the reference: its cards sit beside a 280 px sidebar.
for (const width of [1600, 1920]) {
	test(`at ${width} px the footer groups line up with the page's four columns`, async ({
		page,
	}) => {
		await page.setViewportSize({ width, height: 900 })
		await page.goto("/personvern")
		await settle(page)
		const m = await page.evaluate(() => {
			const main = document.querySelector("main") as HTMLElement
			const cs = getComputedStyle(main)
			const padL = Number.parseFloat(cs.paddingLeft)
			const padR = Number.parseFloat(cs.paddingRight)
			const left = main.getBoundingClientRect().left + padL
			const col = (main.clientWidth - padL - padR - 3 * 16) / 4
			const groups = [...(document.querySelector(".footer-row") as Element).children].map((g) =>
				g.getBoundingClientRect()
			)
			const bar = (document.querySelector(".footer-bar") as Element).lastElementChild as Element
			return {
				columnLefts: [0, 1, 2].map((i) => left + i * (col + 16)),
				groupLefts: groups.slice(0, 3).map((r) => r.left),
				// The page's own grid agrees: the side nav in column 1, the text from column 2.
				nav: (document.querySelector(".about-nav") as Element).getBoundingClientRect().left,
				article: (document.querySelector(".about-article") as Element).getBoundingClientRect().left,
				contentRight: left + 4 * col + 3 * 16,
				barRight: bar.getBoundingClientRect().right,
			}
		})
		for (let i = 0; i < 3; i++)
			expect(Math.abs(m.groupLefts[i] - m.columnLefts[i])).toBeLessThanOrEqual(1)
		expect(Math.abs(m.groupLefts[0] - m.nav)).toBeLessThanOrEqual(1)
		expect(Math.abs(m.groupLefts[1] - m.article)).toBeLessThanOrEqual(1)
		expect(Math.abs(m.barRight - m.contentRight)).toBeLessThanOrEqual(1)
	})
}

for (const width of [320, 768, 1280]) {
	for (const path of paths) {
		test(`with text at 200 % the footer on ${path} at ${width} px never scrolls sideways`, async ({
			page,
		}) => {
			await page.setViewportSize({ width, height: 900 })
			await page.goto(path)
			await settle(page)
			await page.evaluate(() => {
				document.documentElement.style.fontSize = "200%"
			})
			expect(await noHorizontalScroll(page)).toBe(true)
		})
	}
}

// A word spilling into the next column never moves the document's width, so the sideways check
// above cannot see it. Red case: without overflow-wrap on .footer-col the 320 px, 200 % run fails.
for (const width of [320, 375]) {
	for (const path of paths) {
		for (const scale of ["100%", "200%"]) {
			test(`at ${width} px, ${scale} text, ${path}: no footer link overflows its column`, async ({
				page,
			}) => {
				await page.setViewportSize({ width, height: 900 })
				await page.goto(path)
				await settle(page)
				await page.evaluate((s) => {
					document.documentElement.style.fontSize = s
				}, scale)
				// A 1fr track grows to a long word's min-content, so the link never overflows its
				// own box; the defect shows as a link or column running past its container.
				const m = await page.evaluate(() => {
					const row = document.querySelector(".footer-row") as HTMLElement
					const rcs = getComputedStyle(row)
					const rowRight = row.getBoundingClientRect().right - Number.parseFloat(rcs.paddingRight)
					const links = [...document.querySelectorAll<HTMLElement>("footer .footer-link")]
					const [a, b] = [".footer-col-about", ".footer-col-privacy"].map((s) =>
						(document.querySelector(s) as Element).getBoundingClientRect()
					)
					return {
						overflowing: links
							.filter(
								(l) =>
									l.scrollWidth > l.clientWidth ||
									l.getBoundingClientRect().right >
										(l.parentElement as Element).getBoundingClientRect().right + 0.5
							)
							// biome-ignore lint/performance/useDomNodeTextContent: the rendered text names it
							.map((l) => l.innerText),
						overlap: a.right > b.left + 0.5 && a.top < b.bottom && b.top < a.bottom,
						pastRow: b.right > rowRight + 0.5,
					}
				})
				expect(m.overflowing).toEqual([])
				expect(m.overlap).toBe(false)
				expect(m.pastRow).toBe(false)
			})
		}
	}
}

test("forced colors: the divider keeps a border, focus is Highlight, the pressed pill stays marked", async ({
	page,
}) => {
	await page.setViewportSize({ width: 1280, height: 900 })
	await page.emulateMedia({ forcedColors: "active" })
	await setTheme(page, "dark")
	await page.goto("/")
	await settle(page)
	const divider = await page.locator("footer .footer-divider").evaluate((el) => {
		const s = getComputedStyle(el)
		return { style: s.borderInlineStartStyle, width: Number.parseFloat(s.borderInlineStartWidth) }
	})
	expect(divider.style).toBe("solid")
	expect(divider.width).toBeGreaterThanOrEqual(1)
	const flag = page.getByRole("contentinfo").getByRole("link", { name: "Meld feil" })
	await page.getByRole("contentinfo").getByRole("link", { name: "Kildekode på GitHub" }).focus()
	await page.keyboard.press("Shift+Tab")
	await expect(flag).toBeFocused()
	const outline = await flag.evaluate((el) => getComputedStyle(el).outlineColor)
	const highlight = await page.evaluate(() => {
		const probe = document.createElement("span")
		probe.style.color = "Highlight"
		document.body.append(probe)
		const color = getComputedStyle(probe).color
		probe.remove()
		return color
	})
	// Chromium's emulated forced colors paint this color with or without the footer rule, so the
	// assertion pins the result, not the rule.
	expect(outline).toBe(highlight)
	const pressed = page.locator('footer .theme-pill-btn[aria-pressed="true"]')
	await expect(pressed).toHaveCount(1)
	const border = await pressed.evaluate((el) => {
		const s = getComputedStyle(el)
		return { style: s.borderTopStyle, width: Number.parseFloat(s.borderTopWidth) }
	})
	expect(border.style).toBe("solid")
	expect(border.width).toBeGreaterThanOrEqual(2)
})

// Each footer control's center hits that control, on the stacked layouts where the 113 box and
// the columns sit closest.
for (const width of [320, 375, 768]) {
	test(`at ${width} px every footer control's center hits that control`, async ({ page }) => {
		await page.setViewportSize({ width, height: 900 })
		await page.goto("/")
		await settle(page)
		await page.locator("footer").scrollIntoViewIfNeeded()
		const missed = await page.evaluate(() =>
			[...document.querySelectorAll<HTMLElement>("footer a, footer button")]
				.filter((el) => !el.closest(".footer-liability"))
				.filter((el) => {
					el.scrollIntoView({ block: "center" })
					const r = el.getBoundingClientRect()
					const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
					return !(at && el.contains(at))
				})
				// biome-ignore lint/performance/useDomNodeTextContent: the rendered text names it
				.map((el) => el.innerText || el.getAttribute("href"))
		)
		expect(missed).toEqual([])
	})
}

// Spec 2026-12-18: a press on the footer link to the page shown adds no entry, shows the page
// from its top and focuses the h1. Review Focus 2: Enter does the same as a click.
for (const [path, name, heading] of [
	["/om", "Om Varde og ansvar", /^Om Varde og ansvar$/],
	["/kilder", "Kilder og lisenser", /^Kilder og lisenser$/],
	["/personvern", /^Ingen sporing/, /^Personvern$/],
] as const) {
	for (const how of ["click", "Enter"] as const) {
		test(`on ${path} the footer's own link (${how}) goes to the top without a new entry`, async ({
			page,
		}) => {
			await page.setViewportSize({ width: 375, height: 812 })
			await page.goto(path)
			await settle(page)
			await hydrated(page)
			const before = await page.evaluate(() => history.length)
			const link = page.getByRole("contentinfo").getByRole("link", { name })
			if (how === "click") await link.click()
			else {
				await link.focus()
				await page.keyboard.press("Enter")
			}
			await expect(page.getByRole("heading", { level: 1, name: heading })).toBeFocused()
			expect(await page.evaluate(() => Math.round(window.scrollY))).toBe(0)
			expect(await page.evaluate(() => history.length)).toBe(before)
		})
	}
}

// Review Focus 3: the history link on /personvern itself is a same-page fragment jump. It lands on
// the guide heading, and Back returns to the footer.
test("on /personvern «Slik sletter du historikken» jumps to the guide and Back returns", async ({
	page,
}) => {
	await page.setViewportSize({ width: 375, height: 812 })
	await page.goto("/personvern")
	await settle(page)
	await hydrated(page)
	const link = page
		.getByRole("contentinfo")
		.getByRole("link", { name: "Slik sletter du historikken" })
	await link.scrollIntoViewIfNeeded()
	const footerY = await page.evaluate(() => Math.round(window.scrollY))
	await link.click()
	await expect(page).toHaveURL(/\/personvern#slett-historikk$/)
	await expect(page.locator("#slett-historikk")).toBeInViewport()
	await page.goBack()
	await expect(page).toHaveURL(/\/personvern$/)
	await expect.poll(() => page.evaluate(() => Math.round(window.scrollY))).toBe(footerY)
})
