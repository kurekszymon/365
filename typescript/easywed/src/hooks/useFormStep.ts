import { useEffect, useRef } from "react"
import { beginStep } from "@/lib/history/recordLayout"
import { selectCanEdit, useGlobalStore } from "@/stores/global.store"
import { usePlannerStore } from "@/stores/planner.store"

/**
 * Makes everything done while an edit form is open one undo step, and saves on
 * close. Fields save on blur, but closing with Escape unmounts them without
 * one - the step would then describe a change the database never got.
 *
 * `read` picks the edited entity out of the store; nothing is written when it
 * is unchanged or gone. `commitDraft` puts anything the form still holds back
 * into the store first.
 */
export const useFormStep = (
  read: () => object | undefined,
  save: () => void,
  commitDraft?: () => void
) => {
  const latest = useRef({ read, save, commitDraft })
  useEffect(() => {
    latest.current = { read, save, commitDraft }
  })

  useEffect(() => {
    const before = JSON.stringify(latest.current.read())
    const endStep = beginStep(usePlannerStore.getState)
    return () => {
      if (latest.current.read()) latest.current.commitDraft?.()
      const now = latest.current.read()
      if (
        now &&
        JSON.stringify(now) !== before &&
        selectCanEdit(useGlobalStore.getState())
      )
        latest.current.save()
      endStep()
    }
  }, [])
}
