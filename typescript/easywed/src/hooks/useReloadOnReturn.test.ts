// @vitest-environment jsdom
import { renderHook } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { useReloadOnReturn } from "./useReloadOnReturn"
import { loadWedding } from "@/lib/sync/loadWedding"
import { run } from "@/lib/sync/mutations/shared"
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
    usePanelStore.setState({ view: null })
    useGlobalStore.setState({ weddingId: undefined, role: undefined })
  })

  it("reloads once per return, not once per event", () => {
    comeBack()
    comeBack()
    expect(load).toHaveBeenCalledTimes(1)
    expect(canCommit()).toBe(true)
  })

  it("leaves an open table form alone", () => {
    usePanelStore.getState().openTableEdit("t1")
    comeBack()
    expect(load).not.toHaveBeenCalled()
  })

  it("drops the result when a form was opened while loading", () => {
    comeBack()
    usePanelStore.getState().openTableEdit("t1")
    expect(canCommit()).toBe(false)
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
