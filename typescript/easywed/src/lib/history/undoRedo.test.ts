// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { beginStep } from "./recordLayout"
import { redoLayout, undoLayout } from "./undoRedo"
import type { Guest, Hall, Table } from "@/stores/planner.store"
import * as mutations from "@/lib/sync/mutations"
import { flushWrites } from "@/lib/sync/writeQueue"
import { useGlobalStore } from "@/stores/global.store"
import { useHistoryStore } from "@/stores/history.store"
import { useMeasuresStore } from "@/stores/measures.store"
import { DEFAULT_TABLE, usePlannerStore } from "@/stores/planner.store"

const calls: Array<string> = []

// Listed by name rather than built from the original module: loading that pulls
// in the planner store, which would then keep the real writes.
vi.mock("@/lib/sync/mutations", () => ({
  deleteHallRow: vi.fn(),
  insertFixture: vi.fn(),
  insertGuest: vi.fn(),
  insertGuests: vi.fn(),
  insertHall: vi.fn(),
  insertTable: vi.fn(),
  insertTables: vi.fn(),
  reassignTableGuests: vi.fn(),
  restoreFixtures: vi.fn(),
  restoreTables: vi.fn(),
  saveTableRow: vi.fn(),
  softDeleteFixture: vi.fn(),
  softDeleteFixtures: vi.fn(),
  softDeleteGuest: vi.fn(),
  softDeleteTable: vi.fn(),
  softDeleteTables: vi.fn(),
  updateFixturePos: vi.fn(),
  updateFixtureRow: vi.fn(),
  updateGuestDetails: vi.fn(),
  updateGuestSeat: vi.fn(),
  updateHallPos: vi.fn(),
  updateHallRow: vi.fn(),
  updateTablePos: vi.fn(),
  updateTableSeats: vi.fn(),
  updateWedding: vi.fn(),
  upsertHalls: vi.fn(),
}))
// Backstop: nothing in here may reach a database.
vi.mock("@/lib/supabase", () => ({ supabase: {} }))

const WEDDING = "cloud"

const hall = (id: string, x = 0): Hall => ({
  id,
  name: id,
  preset: "rectangle",
  size: { width: 20, height: 12 },
  position: { x, y: 0 },
})
const table = (id: string, over: Partial<Table> = {}): Table => ({
  ...DEFAULT_TABLE,
  id,
  name: id,
  position: { x: 1, y: 1 },
  hallId: "h1",
  seats: [],
  ...over,
})
const guest = (id: string, tableId: string | null = null, seatId?: string) =>
  ({ id, name: id, dietary: [], tableId, seatId: seatId ?? null }) as Guest

const planner = () => usePlannerStore.getState()
const tableOf = (id: string) => planner().tables.find((t) => t.id === id)
const guestOf = (id: string) => planner().guests.find((g) => g.id === id)
const steps = () => useHistoryStore.getState().past.length

beforeEach(() => {
  calls.length = 0
  for (const [name, fn] of Object.entries(mutations))
    if (vi.isMockFunction(fn))
      fn.mockImplementation(async () => {
        await Promise.resolve()
        calls.push(name)
        return true
      })
  useGlobalStore.setState({ weddingId: WEDDING, role: "owner" })
  useMeasuresStore.setState({ byWedding: {} })
  usePlannerStore.setState({
    halls: [hall("h1"), hall("h2", 30)],
    tables: [table("t1"), table("t2", { position: { x: 5, y: 5 } })],
    fixtures: [],
    guests: [],
    hallZOrder: [],
  })
  useHistoryStore.getState().clear()
})

afterEach(async () => {
  await flushWrites()
  useGlobalStore.setState({ weddingId: undefined, role: undefined })
  localStorage.clear()
})

describe("undo and redo", () => {
  it("moves a table back and forth, across halls", () => {
    planner().updateTablePosition("t1", 3, 4, "h2")
    expect(undoLayout()).toMatchObject({ subject: "table", effect: "moved" })
    expect(tableOf("t1")).toMatchObject({
      position: { x: 1, y: 1 },
      hallId: "h1",
    })
    redoLayout()
    expect(tableOf("t1")).toMatchObject({
      position: { x: 3, y: 4 },
      hallId: "h2",
    })
  })

  it("ignores a drop that changed nothing", () => {
    planner().updateTablePosition("t1", 1, 1)
    expect(steps()).toBe(0)
  })

  it("never records or reverts seating", () => {
    usePlannerStore.setState({ guests: [guest("g1")] })
    planner().updateTablePosition("t1", 3, 4)
    planner().assignGuestToSeat("g1", "t2", "seat-0", null)
    expect(steps()).toBe(1)
    undoLayout()
    expect(guestOf("g1")).toMatchObject({ tableId: "t2", seatId: "seat-0" })
  })

  it("drops the redo steps once something new happens", () => {
    planner().updateTablePosition("t1", 3, 4)
    undoLayout()
    planner().updateTablePosition("t2", 6, 6)
    expect(redoLayout()).toBeNull()
  })

  it("does nothing for a viewer or while a form is open", () => {
    planner().updateTablePosition("t1", 3, 4)
    useGlobalStore.setState({ role: "viewer" })
    expect(undoLayout()).toBeNull()
    useGlobalStore.setState({ role: "owner" })
    const end = beginStep(usePlannerStore.getState)
    expect(undoLayout()).toBeNull()
    end()
    expect(undoLayout()).not.toBeNull()
  })

  it("treats a whole form session as one step", () => {
    const end = beginStep(usePlannerStore.getState)
    planner().updateHall("h1", { name: "A" })
    planner().updateHall("h1", { size: { width: 25, height: 12 } })
    planner().saveHall("h1")
    end()
    expect(steps()).toBe(1)
    undoLayout()
    expect(planner().halls[0]).toMatchObject({
      name: "h1",
      size: { width: 20, height: 12 },
    })
  })
})

describe("guests at a table that comes or goes", () => {
  it("seats them again when the delete is undone", () => {
    usePlannerStore.setState({
      guests: [guest("g1", "t1", "seat-2"), guest("g2", "t1")],
    })
    planner().deleteTable("t1")
    planner().assignGuestToSeat("g2", "t2", "seat-0", null)
    expect(undoLayout()).toMatchObject({ effect: "restored", unseatedCount: 0 })
    expect(planner().tables.map((t) => t.id)).toEqual(["t1", "t2"])
    expect(guestOf("g1")).toMatchObject({ tableId: "t1", seatId: "seat-2" })
    // Seated elsewhere in the meantime, so left alone.
    expect(guestOf("g2")?.tableId).toBe("t2")
  })

  it("unseats them when the add is undone, and back on redo", () => {
    usePlannerStore.setState({ guests: [guest("g1")] })
    const id = planner().addTable({ ...DEFAULT_TABLE, hallId: "h1" })
    planner().assignGuestToSeat("g1", id, "seat-1", null)
    expect(undoLayout()).toMatchObject({ effect: "removed", unseatedCount: 1 })
    expect(guestOf("g1")).toMatchObject({ tableId: null, seatId: null })
    redoLayout()
    expect(guestOf("g1")).toMatchObject({ tableId: id, seatId: "seat-1" })
  })

  it("unseats only the overflow when added capacity is undone", () => {
    usePlannerStore.setState({ tables: [table("t1", { capacity: 1 })] })
    const end = beginStep(usePlannerStore.getState)
    planner().updateTable("t1", table("t1", { capacity: 2 }))
    end()
    usePlannerStore.setState({
      guests: [guest("g1", "t1", "seat-1"), guest("g2", "t1", "seat-0")],
    })
    expect(undoLayout()).toMatchObject({ unseatedCount: 1 })
    expect(guestOf("g1")?.tableId).toBeNull()
    expect(guestOf("g2")).toMatchObject({ tableId: "t1", seatId: "seat-0" })
    redoLayout()
    expect(guestOf("g1")).toMatchObject({ tableId: "t1", seatId: "seat-1" })
  })
})

describe("halls", () => {
  it("restores a deleted hall with its tables and guests", async () => {
    usePlannerStore.setState({ guests: [guest("g1", "t1", "seat-0")] })
    planner().deleteHall("h1", { kind: "delete" })
    expect(undoLayout()).toMatchObject({ subject: "hall", effect: "restored" })
    expect(planner().halls.map((h) => h.id)).toEqual(["h1", "h2"])
    expect(planner().tables).toHaveLength(2)
    expect(guestOf("g1")?.tableId).toBe("t1")

    await flushWrites()
    const order = ["deleteHallRow", "upsertHalls", "restoreTables"]
    expect(calls.filter((c) => order.includes(c))).toEqual(order)
  })

  it("moves the contents back when the hall had been merged away", () => {
    planner().deleteHall("h1", { kind: "move", targetHallId: "h2" })
    expect(tableOf("t1")?.hallId).toBe("h2")
    undoLayout()
    expect(tableOf("t1")).toMatchObject({
      hallId: "h1",
      position: { x: 1, y: 1 },
    })
  })
})

describe("measurements", () => {
  const measurements = () =>
    useMeasuresStore.getState().byWedding[WEDDING] ?? []
  beforeEach(() => {
    useMeasuresStore
      .getState()
      .addMeasurement(WEDDING, { x: 1, y: 1, objectId: "t1" }, { x: 9, y: 9 })
  })

  it("follow a table through a move and its undo", () => {
    planner().updateTablePosition("t1", 3, 4)
    expect(measurements()[0].a).toMatchObject({ x: 3, y: 4 })
    undoLayout()
    expect(measurements()[0]).toMatchObject({
      a: { x: 1, y: 1 },
      b: { x: 9, y: 9 },
    })
  })

  it("come back with a deleted table", () => {
    planner().deleteTable("t1")
    expect(measurements()).toHaveLength(0)
    undoLayout()
    expect(measurements()).toHaveLength(1)
  })
})

describe("saving", () => {
  it("finishes the delete before restoring the table", async () => {
    usePlannerStore.setState({ guests: [guest("g1", "t1", "seat-2")] })
    planner().deleteTable("t1")
    undoLayout()
    await flushWrites()
    const order = ["softDeleteTable", "restoreTables", "saveTableRow"]
    expect(calls.filter((c) => order.includes(c))).toEqual(order)
    expect(mutations.saveTableRow).toHaveBeenLastCalledWith(
      expect.objectContaining({ id: "t1" }),
      [{ id: "g1", seatId: "seat-2" }]
    )
  })

  it("writes only the position when a move is undone", async () => {
    planner().updateTablePosition("t1", 3, 4)
    await flushWrites()
    calls.length = 0
    undoLayout()
    await flushWrites()
    expect(mutations.updateTablePos).toHaveBeenLastCalledWith("t1", 1, 1, "h1")
    expect(calls).not.toContain("saveTableRow")
  })
})
