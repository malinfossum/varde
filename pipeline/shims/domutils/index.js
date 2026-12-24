// domutils 4.1 has the security fixes (Dependabot alerts 19-24), but it dropped isTag, which
// css-select 5 and cheerio-select 2 still call. This puts it back. Delete the folder and its two
// lines in package.json when cheerio itself uses domutils 4.
export { isTag } from "domhandler"
export * from "domutils-patched"
