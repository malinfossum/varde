import { createElement, Fragment, type ReactNode } from "react"

// Fills {key} placeholders in a translated string. Shared by the kommune pages.
export function fill(template: string, values: Record<string, string | number>): string {
	return template.replace(/\{(\w+)\}/g, (_, key) =>
		Object.hasOwn(values, key) ? String(values[key] ?? "") : ""
	)
}

// Fills {key} placeholders with nodes, so a link or the report address can sit inside a
// translated sentence. A placeholder with no node stays as text, so a typo in a key shows on
// the page instead of vanishing. The parts go in as separate children, so they need no keys.
export function fillNodes(template: string, nodes: Record<string, ReactNode>): ReactNode {
	const parts = template.split(/(\{\w+\})/).map((part) => {
		const key = /^\{(\w+)\}$/.exec(part)?.[1]
		return key !== undefined && Object.hasOwn(nodes, key) ? nodes[key] : part
	})
	return createElement(Fragment, null, ...parts)
}
