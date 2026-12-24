import type { Alias } from "../src/services/data.ts"

export type TownMap = {
	sourceCode: string
	sourceName: string
	targetCode: string
	targetName: string
	source?: string
}
export function extraMap(place: {
	name: string
	number: string
	kommune: string
	checked: string
}): TownMap
export function townNames(name: string): string[]
export function townFiles(
	maps: readonly TownMap[],
	kommuneNames: readonly string[],
	places: readonly { number: string }[],
	source: string
): { towns: Record<string, string[]>; aliases: Alias[] }
