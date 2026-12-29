import { Minus, Plus } from "lucide-react";
import { type ComponentProps, type ReactNode, useState } from "react";
import { useFieldText } from "#/components/ui/field/shared";
import { clamp, parseCount } from "#/lib/count";
import { cn } from "#/lib/utils";
import { useText } from "#/text";

/**
 * A row with a number: minus, field, plus. For guests, diets, rooms, portions.
 *
 * A typed number counts after leaving the field or pressing Enter, so the price
 * does not jump to 1 guest on the way to 120. An empty field, or Escape, goes
 * back to the number it had. A number outside the limits becomes the nearest
 * allowed one, and the row says so.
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
	// The last change nobody typed. Only a correction is also shown on screen.
	const [news, setNews] = useState<{ text: string; correction: boolean }>();
	const limits = { min, max };
	const typed = draft === undefined ? undefined : parseCount(draft);
	const current = typed === undefined ? value : clamp(typed, limits);

	function save(next: number) {
		setDraft(undefined);
		if (next !== value) onChange(next);
	}

	function saveTyped() {
		if (draft === undefined) return;
		if (typed !== undefined && typed !== current) {
			const say = typed > max ? text.stepper.tooMany : text.stepper.tooFew;
			setNews({ text: say(draft.trim(), current), correction: true });
		}
		save(current);
	}

	function step(by: number) {
		// Correct the typed number first, so 50 does not turn into 11 at once
		if (typed !== undefined && typed !== current) return saveTyped();
		const next = clamp(current + by, limits);
		if (next !== current) setNews({ text: String(next), correction: false });
		save(next);
	}

	return (
		<div className={cn("flex items-center justify-between gap-4", className)}>
			<div className="relative grid min-w-0 gap-0.5">
				<label htmlFor={control.id} className="font-semibold">
					{label}
				</label>
				{notes}
				{/* Always on the page: screen readers only read changes inside it */}
				<output
					className={
						news?.correction ? "wrap-anywhere text-sm font-medium" : "sr-only"
					}
				>
					{news?.text}
				</output>
			</div>
			<div className="flex flex-none">
				<StepButton
					className="rounded-l-control"
					aria-label={text.stepper.less(label)}
					disabled={disabled}
					aria-disabled={disabled || current <= min}
					onClick={() => step(-1)}
				>
					<Minus aria-hidden="true" className="size-4" />
				</StepButton>
				<input
					type="text"
					inputMode="numeric"
					autoComplete="off"
					className="z-1 -mx-px min-h-9.5 w-15 border border-edge bg-page text-center text-ink tabular-nums focus-visible:z-10 touch:min-h-11 touch:text-[1rem] disabled:cursor-not-allowed disabled:border-line disabled:bg-surface disabled:text-muted aria-invalid:z-10 aria-invalid:border-overdue"
					{...control}
					disabled={disabled}
					value={draft ?? value}
					onChange={(event) => {
						setDraft(event.target.value);
						setNews(undefined);
					}}
					onFocus={(event) => event.target.select()}
					onBlur={saveTyped}
					onKeyDown={(event) => {
						if (draft !== undefined && event.key === "Enter") {
							// The first Enter saves the number, the next one sends the form
							event.preventDefault();
							saveTyped();
						}
						if (draft !== undefined && event.key === "Escape") {
							// Only stop typing, do not close the window around it as well
							event.preventDefault();
							setDraft(undefined);
						}
						if (event.key === "ArrowUp" || event.key === "ArrowDown") {
							event.preventDefault();
							step(event.key === "ArrowUp" ? 1 : -1);
						}
					}}
				/>
				<StepButton
					className="rounded-r-control"
					aria-label={text.stepper.more(label)}
					disabled={disabled}
					aria-disabled={disabled || current >= max}
					onClick={() => step(1)}
				>
					<Plus aria-hidden="true" className="size-4" />
				</StepButton>
			</div>
		</div>
	);
}

// At the limit only aria-disabled: a disabled button would lose the keyboard's
// place on the page. When the whole control is off, the buttons are disabled too.
function StepButton({ className, ...props }: ComponentProps<"button">) {
	return (
		<button
			type="button"
			className={cn(
				"grid min-h-9.5 w-9.5 cursor-pointer touch-manipulation place-items-center border border-edge bg-page text-ink hover:bg-hover active:bg-pressed focus-visible:z-10 touch:min-h-11 touch:w-11 aria-disabled:cursor-not-allowed aria-disabled:border-line aria-disabled:bg-surface aria-disabled:text-muted",
				className,
			)}
			{...props}
		/>
	);
}
