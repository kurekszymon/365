import { type ReactNode, useId } from "react";
import {
	box,
	ChoiceInput,
	ChoiceLabel,
	type ChoiceProps,
	Mark,
} from "#/components/ui/choice/shared";
import { cn } from "#/lib/utils";

/**
 * One of a few large things, compared by one number: halls by how many people
 * fit, menus by the price. For the couple's screens only, like its typeface.
 */
export function ChoiceBlock({
	label,
	figure,
	unit,
	note,
	contents,
	unavailable,
	className,
	...props
}: ChoiceProps & {
	name: string;
	/** The large number: "do 130", "435 zł". */
	figure: ReactNode;
	/** What the number counts: "osób", "za osobę". */
	unit?: ReactNode;
	/** What is inside, and how many. On a phone only shown once chosen. */
	contents?: { name: string; count: ReactNode }[];
}) {
	const id = useId();

	return (
		<div
			data-choice="block"
			className={cn(
				box,
				"grid content-start gap-1 px-3 pt-2.5 pb-4",
				className,
			)}
		>
			<ChoiceInput
				{...props}
				type="radio"
				id={id}
				unavailable={unavailable}
				aria-describedby={cn(`${id}-figure`, note && `${id}-note`)}
			/>
			<div className="flex items-start justify-between gap-2">
				<ChoiceLabel id={id} label={label} unavailable={unavailable} />
				<Mark />
			</div>
			<p
				id={`${id}-figure`}
				className="flex flex-wrap items-baseline gap-x-2 text-muted chosen:text-on-chosen"
			>
				<span className="whitespace-nowrap font-display text-[clamp(3.5rem,6vw,5rem)] leading-[0.95] font-extrabold text-action unavailable:text-muted unavailable:line-through chosen:text-on-chosen">
					{figure}
				</span>{" "}
				{unit}
			</p>
			{note && (
				<p
					id={`${id}-note`}
					className="text-ink unavailable:text-muted chosen:text-on-chosen"
				>
					{note}
				</p>
			)}
			{contents && (
				<ul className="mt-2 text-sm text-ink unavailable:text-muted chosen:text-on-chosen max-[45rem]:hidden max-[45rem]:chosen:block">
					{contents.map((item) => (
						<li
							key={item.name}
							className="flex justify-between gap-4 border-t border-line py-1 chosen:border-on-chosen/30"
						>
							<span>{item.name}</span>{" "}
							<span className="tabular-nums">{item.count}</span>
						</li>
					))}
				</ul>
			)}
		</div>
	);
}
