import type { Text } from ".";
import { plural } from "./plural";

export const en: Text = {
	appName: "Wedding venue panel",
	stepper: {
		less: (what) => `Fewer: ${what}`,
		more: (what) => `More: ${what}`,
		tooMany: (typed, max) =>
			`No more than ${max}. We changed ${typed} to ${max}.`,
		tooFew: (typed, min) =>
			`No fewer than ${min}. We changed ${typed} to ${min}.`,
	},
	count: {
		guests: (count) =>
			plural("en", count, { one: "# guest", other: "# guests" }),
		saturdays: (count) =>
			plural("en", count, { one: "# Saturday", other: "# Saturdays" }),
	},
};
