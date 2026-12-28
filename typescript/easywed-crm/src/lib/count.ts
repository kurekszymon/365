export type Limits = { min: number; max: number };

/**
 * What a typed text means as a number of people or things. A number outside
 * the limits becomes the nearest allowed one. Anything that is not a whole
 * number is `undefined`, so the caller keeps the number it had.
 */
export function parseCount(text: string, limits: Limits): number | undefined {
	const digits = text.replace(/\s/g, "");
	if (!/^\d+$/.test(digits)) return undefined;
	return clamp(Number(digits), limits);
}

export function clamp(count: number, { min, max }: Limits): number {
	return Math.min(Math.max(count, min), max);
}
