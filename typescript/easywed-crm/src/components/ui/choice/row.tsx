import { type ReactNode, useId, useState } from "react";
import {
	box,
	ChoiceInput,
	ChoiceLabel,
	type ChoiceProps,
	Mark,
} from "#/components/ui/choice/shared";
import { cn } from "#/lib/utils";

/**
 * One line in a list where several can be chosen: extras, dishes without a
 * photo. Children are another control, such as a stepper with portions, shown
 * once the row is chosen. Its limits belong in the row's note, not in its help.
 */
export function ChoiceRow({
	label,
	note,
	unavailable,
	className,
	children,
	...props
}: ChoiceProps & { children?: ReactNode }) {
	const id = useId();
	// Used only when the parent does not pass `checked`
	const [ownChecked, setOwnChecked] = useState(props.defaultChecked ?? false);
	const chosen = props.checked ?? ownChecked;

	return (
		<div
			data-choice="row"
			className={cn(
				box,
				"@container mt-px flex min-h-11 items-center gap-x-4 px-3 py-2",
				// A line above each row, except a chosen one
				"before:absolute before:inset-x-3 before:-top-px before:h-px before:bg-line chosen:before:hidden",
				className,
			)}
		>
			<ChoiceInput
				{...props}
				type="checkbox"
				id={id}
				unavailable={unavailable}
				onChange={(event) => {
					setOwnChecked(event.currentTarget.checked);
					props.onChange?.(event);
				}}
				aria-describedby={note ? `${id}-note` : undefined}
			/>
			<div className="min-w-0 flex-1">
				<ChoiceLabel id={id} label={label} unavailable={unavailable} />
				{note && (
					<p
						id={`${id}-note`}
						className="text-sm text-ink unavailable:text-muted chosen:text-on-chosen"
					>
						{note}
					</p>
				)}
			</div>
			{children && (
				<fieldset
					aria-labelledby={`${id}-label`}
					// Hidden is not enough: a form would still send what is inside
					disabled={!chosen}
					className={cn(
						// Invisible, not removed: its place is kept, so nothing moves when
						// the row is chosen
						"invisible relative max-w-40 min-w-0 flex-none chosen:visible @md:max-w-3/5",
						// The row already says what this is, so its label is only read out
						"[&_label]:sr-only",
						// In a narrow row, messages go under the control
						"@max-md:*:flex-col-reverse @max-md:*:items-end @max-md:*:gap-y-0",
						// On green: light notes and errors, and a ring in two colours,
						// seen both on the green box and next to a white field
						"[&_p]:text-on-chosen [&_:focus-visible]:shadow-[0_0_0_2px_var(--color-chosen)] [&_:focus-visible]:outline-on-chosen",
					)}
				>
					{children}
				</fieldset>
			)}
			<Mark />
		</div>
	);
}
