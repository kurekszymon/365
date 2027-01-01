import { useEffect, useRef } from "react"
import type { Position } from "@/stores/planner.store"
import type { RevealRect } from "@/stores/history.store"
import { useHistoryStore } from "@/stores/history.store"
import { useViewStore } from "@/stores/view.store"

const HIGHLIGHT_MS = 1600

/**
 * Brings whatever an undo/redo just changed into view and drops its highlight
 * after a moment. The camera stays put when the change is already visible.
 */
export const useRevealChange = (
  viewFor: (rect: RevealRect) => { zoom?: number; pan: Position } | null
) => {
  const reveal = useHistoryStore((state) => state.reveal)
  // Read through a ref so panning away afterwards doesn't pull the view back.
  const viewForRef = useRef(viewFor)
  useEffect(() => {
    viewForRef.current = viewFor
  })

  useEffect(() => {
    if (!reveal) return
    const view = viewForRef.current(reveal.rect)
    const { setPan, setZoom } = useViewStore.getState()
    if (view?.zoom !== undefined) setZoom(view.zoom)
    if (view) setPan(view.pan)

    const timer = setTimeout(
      () => useHistoryStore.getState().setReveal(null),
      HIGHLIGHT_MS
    )
    return () => clearTimeout(timer)
  }, [reveal])
}
