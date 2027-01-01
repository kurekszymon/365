// @vitest-environment jsdom
import { createElement } from "react"
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import { TablePanelContent } from "./TablePanelContent"
import type { Guest } from "@/stores/planner.store"
import { TooltipProvider } from "@/components/ui/tooltip"
import { LOCAL_WEDDING_ID } from "@/lib/localWedding"
import { useGlobalStore } from "@/stores/global.store"
import { DEFAULT_TABLE, usePlannerStore } from "@/stores/planner.store"

// Nothing in here may reach a database; the local wedding never awaits these.
vi.mock("@/lib/supabase", () => ({
  supabase: { rpc: () => ({}), from: () => ({}) },
}))

const guest = (id: string): Guest => ({
  id,
  name: id,
  dietary: [],
  tableId: "t1",
  seatId: null,
})

beforeEach(() => {
  useGlobalStore.setState({ weddingId: LOCAL_WEDDING_ID, role: "owner" })
  usePlannerStore.setState({
    halls: [
      {
        id: "h1",
        name: "",
        preset: "rectangle",
        size: { width: 20, height: 12 },
        position: { x: 0, y: 0 },
      },
    ],
    tables: [
      {
        ...DEFAULT_TABLE,
        id: "t1",
        capacity: 4,
        position: { x: 1, y: 1 },
        hallId: "h1",
      },
    ],
    guests: [guest("g1"), guest("g2"), guest("g3")],
  })
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  useGlobalStore.setState({ weddingId: undefined, role: undefined })
  localStorage.clear()
})

const seated = () =>
  usePlannerStore.getState().guests.filter((g) => g.tableId === "t1").length
const capacity = () => usePlannerStore.getState().tables[0].capacity
const field = () => {
  render(
    createElement(
      TooltipProvider,
      null,
      createElement(TablePanelContent, { tableId: "t1" })
    )
  )
  return screen
    .getAllByRole("spinbutton")
    .find((input) => (input as HTMLInputElement).value === "4")!
}

it("keeps everyone seated while a bigger capacity is typed", () => {
  const input = field()
  fireEvent.change(input, { target: { value: "1" } })
  expect(seated()).toBe(3)
  fireEvent.change(input, { target: { value: "12" } })
  fireEvent.blur(input)
  expect(capacity()).toBe(12)
  expect(seated()).toBe(3)
})

it("applies a typed capacity after a pause, if everyone fits", () => {
  vi.useFakeTimers()
  const input = field()
  fireEvent.change(input, { target: { value: "12" } })
  act(() => vi.advanceTimersByTime(1500))
  expect(capacity()).toBe(4)
  act(() => vi.advanceTimersByTime(600))
  expect(capacity()).toBe(12)
  expect(seated()).toBe(3)
})

it("never unseats anyone just because of a pause", () => {
  vi.useFakeTimers()
  const input = field()
  fireEvent.change(input, { target: { value: "1" } })
  act(() => vi.advanceTimersByTime(10_000))
  expect(capacity()).toBe(4)
  expect(seated()).toBe(3)
})

it("unseats the overflow once a smaller capacity is confirmed", () => {
  const input = field()
  fireEvent.change(input, { target: { value: "2" } })
  fireEvent.blur(input)
  expect(capacity()).toBe(2)
  expect(seated()).toBe(2)
})
