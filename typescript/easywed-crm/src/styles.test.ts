import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

const css = readFileSync(new URL("./styles.css", import.meta.url), "utf8");
const colours = Object.fromEntries(
	[...css.matchAll(/--color-([\w-]+): (#[0-9a-f]{6});/g)].map((m) => [
		m[1],
		m[2],
	]),
);

const pairs = [
	...["ink", "muted", "action", "overdue"].flatMap((text) =>
		["page", "surface", "hover"].map((background) => [text, background]),
	),
	...Object.keys(colours)
		.filter((name) => name.startsWith("on-"))
		.map((name) => [name, name.slice(3)]),
	...["ink", "muted", "action"].map((text) => [text, "pressed"]),
];

// WCAG 2 contrast ratio
function luminance(hex: string) {
	const [r, g, b] = [1, 3, 5].map((i) => {
		const c = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
		return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
	});
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string) {
	const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y);
	return (light + 0.05) / (dark + 0.05);
}

test.each(pairs)("%s is readable on %s", (text, background) => {
	expect(contrast(colours[text], colours[background])).toBeGreaterThanOrEqual(
		4.5,
	);
});

test.each([
	"page",
	"surface",
])("the edge of a field can be seen on %s", (background) => {
	expect(contrast(colours.edge, colours[background])).toBeGreaterThanOrEqual(3);
});
