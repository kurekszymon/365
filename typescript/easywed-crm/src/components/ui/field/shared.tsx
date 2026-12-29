import { type ReactNode, useId } from "react";

export type FieldText = {
	label: ReactNode;
	/** Shown under the field all the time. */
	help?: ReactNode;
	/** What is wrong and what to do about it. Marks the field as invalid. */
	error?: ReactNode;
};

export const box =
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
