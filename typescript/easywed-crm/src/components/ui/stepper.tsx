import { Minus, Plus } from "lucide-react";
import { type ComponentProps, type ReactNode, useState } from "react";
import { useFieldText } from "#/components/ui/field";
import { clamp, parseCount } from "#/lib/count";
import { cn } from "#/lib/utils";
import { useText } from "#/text";

/**
 * A row with a number: minus, field, plus. For guests, diets, rooms, portions.
 *
 * A typed number counts after leaving the field or pressing Enter, so the price
 * does not jump to 1 guest on the way to 120. An empty field goes back to the
 * number it had.
 */
export function Stepper({
	label,
	help,
	error,
	value,
	onChange,
	min = 0,
	max = 9999,
	disabled = false,
	className,
}: {
	/** Plain text, because the buttons are named after it too. */
	label: string;
	help?: ReactNode;
	error?: ReactNode;
	value: number;
	onChange: (value: number) => void;
	min?: number;
	max?: number;
	disabled?: boolean;
	className?: string;
}) {
	const text = useText();
	const { control, notes } = useFieldText({ help, error });
	// What is being typed. Undefined when nobody is typing.
	const [draft, setDraft] = useState<string>();
	const limits = { min, max };
	const current =
		draft === undefined ? value : (parseCount(draft, limits) ?? value);

	function save(next: number) {
		setDraft(undefined);
		if (next !== value) onChange(next);
	}

	function step(by: number) {
		if (!disabled) save(clamp(current + by, limits));
	}

	return (
		<div className={cn("flex items-center justify-between gap-4", className)}>
			<div className="grid min-w-0 gap-0.5">
				<label htmlFor={control.id} className="font-semibold">
					{label}
				</label>
				{notes}
			</div>
			<div className="flex flex-none">
				<StepButton
					className="rounded-l-control"
					aria-label={text.stepper.less(label)}
					aria-disabled={disabled || current <= min}
					onClick={() => step(-1)}
				>
					<Minus aria-hidden="true" className="size-4" />
				</StepButton>
				<input
					type="text"
					inputMode="numeric"
					autoComplete="off"
					className="-mx-px min-h-9.5 w-15 border border-edge bg-page text-center tabular-nums focus-visible:z-10 touch:min-h-11 touch:text-[1rem] disabled:cursor-not-allowed disabled:border-line disabled:bg-surface disabled:text-muted aria-invalid:z-10 aria-invalid:border-overdue"
					{...control}
					disabled={disabled}
					value={draft ?? value}
					onChange={(event) => setDraft(event.target.value)}
					onFocus={(event) => event.target.select()}
					onBlur={() => save(current)}
					onKeyDown={(event) => {
						if (event.key === "Enter") save(current);
						if (event.key === "ArrowUp" || event.key === "ArrowDown") {
							event.preventDefault();
							step(event.key === "ArrowUp" ? 1 : -1);
						}
					}}
				/>
				<StepButton
					className="rounded-r-control"
					aria-label={text.stepper.more(label)}
					aria-disabled={disabled || current >= max}
					onClick={() => step(1)}
				>
					<Plus aria-hidden="true" className="size-4" />
				</StepButton>
			</div>
		</div>
	);
}

// aria-disabled and not disabled: at the limit a disabled button would lose the
// keyboard's place on the page.
function StepButton({ className, ...props }: ComponentProps<"button">) {
	return (
		<button
			type="button"
			className={cn(
				"grid min-h-9.5 w-9.5 cursor-pointer touch-manipulation place-items-center border border-button-edge bg-page hover:bg-hover focus-visible:z-10 touch:min-h-11 touch:w-11 aria-disabled:cursor-not-allowed aria-disabled:border-line aria-disabled:bg-surface aria-disabled:text-muted",
				className,
			)}
			{...props}
		/>
	);
}
