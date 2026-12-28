import { expect, test } from "vitest";
import { parseCount } from "#/lib/count";

test.each([
	["90", 90],
	[" 90 ", 90],
	["007", 7],
	["1 20", 120], // spaces inside, as in a pasted "1 200"
	["1\u00a020", 120], // the hard space Polish numbers are printed with
	["0", 0],
])("%j is read as %d", (text, count) => {
	expect(parseCount(text)).toBe(count);
});

test.each([
	"",
	" ",
	"-5",
	"12,5",
	"12.5",
	"1e2",
	"około 90",
])("%j is not a count, so the old number stays", (text) => {
	expect(parseCount(text)).toBeUndefined();
});
