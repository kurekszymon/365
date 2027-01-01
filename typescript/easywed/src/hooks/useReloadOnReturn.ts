import { useEffect } from "react"
import { loadWedding } from "@/lib/sync/loadWedding"
import { getWriteActivity } from "@/lib/sync/mutations/shared"
import { useDialogStore } from "@/stores/dialog.store"
import { useEntityListStore } from "@/stores/entityList.store"
import { usePanelStore } from "@/stores/panel.store"

// Switching windows back and forth should not turn into a request each time.
const MIN_INTERVAL_MS = 5000

// Entity forms edit the store directly and only save at the end (updateTable vs
// saveTable), so replacing the store under an open one would lose the edit.
const PASSIVE_VIEWS = new Set(["halls.list", "add_hub", "ai_chat"])

const isEditing = () => {
  const { view } = usePanelStore.getState()
  return (
    (view !== null && !PASSIVE_VIEWS.has(view.kind)) ||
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
 */
export const useReloadOnReturn = (weddingId: string, isLoaded: boolean) => {
  useEffect(() => {
    if (!isLoaded) return

    let controller: AbortController | null = null
    let lastReload = Date.now()

    const reload = () => {
      if (document.visibilityState !== "visible") return
      if (Date.now() - lastReload < MIN_INTERVAL_MS) return
      const before = getWriteActivity()
      if (before.inFlight > 0 || isEditing()) return

      lastReload = Date.now()
      controller?.abort()
      const { signal } = (controller = new AbortController())
      const canCommit = () =>
        !signal.aborted &&
        !isEditing() &&
        getWriteActivity().started === before.started

      loadWedding(weddingId, signal, canCommit).catch((error: unknown) => {
        // The plan on screen is still usable, so a failed refresh stays quiet.
        if (!signal.aborted) console.error("[wedding] reload failed", error)
      })
    }

    window.addEventListener("focus", reload)
    document.addEventListener("visibilitychange", reload)
    return () => {
      window.removeEventListener("focus", reload)
      document.removeEventListener("visibilitychange", reload)
      controller?.abort()
    }
  }, [weddingId, isLoaded])
}
