// @vitest-environment jsdom
import { renderHook } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { useReloadOnReturn } from "./useReloadOnReturn"
import { loadWedding } from "@/lib/sync/loadWedding"
import { run } from "@/lib/sync/mutations/shared"
import { clearEdits, markEdited, takeEdits } from "@/lib/sync/unsavedEdits"
import { useDialogStore } from "@/stores/dialog.store"
import { useGlobalStore } from "@/stores/global.store"
import { usePanelStore } from "@/stores/panel.store"

vi.mock("@/lib/sync/loadWedding", () => ({
  loadWedding: vi.fn(() => Promise.resolve()),
}))

const load = vi.mocked(loadWedding)
const comeBack = () => window.dispatchEvent(new Event("focus"))
const canCommit = () => load.mock.calls[0][2]?.()

describe("useReloadOnReturn", () => {
  let unmount = () => {}

  beforeEach(() => {
    vi.useFakeTimers()
    useGlobalStore.setState({ weddingId: "w1", role: "owner" })
    unmount = renderHook(() => useReloadOnReturn("w1", true)).unmount
    vi.advanceTimersByTime(60_000)
  })

  afterEach(() => {
    unmount()
    vi.useRealTimers()
    load.mockClear()
    clearEdits()
    usePanelStore.setState({ view: null })
    useDialogStore.getState().close()
    useGlobalStore.setState({ weddingId: undefined, role: undefined })
  })

  it("reloads once per return, not once per event", () => {
    comeBack()
    comeBack()
    expect(load).toHaveBeenCalledTimes(1)
    expect(canCommit()).toBe(true)
  })

  it("reloads under an open form nobody has edited", () => {
    usePanelStore.getState().openTableEdit("t1")
    comeBack()
    expect(load).toHaveBeenCalledTimes(1)
    expect(canCommit()).toBe(true)
  })

  it("postpones the reload until an edited form has been saved", async () => {
    usePanelStore.getState().openTableEdit("t1")
    markEdited("t1")
    comeBack()
    usePanelStore.getState().close()
    vi.advanceTimersByTime(10)
    expect(load).not.toHaveBeenCalled()

    takeEdits("t1")
    await run("test", Promise.resolve({ error: null }))
    vi.advanceTimersByTime(10)
    expect(load).toHaveBeenCalledTimes(1)
  })

  it("postpones the reload until an open dialog is closed", () => {
    useDialogStore.getState().open("Guest.Edit", { guestId: "g1" })
    comeBack()
    expect(load).not.toHaveBeenCalled()

    useDialogStore.getState().close()
    vi.advanceTimersByTime(10)
    expect(load).toHaveBeenCalledTimes(1)
  })

  it("loads again when an edit started while loading", () => {
    comeBack()
    useDialogStore.getState().open("Guest.Edit", { guestId: "g1" })
    expect(canCommit()).toBe(false)
    vi.advanceTimersByTime(10)
    expect(load).toHaveBeenCalledTimes(1)

    useDialogStore.getState().close()
    vi.advanceTimersByTime(10)
    expect(load).toHaveBeenCalledTimes(2)
  })

  it("waits out a write that is still being saved", () => {
    void run("test", new Promise<{ error: null }>(() => {}))
    comeBack()
    expect(load).not.toHaveBeenCalled()
  })

  it("drops the result when something was saved while loading", async () => {
    // The previous test leaves a write hanging on purpose, so count from a
    // fresh module rather than sharing its counter.
    vi.resetModules()
    const fresh = await import("./useReloadOnReturn")
    const shared = await import("@/lib/sync/mutations/shared")
    const { useGlobalStore: store } = await import("@/stores/global.store")
    const { loadWedding: freshLoad } = await import("@/lib/sync/loadWedding")
    store.setState({ weddingId: "w1", role: "owner" })
    unmount()
    unmount = renderHook(() => fresh.useReloadOnReturn("w1", true)).unmount
    vi.advanceTimersByTime(60_000)
    vi.mocked(freshLoad).mockClear()

    comeBack()
    await shared.run("test", Promise.resolve({ error: null }))
    expect(vi.mocked(freshLoad).mock.calls[0][2]?.()).toBe(false)
  })
})
