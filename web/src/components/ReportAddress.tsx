import { REPORT_ADDRESS } from "../services/contactActions.ts"

// The report address as plain text inside a sentence, so it can be copied on a device with no
// mail app, where a bare mailto: link does nothing. select-all takes the whole address in one tap.
export function ReportAddress() {
	return <strong className="select-all">{REPORT_ADDRESS}</strong>
}
