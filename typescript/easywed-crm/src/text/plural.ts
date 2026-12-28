import type { Language } from ".";

// Every form a language needs, so leaving one out fails the type check.
// Polish: 1 gość, 2 gości, 5 gości, 1,5 gościa. English: 1 guest, 2 guests.
type Forms = {
	pl: Record<"one" | "few" | "many" | "other", string>;
	en: Record<"one" | "other", string>;
};

/**
 * Picks the form for the number and puts the number in place of "#". A form is
 * the whole phrase, because in Polish the words around the number change too:
 * "została 1 wolna sobota", "zostało 5 wolnych sobót".
 */
export function plural<L extends Language>(
	language: L,
	count: number,
	forms: Forms[L],
): string {
	const form = new Intl.PluralRules(language).select(count);
	const phrase = (forms as Record<string, string>)[form];
	return phrase.replaceAll("#", new Intl.NumberFormat(language).format(count));
}
