// @vitest-environment jsdom
import { cleanup, fireEvent, render } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { HallPanelContent } from "./HallPanelContent"
import { TablePanelContent } from "./TablePanelContent"
import { FixturePanelContent } from "./FixturePanelContent"
import type * as Mutations from "@/lib/sync/mutations"
import {
  saveTableRow,
  updateFixtureRow,
  updateHallRow,
} from "@/lib/sync/mutations"
import { clearEdits, hasUnsavedEdits } from "@/lib/sync/unsavedEdits"
import { TooltipProvider } from "@/components/ui/tooltip"
import { usePlannerStore } from "@/stores/planner.store"

vi.mock("@/lib/sync/mutations", async (original) => ({
  ...(await original<typeof Mutations>()),
  saveTableRow: vi.fn(() => Promise.resolve(true)),
  updateFixtureRow: vi.fn(() => Promise.resolve(true)),
  updateHallRow: vi.fn(() => Promise.resolve(true)),
}))

const size = { width: 2, height: 1 }
const table = {
  id: "t1",
  name: "Stary",
  shape: "rectangular" as const,
  capacity: 8,
  size,
  rotation: 0 as const,
  position: { x: 1, y: 1 },
  hallId: "h1",
  seats: [],
}

const forms = [
  ["hall", <HallPanelContent hallId="h1" />, updateHallRow],
  ["table", <TablePanelContent tableId="t1" />, saveTableRow],
  ["fixture", <FixturePanelContent fixtureId="f1" />, updateFixtureRow],
] as const

const open = (form: React.ReactNode) => {
  const view = render(<TooltipProvider>{form}</TooltipProvider>)
  const name =
    view.container.querySelector<HTMLInputElement>('input[type="text"]')!
  return { ...view, name }
}

beforeEach(() => {
  clearEdits()
  vi.clearAllMocks()
  usePlannerStore.setState({
    halls: [
      {
        id: "h1",
        name: "Sala",
        preset: "rectangle",
        size: { width: 20, height: 12 },
        position: { x: 0, y: 0 },
      },
    ],
    tables: [table],
    fixtures: [
      {
        id: "f1",
        name: "Bar",
        shape: "rectangle",
        size,
        rotation: 0,
        position: { x: 5, y: 5 },
        hallId: "h1",
      },
    ],
    guests: [],
  })
})
afterEach(cleanup)

describe("entity forms", () => {
  it.each(forms)(
    "%s: writes nothing when nothing was edited",
    (_, form, save) => {
      const { name, unmount } = open(form)
      fireEvent.focus(name)
      fireEvent.blur(name)
      unmount()
      expect(save).not.toHaveBeenCalled()
    }
  )

  it.each(forms)(
    "%s: saves an edit once, even without a blur",
    (_, form, save) => {
      const { name, unmount } = open(form)
      fireEvent.change(name, { target: { value: "Nowa" } })
      unmount()
      expect(save).toHaveBeenCalledTimes(1)
      expect(hasUnsavedEdits()).toBe(false)
    }
  )

  it("sends a failed save again on the next blur", async () => {
    vi.mocked(saveTableRow).mockResolvedValueOnce(false)
    const { name } = open(<TablePanelContent tableId="t1" />)
    fireEvent.change(name, { target: { value: "Nowa" } })
    fireEvent.blur(name)
    await Promise.resolve()
    fireEvent.blur(name)
    expect(saveTableRow).toHaveBeenCalledTimes(2)
  })

  it("edits start from the values a reload brought in", () => {
    const { name, rerender } = open(<TablePanelContent tableId="t1" />)
    usePlannerStore.setState((state) => ({
      tables: [{ ...table, capacity: 12 }],
      loadCount: state.loadCount + 1,
    }))
    rerender(
      <TooltipProvider>
        <TablePanelContent tableId="t1" />
      </TooltipProvider>
    )
    fireEvent.change(name, { target: { value: "Nowa" } })
    fireEvent.blur(name)
    expect(saveTableRow).toHaveBeenCalledWith(
      expect.objectContaining({ name: "Nowa", capacity: 12 }),
      []
    )
  })

  const capacityField = (container: HTMLElement) =>
    [
      ...container.querySelectorAll<HTMLInputElement>('input[type="number"]'),
    ].find((input) => input.value === "8")!

  it("saves a typed capacity when the panel closes without a blur", () => {
    const { container, unmount } = open(<TablePanelContent tableId="t1" />)
    fireEvent.change(capacityField(container), { target: { value: "12" } })
    unmount()
    expect(saveTableRow).toHaveBeenCalledTimes(1)
    expect(saveTableRow).toHaveBeenCalledWith(
      expect.objectContaining({ capacity: 12 }),
      []
    )
  })

  it("writes nothing when the capacity field is only visited", () => {
    const { container, unmount } = open(<TablePanelContent tableId="t1" />)
    const input = capacityField(container)
    fireEvent.focus(input)
    fireEvent.blur(input)
    unmount()
    expect(saveTableRow).not.toHaveBeenCalled()
  })

  it("does not save a table that was deleted under the form", () => {
    const { container, unmount } = open(<TablePanelContent tableId="t1" />)
    fireEvent.change(capacityField(container), { target: { value: "12" } })
    usePlannerStore.setState({ tables: [] })
    unmount()
    expect(saveTableRow).not.toHaveBeenCalled()
    expect(hasUnsavedEdits()).toBe(false)
  })
})
