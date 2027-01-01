import type { Measurement } from "@/stores/measures.store"
import type { Fixture, Guest, Hall, Table } from "@/stores/planner.store"

export type Change<T> = {
  id: string
  before: T | null
  after: T | null
  // Where it sat in its list, so bringing it back keeps the order ("Hall 2"
  // and the list panel both depend on it).
  index: number
}

// A guest who lost their table or seat because the layout changed under them.
export type Displaced = {
  guestId: string
  tableId: string
  seatId: string | null
}

type MeasurementShift = {
  id: string
  point: "a" | "b"
  objectId: string | undefined
  dx: number
  dy: number
}

// One undoable change. It holds only what changed, never the whole store:
// guests live next to the tables, and undoing a table move must not revert the
// seating done since.
export type LayoutStep = {
  halls: Array<Change<Hall>>
  tables: Array<Change<Table>>
  fixtures: Array<Change<Fixture>>
  displaced: Array<Displaced>
  removedMeasurements: Array<Measurement>
  measurementShifts: Array<MeasurementShift>
}

export type LayoutSnapshot = {
  halls: Array<Hall>
  tables: Array<Table>
  fixtures: Array<Fixture>
  guests: Array<Guest>
  measurements: Array<Measurement>
}

export type Direction = "undo" | "redo"

const same = (a: unknown, b: unknown) =>
  a === b || JSON.stringify(a) === JSON.stringify(b)

const diffList = <T extends { id: string }>(
  before: Array<T>,
  after: Array<T>
): Array<Change<T>> => {
  if (before === after) return []
  const beforeById = new Map(before.map((e) => [e.id, e]))
  const afterById = new Map(after.map((e) => [e.id, e]))
  const changes: Array<Change<T>> = []
  before.forEach((e, index) => {
    const next = afterById.get(e.id) ?? null
    if (!same(e, next))
      changes.push({ id: e.id, before: e, after: next, index })
  })
  after.forEach((e, index) => {
    if (!beforeById.has(e.id))
      changes.push({ id: e.id, before: null, after: e, index })
  })
  return changes
}

const diffDisplaced = (
  tables: Array<Change<Table>>,
  before: Array<Guest>,
  after: Array<Guest>
): Array<Displaced> => {
  // Only a removed or shrunk table displaces anyone. Any other seating change
  // was made by hand and is not ours to undo.
  const displacing = new Set(
    tables
      .filter(
        (c) => c.before && (!c.after || c.after.capacity < c.before.capacity)
      )
      .map((c) => c.id)
  )
  if (displacing.size === 0) return []
  const afterById = new Map(after.map((g) => [g.id, g]))
  return before.flatMap((g) => {
    if (!g.tableId || !displacing.has(g.tableId)) return []
    const now = afterById.get(g.id)
    if (!now) return []
    const lostTable = now.tableId === null
    const lostSeat = now.tableId === g.tableId && !!g.seatId && !now.seatId
    return lostTable || lostSeat
      ? [{ guestId: g.id, tableId: g.tableId, seatId: g.seatId ?? null }]
      : []
  })
}

// What changed between two snapshots, or null when the layout is the same.
export const diffLayout = (
  before: LayoutSnapshot,
  after: LayoutSnapshot
): LayoutStep | null => {
  const halls = diffList(before.halls, after.halls)
  const tables = diffList(before.tables, after.tables)
  const fixtures = diffList(before.fixtures, after.fixtures)
  if (halls.length + tables.length + fixtures.length === 0) return null

  const measurementsAfter = new Map(after.measurements.map((m) => [m.id, m]))
  const removedMeasurements: Array<Measurement> = []
  const measurementShifts: Array<MeasurementShift> = []
  for (const m of before.measurements) {
    const now = measurementsAfter.get(m.id)
    if (!now) {
      removedMeasurements.push(m)
      continue
    }
    for (const point of ["a", "b"] as const) {
      const dx = now[point].x - m[point].x
      const dy = now[point].y - m[point].y
      if (dx !== 0 || dy !== 0)
        measurementShifts.push({
          id: m.id,
          point,
          objectId: m[point].objectId,
          dx,
          dy,
        })
    }
  }

  return {
    halls,
    tables,
    fixtures,
    displaced: diffDisplaced(tables, before.guests, after.guests),
    removedMeasurements,
    measurementShifts,
  }
}

// Writes only the fields the step changed, leaving the rest as they are now.
const patch = <T extends object>(current: T, from: T, to: T): T => {
  const next = { ...current }
  const keys = new Set([...Object.keys(from), ...Object.keys(to)])
  for (const key of keys as Set<keyof T>)
    if (!same(from[key], to[key])) next[key] = to[key]
  return next
}

const applyList = <T extends { id: string }>(
  current: Array<T>,
  changes: Array<Change<T>>,
  direction: Direction
): Array<T> => {
  if (changes.length === 0) return current
  const byId = new Map(changes.map((c) => [c.id, c]))
  const next = current.flatMap((e) => {
    const change = byId.get(e.id)
    if (!change) return [e]
    const from = direction === "undo" ? change.after : change.before
    const to = direction === "undo" ? change.before : change.after
    if (!to) return []
    return [from ? patch(e, from, to) : e]
  })
  const present = new Set(current.map((e) => e.id))
  const restored = changes
    .filter((c) => !present.has(c.id))
    .sort((a, b) => a.index - b.index)
  for (const change of restored) {
    const from = direction === "undo" ? change.after : change.before
    const to = direction === "undo" ? change.before : change.after
    if (to && !from) next.splice(change.index, 0, to)
  }
  return next
}

const seatIndex = (seatId: string | null | undefined): number | null => {
  const match = /^seat-(\d+)$/.exec(seatId ?? "")
  return match ? Number(match[1]) : null
}

// Frees guests whose table is gone or no longer has room for them.
const releaseGuests = (
  guests: Array<Guest>,
  before: Array<Table>,
  after: Array<Table>
): { guests: Array<Guest>; displaced: Array<Displaced> } => {
  const afterById = new Map(after.map((t) => [t.id, t]))
  const unseat = new Set<string>()
  const unpin = new Set<string>()
  for (const table of before) {
    const now = afterById.get(table.id)
    if (now && now.capacity >= table.capacity) continue
    const seated = guests.filter((g) => g.tableId === table.id)
    if (!now) {
      for (const g of seated) unseat.add(g.id)
      continue
    }
    const outOfRange = (g: Guest) => (seatIndex(g.seatId) ?? -1) >= now.capacity
    // People on a seat that still exists keep it; the rest fill what's left.
    const keepsSeat = (g: Guest) => !!g.seatId && !outOfRange(g)
    const ordered = [
      ...seated.filter(keepsSeat),
      ...seated.filter((g) => !keepsSeat(g)),
    ]
    for (const g of ordered.slice(now.capacity)) unseat.add(g.id)
    for (const g of ordered.slice(0, now.capacity))
      if (outOfRange(g)) unpin.add(g.id)
  }
  if (unseat.size + unpin.size === 0) return { guests, displaced: [] }

  const displaced: Array<Displaced> = []
  const next = guests.map((g) => {
    if (!g.tableId || (!unseat.has(g.id) && !unpin.has(g.id))) return g
    displaced.push({
      guestId: g.id,
      tableId: g.tableId,
      seatId: g.seatId ?? null,
    })
    return unseat.has(g.id)
      ? { ...g, tableId: null, seatId: null }
      : { ...g, seatId: null }
  })
  return { guests: next, displaced }
}

// Puts displaced guests back, unless they have been seated elsewhere since or
// the table has filled up.
const reseatGuests = (
  guests: Array<Guest>,
  displaced: Array<Displaced>,
  tables: Array<Table>
): { guests: Array<Guest>; tableIds: Set<string> } => {
  const tableIds = new Set<string>()
  let next = guests
  for (const d of displaced) {
    const table = tables.find((t) => t.id === d.tableId)
    const guest = next.find((g) => g.id === d.guestId)
    if (!table || !guest) continue
    if (guest.tableId && (guest.tableId !== d.tableId || guest.seatId)) continue
    const others = next.filter(
      (g) => g.tableId === d.tableId && g.id !== d.guestId
    )
    if (others.length >= table.capacity) continue
    const seatFree =
      (seatIndex(d.seatId) ?? 0) < table.capacity &&
      !others.some((g) => g.seatId === d.seatId)
    const seatId = d.seatId && seatFree ? d.seatId : null
    next = next.map((g) =>
      g.id === d.guestId ? { ...g, tableId: d.tableId, seatId } : g
    )
    tableIds.add(d.tableId)
  }
  return { guests: next, tableIds }
}

export type AppliedStep = {
  next: LayoutSnapshot
  // The same step, updated for the opposite direction.
  step: LayoutStep
  // Guests who no longer have a table at all.
  unseatedCount: number
  // Surviving tables whose guest list changed and has to be saved with them.
  rosterTableIds: Set<string>
}

export const applyStep = (
  step: LayoutStep,
  direction: Direction,
  current: LayoutSnapshot
): AppliedStep => {
  const halls = applyList(current.halls, step.halls, direction)
  const tables = applyList(current.tables, step.tables, direction)
  const fixtures = applyList(current.fixtures, step.fixtures, direction)

  const released = releaseGuests(current.guests, current.tables, tables)
  const reseated = reseatGuests(released.guests, step.displaced, tables)

  const alive = new Set([...tables, ...fixtures].map((e) => e.id))
  const removed = new Set(
    [...current.tables, ...current.fixtures]
      .map((e) => e.id)
      .filter((id) => !alive.has(id))
  )
  const isAnchoredToRemoved = (m: Measurement) =>
    [m.a.objectId, m.b.objectId].some((id) => id && removed.has(id))
  const sign = direction === "undo" ? -1 : 1
  const shifted = current.measurements.map((m) => {
    let next = m
    for (const s of step.measurementShifts)
      if (s.id === m.id && m[s.point].objectId === s.objectId)
        next = {
          ...next,
          [s.point]: {
            ...next[s.point],
            x: next[s.point].x + sign * s.dx,
            y: next[s.point].y + sign * s.dy,
          },
        }
    return next
  })
  const kept = shifted.filter((m) => !isAnchoredToRemoved(m))
  const keptIds = new Set(kept.map((m) => m.id))

  const tableIds = new Set(tables.map((t) => t.id))
  const finalGuests = new Map(reseated.guests.map((g) => [g.id, g]))
  return {
    next: {
      halls,
      tables,
      fixtures,
      guests: reseated.guests,
      measurements: [
        ...kept,
        ...step.removedMeasurements.filter((m) => !keptIds.has(m.id)),
      ],
    },
    step: {
      ...step,
      displaced: released.displaced,
      removedMeasurements: current.measurements.filter(isAnchoredToRemoved),
    },
    unseatedCount: released.displaced.filter(
      (d) => !finalGuests.get(d.guestId)?.tableId
    ).length,
    rosterTableIds: new Set([
      ...reseated.tableIds,
      ...released.displaced
        .map((d) => d.tableId)
        .filter((id) => tableIds.has(id)),
    ]),
  }
}
