import type { Text } from ".";
import { plural } from "./plural";

export const en: Text = {
	appName: "Wedding venue panel",
	count: {
		guests: (count) =>
			plural("en", count, { one: "# guest", other: "# guests" }),
		saturdays: (count) =>
			plural("en", count, { one: "# Saturday", other: "# Saturdays" }),
	},
};
