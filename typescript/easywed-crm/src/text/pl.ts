import { plural } from "./plural";

// Written first and in its own words. en.ts has to follow its shape.
export const pl = {
	appName: "Panel sali weselnej",
	stepper: {
		less: (what: string) => `Mniej: ${what}`,
		more: (what: string) => `Więcej: ${what}`,
	},
	count: {
		guests: (count: number) =>
			plural("pl", count, {
				one: "# gość",
				few: "# gości",
				many: "# gości",
				other: "# gościa",
			}),
		saturdays: (count: number) =>
			plural("pl", count, {
				one: "# sobota",
				few: "# soboty",
				many: "# sobót",
				other: "# soboty",
			}),
	},
};
