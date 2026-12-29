import type { ComponentProps } from "react";
import { type FieldText, useFieldText } from "#/components/ui/field/shared";
import { cn } from "#/lib/utils";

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
