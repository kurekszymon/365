// Which halls, tables and fixtures have form edits that exist only in the
// planner store so far. The forms write every keystroke to the store and save
// on blur or close, and those saves send the whole row (a table's guests
// included). Saving a form nobody edited would therefore write old values over
// whatever an assistant changed in the meantime.
type EditState = "edited" | "failed"

const edits = new Map<string, EditState>()

export const markEdited = (id: string) => {
  edits.set(id, "edited")
}

/** Claims the edits of one entity for saving; `false` means nothing to save. */
export const takeEdits = (id: string): boolean => edits.delete(id)

/**
 * Lets the next blur or close send a failed save again. It does not hold back a
 * reload: the couple has been told it failed, and waiting could last forever.
 */
export const markSaveFailed = (id: string) => {
  if (!edits.has(id)) edits.set(id, "failed")
}

export const hasUnsavedEdits = () => [...edits.values()].includes("edited")

/** The store was just filled from the server, so nothing in it is unsaved. */
export const clearEdits = () => edits.clear()
