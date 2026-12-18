import { render, screen } from "@testing-library/react"
import { expect, test } from "vitest"
import { fill, fillNodes } from "../src/i18n/fill.ts"

test("fill leaves a placeholder named like an inherited key empty", () => {
	expect(fill("{count} tilbud{constructor}", { count: 3 })).toBe("3 tilbud")
})

test("fillNodes puts each node where its placeholder was", () => {
	render(<p>{fillNodes("Skriv til {address} i dag.", { address: <strong>a@b.no</strong> })}</p>)
	expect(screen.getByText("a@b.no").tagName).toBe("STRONG")
	expect(screen.getByText(/Skriv til/).textContent).toBe("Skriv til a@b.no i dag.")
})

test("a placeholder with no node stays visible as text, so a typo in a key shows", () => {
	render(<p>{fillNodes("Skriv til {adress}.", { address: <strong>a@b.no</strong> })}</p>)
	expect(screen.getByText("Skriv til {adress}.")).toBeInTheDocument()
})

test("a placeholder named like an inherited key still stays visible as text", () => {
	render(<p>{fillNodes("Skriv til {constructor}.", { address: <strong>a@b.no</strong> })}</p>)
	expect(screen.getByText("Skriv til {constructor}.")).toBeInTheDocument()
})
