import { useEffect, useState } from "react"
import { usePlannerStore } from "@/stores/planner.store"

/**
 * Form state for a panel that keeps its own copy of an entity's fields.
 *
 * `readForm` builds that copy from the store, `save` persists the entity with
 * the given id. The panel has to be keyed by the id, so one form never moves
 * on to another entity.
 */
export const useEntityForm = <T>(
  id: string,
  readForm: () => T,
  save: (id: string) => void
) => {
  const [form, setForm] = useState(readForm)

  // The plan was reloaded under this form (never while it has unsaved edits),
  // so the next edit has to start from the new values.
  const loadCount = usePlannerStore((state) => state.loadCount)
  const [formLoadCount, setFormLoadCount] = useState(loadCount)
  if (formLoadCount !== loadCount) {
    setFormLoadCount(loadCount)
    setForm(readForm())
  }

  // Closing the panel does not always blur the field being edited.
  useEffect(() => () => save(id), [save, id])

  return [form, setForm] as const
}
