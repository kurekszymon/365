import { expect, test } from "vitest";
import { texts } from "#/text";

test.each([
	[0, "0 gości", "0 sobót"],
	[1, "1 gość", "1 sobota"],
	[2, "2 gości", "2 soboty"],
	[4, "4 gości", "4 soboty"],
	[5, "5 gości", "5 sobót"],
	// 12 to 14 do not follow 2 to 4, and 21 does not follow 1
	[12, "12 gości", "12 sobót"],
	[21, "21 gości", "21 sobót"],
	[22, "22 gości", "22 soboty"],
	[112, "112 gości", "112 sobót"],
	[1.5, "1,5 gościa", "1,5 soboty"],
])("Polish counts %d", (count, guests, saturdays) => {
	expect(texts.pl.count.guests(count)).toBe(guests);
	expect(texts.pl.count.saturdays(count)).toBe(saturdays);
});

test("English counts", () => {
	expect([0, 1, 2, 21].map(texts.en.count.guests)).toEqual([
		"0 guests",
		"1 guest",
		"2 guests",
		"21 guests",
	]);
});
