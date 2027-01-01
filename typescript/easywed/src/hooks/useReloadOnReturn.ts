import { useEffect } from "react"
import { loadWedding } from "@/lib/sync/loadWedding"
import { getWriteActivity, onWritesSettled } from "@/lib/sync/mutations/shared"
import { hasUnsavedEdits } from "@/lib/sync/unsavedEdits"
import { useDialogStore } from "@/stores/dialog.store"
import { useEntityListStore } from "@/stores/entityList.store"
import { usePanelStore } from "@/stores/panel.store"

// Switching windows back and forth should not turn into a request each time.
const MIN_INTERVAL_MS = 5000

// Views the plan can be replaced under. The three edit forms belong here
// because they pick up reloaded values, and hasUnsavedEdits covers them while
// something typed is not saved yet.
const RELOADABLE_VIEWS = new Set([
  "halls.list",
  "add_hub",
  "ai_chat",
  "hall.edit",
  "table.edit",
  "fixture.edit",
])

const isEditing = () => {
  const { view } = usePanelStore.getState()
  return (
    hasUnsavedEdits() ||
    (view !== null && !RELOADABLE_VIEWS.has(view.kind)) ||
    useDialogStore.getState().opened !== null ||
    useEntityListStore.getState().addDialog !== null
  )
}

/**
 * Reloads the wedding when the couple comes back to the tab.
 *
 * There is no live sync, and an assistant connected over MCP seats guests from
 * another window. Without this the planner would go on showing the old plan,
 * and saving any table from it would write the old roster back over the new.
 *
 * A reload that would get in the way of an edit is postponed, not skipped: it
 * runs once the edit is finished and saved.
 */
export const useReloadOnReturn = (weddingId: string, isLoaded: boolean) => {
  useEffect(() => {
    if (!isLoaded) return

    let controller: AbortController | null = null
    let retry: ReturnType<typeof setTimeout> | undefined
    let lastReload = Date.now()
    let isPending = false

    const reload = () => {
      if (!isPending || document.visibilityState !== "visible") return
      const before = getWriteActivity()
      if (before.inFlight > 0 || isEditing()) return

      isPending = false
      lastReload = Date.now()
      controller?.abort()
      const { signal } = (controller = new AbortController())
      const canCommit = () => {
        if (signal.aborted) return false
        if (!isEditing() && getWriteActivity().started === before.started)
          return true
        isPending = true
        reloadSoon()
        return false
      }

      loadWedding(weddingId, signal, canCommit).catch((error: unknown) => {
        // The plan on screen is still usable, so a failed refresh stays quiet.
        if (!signal.aborted) console.error("[wedding] reload failed", error)
      })
    }

    // Deferred so that a write chained on the one that just finished, or the
    // save a closing form is about to make, gets to start first.
    const reloadSoon = () => {
      if (!isPending) return
      clearTimeout(retry)
      retry = setTimeout(reload, 0)
    }

    const onReturn = () => {
      if (document.visibilityState !== "visible") return
      if (!isPending && Date.now() - lastReload < MIN_INTERVAL_MS) return
      isPending = true
      reload()
    }

    window.addEventListener("focus", onReturn)
    document.addEventListener("visibilitychange", onReturn)
    const unsubscribes = [
      onWritesSettled(reloadSoon),
      usePanelStore.subscribe(reloadSoon),
      useDialogStore.subscribe(reloadSoon),
      useEntityListStore.subscribe(reloadSoon),
    ]
    return () => {
      window.removeEventListener("focus", onReturn)
      document.removeEventListener("visibilitychange", onReturn)
      unsubscribes.forEach((unsubscribe) => unsubscribe())
      clearTimeout(retry)
      controller?.abort()
    }
  }, [weddingId, isLoaded])
}
