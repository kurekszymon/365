export type Limits = { min: number; max: number };

/**
 * What a typed text means as a number of people or things. Anything that is
 * not a whole number is `undefined`, so the caller keeps the number it had.
 * Limits are not applied here: the caller has to say when it changes a number.
 */
export function parseCount(text: string): number | undefined {
	const digits = text.replace(/\s/g, "");
	if (!/^\d+$/.test(digits)) return undefined;
	return Number(digits);
}

export function clamp(count: number, { min, max }: Limits): number {
	return Math.min(Math.max(count, min), max);
}
