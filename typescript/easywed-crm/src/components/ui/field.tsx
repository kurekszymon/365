import { ChevronDown } from "lucide-react";
import { type ComponentProps, type ReactNode, useId } from "react";
import { cn } from "#/lib/utils";

type FieldText = {
	label: ReactNode;
	/** Shown under the field all the time. */
	help?: ReactNode;
	/** What is wrong and what to do about it. Marks the field as invalid. */
	error?: ReactNode;
};

const box =
	"min-h-9.5 w-full min-w-0 rounded-control border border-edge bg-page px-2.5 py-1.5 text-ink placeholder:text-muted touch:min-h-11 disabled:cursor-not-allowed disabled:border-line disabled:bg-surface disabled:text-muted aria-invalid:border-overdue " +
	// Safari on a phone zooms the page in on any field with text under 16 px
	"touch:text-[1rem]";

/** Connects help and error to the field, so screen readers read them with it. */
export function useFieldText({ help, error }: Omit<FieldText, "label">) {
	const id = useId();
	const helpId = `${id}-help`;
	const errorId = `${id}-error`;

	return {
		control: {
			id,
			"aria-invalid": error ? true : undefined,
			"aria-describedby":
				[error && errorId, help && helpId].filter(Boolean).join(" ") ||
				undefined,
		},
		notes: (
			<>
				{error && (
					<p id={errorId} className="text-sm font-medium text-overdue">
						{error}
					</p>
				)}
				{help && (
					<p id={helpId} className="text-sm text-muted">
						{help}
					</p>
				)}
			</>
		),
	};
}

export function TextField({
	label,
	help,
	error,
	className,
	...props
}: ComponentProps<"input"> & FieldText) {
	const { control, notes } = useFieldText({ help, error });

	return (
		<div className={cn("grid content-start gap-1", className)}>
			<label htmlFor={control.id} className="text-sm font-medium">
				{label}
			</label>
			<input type="text" className={box} {...props} {...control} />
			{notes}
		</div>
	);
}

export function TextArea({
	label,
	help,
	error,
	className,
	...props
}: ComponentProps<"textarea"> & FieldText) {
	const { control, notes } = useFieldText({ help, error });

	return (
		<div className={cn("grid content-start gap-1", className)}>
			<label htmlFor={control.id} className="text-sm font-medium">
				{label}
			</label>
			<textarea rows={3} className={box} {...props} {...control} />
			{notes}
		</div>
	);
}

/** Pass the choices as <option> elements. */
export function SelectField({
	label,
	help,
	error,
	className,
	...props
}: ComponentProps<"select"> & FieldText) {
	const { control, notes } = useFieldText({ help, error });

	return (
		<div className={cn("grid content-start gap-1", className)}>
			<label htmlFor={control.id} className="text-sm font-medium">
				{label}
			</label>
			<div className="relative">
				<select
					className={cn(box, "appearance-none pr-9")}
					{...props}
					{...control}
				/>
				<ChevronDown
					aria-hidden="true"
					className="pointer-events-none absolute inset-y-0 right-2.5 my-auto size-4 text-muted"
				/>
			</div>
			{notes}
		</div>
	);
}

/** The whole line can be pressed, not only the small square. */
export function Checkbox({
	label,
	help,
	error,
	className,
	...props
}: Omit<ComponentProps<"input">, "type"> & FieldText) {
	const { control, notes } = useFieldText({ help, error });

	return (
		<div className={cn("grid content-start", className)}>
			<label
				htmlFor={control.id}
				className="flex min-h-9.5 cursor-pointer items-center gap-2.5 touch:min-h-11 has-disabled:cursor-not-allowed has-disabled:text-muted"
			>
				<input
					type="checkbox"
					className="size-4.5 flex-none cursor-[inherit] accent-action aria-invalid:rounded-mark aria-invalid:ring-2 aria-invalid:ring-overdue touch:size-5.5"
					{...props}
					{...control}
				/>
				{label}
			</label>
			<div className="grid gap-1 pb-3 pl-7 empty:hidden touch:pl-8">
				{notes}
			</div>
		</div>
	);
}
