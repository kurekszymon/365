import type { ComponentProps } from "react";
import {
	box,
	type FieldText,
	useFieldText,
} from "#/components/ui/field/shared";
import { cn } from "#/lib/utils";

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
