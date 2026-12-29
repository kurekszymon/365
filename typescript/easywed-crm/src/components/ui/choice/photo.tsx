import { useId } from "react";
import {
	box,
	ChoiceInput,
	ChoiceLabel,
	type ChoiceProps,
	Mark,
} from "#/components/ui/choice/shared";
import { cn } from "#/lib/utils";

/** A dish with a photo. One without a photo is a ChoiceRow, not an empty frame. */
export function ChoicePhoto({
	label,
	photo,
	note,
	unavailable,
	className,
	...props
}: ChoiceProps & {
	/** Address of the photo. The label already says what is on it. */
	photo: string;
}) {
	const id = useId();

	return (
		<div
			data-choice="photo"
			// The padding is the green frame around a chosen photo
			className={cn(box, "self-start p-1", className)}
		>
			<ChoiceInput
				{...props}
				type="checkbox"
				id={id}
				unavailable={unavailable}
				aria-describedby={note ? `${id}-note` : undefined}
			/>
			<img
				src={photo}
				alt=""
				loading="lazy"
				className="pointer-events-none aspect-4/3 w-full rounded-mark bg-surface object-cover unavailable:opacity-50 unavailable:grayscale"
			/>
			<div className="flex min-h-9.5 items-start justify-between gap-2 px-1 py-2">
				<div className="min-w-0">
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
				<Mark />
			</div>
		</div>
	);
}
