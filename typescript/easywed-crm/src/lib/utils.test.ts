import { expect, test } from "vitest";
import { cn } from "#/lib/utils";

test("a later class replaces an earlier one of the same kind", () => {
	expect(cn("px-2 text-sm", "px-4")).toBe("text-sm px-4");
});
