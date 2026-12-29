import { ChevronDown } from "lucide-react";
import type { ComponentProps } from "react";
import {
	box,
	type FieldText,
	useFieldText,
} from "#/components/ui/field/shared";
import { cn } from "#/lib/utils";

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
