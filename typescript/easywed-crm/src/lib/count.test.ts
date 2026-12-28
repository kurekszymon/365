import { expect, test } from "vitest";
import { parseCount } from "#/lib/count";

const limits = { min: 2, max: 200 };

test.each([
	["90", 90],
	[" 90 ", 90],
	["007", 7],
	["1 20", 120], // spaces inside, as in a pasted "1 200"
	["1\u00a020", 120], // the hard space Polish numbers are printed with
	["2", 2],
	["200", 200],
	["0", 2],
	["201", 200],
	["99999999999999999999999", 200],
])("%j is read as %d", (text, count) => {
	expect(parseCount(text, limits)).toBe(count);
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
	expect(parseCount(text, limits)).toBeUndefined();
});
