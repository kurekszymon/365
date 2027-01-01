import { create } from "zustand"
import type { LayoutStep } from "@/lib/history/layoutStep"
import type { Position, Size } from "@/stores/planner.store"

export type RevealRect = Position & Size

// What the last undo/redo touched, so the canvas can bring it into view and
// highlight it. `rect` is in world meters.
export type Reveal = { rect: RevealRect; ids: Array<string> }

const MAX_STEPS = 50

type State = {
  past: Array<LayoutStep>
  future: Array<LayoutStep>
  reveal: Reveal | null
}

type Action = {
  push: (step: LayoutStep) => void
  // Moves the newest step across after an undo/redo. `step` replaces the one
  // taken, because applying it can change who it has to seat again next time.
  moveToFuture: (step: LayoutStep) => void
  moveToPast: (step: LayoutStep) => void
  setReveal: (reveal: Reveal | null) => void
  clear: () => void
}

// Undo history for the planner's layout (halls, tables, fixtures). In memory
// only, and cleared whenever a wedding is loaded. Recording lives in
// lib/history/recordLayout.ts, applying in lib/history/undoRedo.ts.
export const useHistoryStore = create<State & Action>((set) => ({
  past: [],
  future: [],
  reveal: null,

  push: (step) =>
    set((state) => ({
      past: [...state.past, step].slice(-MAX_STEPS),
      future: [],
    })),
  moveToFuture: (step) =>
    set((state) => ({
      past: state.past.slice(0, -1),
      future: [...state.future, step],
    })),
  moveToPast: (step) =>
    set((state) => ({
      past: [...state.past, step],
      future: state.future.slice(0, -1),
    })),
  setReveal: (reveal) => set({ reveal }),
  clear: () => set({ past: [], future: [], reveal: null }),
}))
