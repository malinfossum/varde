import file from "../../../data/credits.json"

// data/credits.json, the lines the page «Kilder og lisenser» (/kilder) shows. The publish gate in
// pipeline/ reads the same file, and its CreditsFile schema checks it on every PR
// (npm run data:check), so this side trusts the shape and only names it.
export type Credit = { line: string; link: string; hosts: readonly string[] }

export const CREDITS: readonly Credit[] = file.credits
