import type { ReactNode } from "react";
import { cn } from "#/lib/utils";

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
