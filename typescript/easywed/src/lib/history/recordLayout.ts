import { diffLayout } from "./layoutStep"
import type { LayoutSnapshot } from "./layoutStep"
import { useGlobalStore } from "@/stores/global.store"
import { useHistoryStore } from "@/stores/history.store"
import { useMeasuresStore } from "@/stores/measures.store"

// The planner store is passed in rather than imported: it uses this module.
type ReadPlanner = () => Omit<LayoutSnapshot, "measurements">

export const readLayout = (read: ReadPlanner): LayoutSnapshot => {
  const { halls, tables, fixtures, guests } = read()
  const { weddingId } = useGlobalStore.getState()
  const measurements = weddingId
    ? (useMeasuresStore.getState().byWedding[weddingId] ?? [])
    : []
  return { halls, tables, fixtures, guests, measurements }
}

// Steps nest (a form can contain a delete, an AI tool several writes). Only the
// outermost one records, so it ends up as a single undo.
let depth = 0

export const isRecording = () => depth > 0

// Starts a step and returns the function that ends it. Used directly by the
// edit forms, where the step lasts as long as the form is open.
export const beginStep = (read: ReadPlanner): (() => void) => {
  const before = depth === 0 ? readLayout(read) : null
  const { weddingId } = useGlobalStore.getState()
  depth++
  let ended = false
  return () => {
    if (ended) return
    ended = true
    depth--
    if (!before) return
    // The wedding was switched in the meantime: nothing here belongs to it.
    if (useGlobalStore.getState().weddingId !== weddingId) return
    const step = diffLayout(before, readLayout(read))
    if (step) useHistoryStore.getState().push(step)
  }
}

export const asOneStep = <T>(read: ReadPlanner, fn: () => T): T => {
  const end = beginStep(read)
  try {
    return fn()
  } finally {
    end()
  }
}
