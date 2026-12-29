import { useHydrated } from "@tanstack/react-router";
import { Check, Plus } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "#/lib/utils";

/*
 * Things to choose. One rule for all of them: green text can be chosen, solid
 * green with white text is chosen, crossed out is not available.
 *
 * Each one is a native radio or checkbox stretched over its whole box and left
 * transparent. So the browser does the keyboard, the press and the focus ring,
 * and another control can lie on top of the box without being inside a button.
 */

export type ChoiceProps = Omit<
	ComponentProps<"input">,
	"type" | "disabled" | "children"
> & {
	label: ReactNode;
	note?: ReactNode;
	/**
	 * Why it cannot be chosen, such as "zajęte". It can still be reached with
	 * the keyboard, and the reason is read together with the label.
	 */
	unavailable?: string;
};

/** The one place that says how available, chosen and unavailable look. */
export const box =
	"relative rounded-control text-action hover:bg-hover active:bg-pressed has-focus-visible:z-1 " +
	"unavailable:bg-transparent unavailable:text-muted " +
	"chosen:bg-chosen chosen:text-on-chosen " +
	// Windows high contrast removes backgrounds, so there the box gets an outline
	"forced-colors:chosen:outline-4";

export function ChoiceInput({
	unavailable,
	onClick,
	onChange,
	className,
	...props
}: ComponentProps<"input"> & Pick<ChoiceProps, "unavailable">) {
	const hydrated = useHydrated();

	return (
		<input
			{...props}
			// Before React takes over the page, a press would turn the box green,
			// taken date or not, and the app would never hear about it
			disabled={!hydrated}
			// Unavailable is not `disabled`: the keyboard would skip it and nobody
			// would hear why
			aria-disabled={unavailable ? true : undefined}
			className={cn(
				"absolute inset-0 size-full cursor-pointer appearance-none rounded-[inherit] aria-disabled:cursor-not-allowed",
				// A light gap, so the ring also shows between two chosen rows
				"focus-visible:shadow-[0_0_0_2px_var(--color-page)]",
				className,
			)}
			// Only choosing is blocked. What was chosen before can still be taken off.
			onClick={(event) => {
				if (unavailable && event.currentTarget.checked) event.preventDefault();
				else onClick?.(event);
			}}
			// React calls this even when the click above was cancelled
			onChange={(event) => {
				if (!(unavailable && event.currentTarget.checked)) onChange?.(event);
			}}
		/>
	);
}

/** The name, and why it cannot be chosen, for everything that has room to show it. */
export function ChoiceLabel({
	id,
	label,
	unavailable,
}: Pick<ChoiceProps, "label" | "unavailable"> & { id: string }) {
	return (
		<label id={`${id}-label`} htmlFor={id}>
			<span className="font-semibold unavailable:line-through">{label}</span>
			{unavailable && (
				<span>
					{", "}
					{unavailable}
				</span>
			)}
		</label>
	);
}

/**
 * A plus that turns into a check. Nothing when it cannot be chosen. The icons
 * are drawn above the input, so they have to let the press through to it.
 */
export function Mark() {
	const icon =
		"col-start-1 row-start-1 size-5 stroke-[2.5] transition-[rotate,scale,opacity] duration-150 ease-out motion-reduce:transition-none";

	return (
		<span
			aria-hidden="true"
			className="pointer-events-none grid flex-none unavailable:hidden chosen:grid"
		>
			<Plus className={cn(icon, "chosen:rotate-90 chosen:opacity-0")} />
			<Check
				className={cn(
					icon,
					"scale-50 opacity-0 chosen:scale-100 chosen:opacity-100",
				)}
			/>
		</span>
	);
}
