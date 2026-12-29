import { useId } from "react";
import {
	box,
	ChoiceInput,
	type ChoiceProps,
} from "#/components/ui/choice/shared";
import { cn } from "#/lib/utils";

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
