import type { ComponentProps } from "react";
import { cn } from "#/lib/utils";

/**
 * The only two kinds of button. `main` is the green one: one per step or form.
 * Everything else ("Wstecz", "Zmień", "Kopiuj") is pale with a border.
 */
export function Button({
	main = false,
	className,
	...props
}: ComponentProps<"button"> & { main?: boolean }) {
	return (
		<button
			type="button"
			className={cn(
				"min-h-9.5 cursor-pointer rounded-control border px-3.5 py-1.5 font-medium touch:min-h-11",
				main
					? "border-action bg-action text-on-action hover:brightness-115 active:brightness-90"
					: "border-button-edge bg-page text-ink hover:bg-hover active:bg-pressed",
				"disabled:cursor-not-allowed disabled:border-line disabled:bg-surface disabled:text-muted disabled:filter-none",
				className,
			)}
			{...props}
		/>
	);
}
