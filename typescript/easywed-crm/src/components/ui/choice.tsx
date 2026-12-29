import { useHydrated } from "@tanstack/react-router";
import { Check, Plus } from "lucide-react";
import { type ComponentProps, type ReactNode, useId, useState } from "react";
import { cn } from "#/lib/utils";

/*
 * Things to choose. One rule for all of them: green text can be chosen, solid
 * green with white text is chosen, crossed out is not available.
 *
 * Each one is a native radio or checkbox stretched over its whole box and left
 * transparent. So the browser does the keyboard, the press and the focus ring,
 * and another control can lie on top of the box without being inside a button.
 */

type ChoiceProps = Omit<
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
const box =
	"relative rounded-control text-action hover:bg-hover active:bg-pressed has-focus-visible:z-1 " +
	"unavailable:bg-transparent unavailable:text-muted " +
	"chosen:bg-chosen chosen:text-on-chosen " +
	// Windows high contrast removes backgrounds, so there the box gets an outline
	"forced-colors:chosen:outline-4";

function ChoiceInput({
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

/** Names a set of choices. Text inside the boxes lines up with the page. */
export function Choices({
	legend,
	legendHidden = false,
	className,
	children,
}: {
	legend: ReactNode;
	/** Only for screen readers, when the page already shows what this is. */
	legendHidden?: boolean;
	/** How the choices are laid out. */
	className?: string;
	children: ReactNode;
}) {
	return (
		<fieldset className="min-w-0">
			<legend className={legendHidden ? "sr-only" : "mb-2 font-semibold"}>
				{legend}
			</legend>
			<div className={cn("-mx-3", className)}>{children}</div>
		</fieldset>
	);
}

/** One of a few short words: a day, a year, a type of event. */
export function ChoiceWord({
	label,
	note,
	unavailable,
	className,
	...props
}: ChoiceProps & { name: string }) {
	const id = useId();

	return (
		<div
			data-choice="word"
			className={cn(
				box,
				"flex min-h-9.5 items-center gap-1.5 px-3 font-semibold touch:min-h-11 touch:min-w-11",
				className,
			)}
		>
			<ChoiceInput
				{...props}
				type="radio"
				id={id}
				unavailable={unavailable}
				aria-describedby={note ? `${id}-note` : undefined}
			/>
			<label htmlFor={id}>
				<span className="unavailable:line-through">{label}</span>
				{unavailable && (
					<span className="sr-only">
						{", "}
						{unavailable}
					</span>
				)}
			</label>
			{note && (
				<span
					id={`${id}-note`}
					className="text-sm font-normal text-muted chosen:text-on-chosen"
				>
					{note}
				</span>
			)}
		</div>
	);
}

/**
 * One line in a list where several can be chosen: extras, dishes without a
 * photo. Children are another control, such as a stepper with portions, shown
 * once the row is chosen.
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
				"@container mt-px flex min-h-11 flex-wrap items-center gap-x-4 px-3 py-2",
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
				<label id={`${id}-label`} htmlFor={id}>
					<span className="font-semibold unavailable:line-through">
						{label}
					</span>
					{unavailable && (
						<span>
							{", "}
							{unavailable}
						</span>
					)}
				</label>
				{note && (
					<p
						id={`${id}-note`}
						className="text-sm text-ink unavailable:text-muted chosen:text-on-chosen"
					>
						{note}
					</p>
				)}
			</div>
			<Mark />
			{children && (
				<fieldset
					aria-labelledby={`${id}-label`}
					// Hidden is not enough: a form would still send what is inside
					disabled={!chosen}
					className={cn(
						"relative hidden w-full min-w-0 py-1 chosen:block @md:w-auto",
						// On green: light notes and errors, and a ring in two colours,
						// seen both on the green box and next to a white field
						"[&_p]:text-on-chosen [&_:focus-visible]:shadow-[0_0_0_2px_var(--color-chosen)] [&_:focus-visible]:outline-on-chosen",
					)}
				>
					{children}
				</fieldset>
			)}
		</div>
	);
}

/** A plus that turns into a check. Nothing when it cannot be chosen. */
function Mark() {
	const icon =
		"col-start-1 row-start-1 size-5 stroke-[2.5] transition-[rotate,scale,opacity] duration-150 ease-out motion-reduce:transition-none";

	return (
		<span aria-hidden="true" className="grid flex-none">
			<Plus
				className={cn(
					icon,
					"unavailable:opacity-0 chosen:rotate-90 chosen:opacity-0",
				)}
			/>
			<Check
				className={cn(
					icon,
					"scale-50 opacity-0 chosen:scale-100 chosen:opacity-100",
				)}
			/>
		</span>
	);
}
