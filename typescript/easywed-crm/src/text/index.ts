import { useRouteContext } from "@tanstack/react-router";
import { en } from "./en";
import { pl } from "./pl";

export type Language = "pl" | "en";

/** The shape every language has to fill in. Polish sets it. */
export type Text = typeof pl;

export const texts: Record<Language, Text> = { pl, en };

/** The interface text in the language of the page. */
export function useText(): Text {
	return texts[useRouteContext({ from: "__root__" }).language];
}
