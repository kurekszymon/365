import { applyStep } from "./layoutStep"
import { isRecording, readLayout } from "./recordLayout"
import type {
  AppliedStep,
  Change,
  Direction,
  LayoutSnapshot,
  LayoutStep,
} from "./layoutStep"
import type { Reveal } from "@/stores/history.store"
import type { Fixture, Hall, Table } from "@/stores/planner.store"
import {
  deleteHallRow,
  restoreFixtures,
  restoreTables,
  saveTableRow,
  softDeleteFixtures,
  softDeleteTables,
  updateFixturePos,
  updateFixtureRow,
  updateTablePos,
  updateTableSeats,
  upsertHalls,
} from "@/lib/sync/mutations"
import { enqueueWrite } from "@/lib/sync/writeQueue"
import { selectCanEdit, useGlobalStore } from "@/stores/global.store"
import { useHistoryStore } from "@/stores/history.store"
import { useMeasuresStore } from "@/stores/measures.store"
import { usePanelStore } from "@/stores/panel.store"
import { getEffectiveSize, usePlannerStore } from "@/stores/planner.store"
import { useViewStore } from "@/stores/view.store"

export type HistoryNotice = {
  subject: "hall" | "table" | "fixture" | "seat" | "many"
  effect: "restored" | "removed" | "moved" | "changed"
  unseatedCount: number
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

// True when nothing but the listed fields differs.
const onlyDiffersIn = <T extends object>(
  a: T,
  b: T,
  fields: Array<keyof T>
): boolean => {
  const ignored = Object.fromEntries(fields.map((f) => [f, undefined]))
  return same({ ...a, ...ignored }, { ...b, ...ignored })
}

// Splits a list into what a step brought back, edited and took away.
const compare = <T extends { id: string }>(
  changes: Array<Change<T>>,
  before: Array<T>,
  after: Array<T>
) => {
  const restored: Array<T> = []
  const edited: Array<{ from: T; to: T }> = []
  const removed: Array<T> = []
  for (const { id } of changes) {
    const from = before.find((e) => e.id === id)
    const to = after.find((e) => e.id === id)
    if (from && to) edited.push({ from, to })
    else if (to) restored.push(to)
    else if (from) removed.push(from)
  }
  return { restored, edited, removed }
}

const saveTableChange = async (
  from: Table,
  to: Table,
  saveRoster: () => Promise<boolean>
): Promise<boolean> => {
  const moved = !same([from.position, from.hallId], [to.position, to.hallId])
  if (moved)
    await updateTablePos(to.id, to.position.x, to.position.y, to.hallId)
  if (onlyDiffersIn(from, to, ["position", "hallId"])) return true
  return onlyDiffersIn(from, to, ["position", "hallId", "seats"])
    ? updateTableSeats(to.id, to.seats ?? [])
    : saveRoster()
}

const saveFixtureChange = async (
  from: Fixture,
  to: Fixture
): Promise<boolean> => {
  const moved = !same([from.position, from.hallId], [to.position, to.hallId])
  if (moved)
    await updateFixturePos(to.id, to.position.x, to.position.y, to.hallId)
  if (onlyDiffersIn(from, to, ["position", "hallId"])) return true
  return updateFixtureRow(to.id, {
    name: to.name,
    shape: to.shape,
    width: to.size.width,
    height: to.size.height,
    rotation: to.rotation,
    geometry: to.geometry ?? null,
  })
}

// One queued job, in the order the foreign keys need: halls exist before
// anything points at them, and are deleted once nothing does.
const persist = (
  step: LayoutStep,
  before: LayoutSnapshot,
  { next, rosterTableIds }: AppliedStep
) => {
  const halls = compare(step.halls, before.halls, next.halls)
  const tables = compare(step.tables, before.tables, next.tables)
  const fixtures = compare(step.fixtures, before.fixtures, next.fixtures)

  // Saves a table together with who sits at it, in one transaction.
  const saveRoster = (table: Table) =>
    saveTableRow(
      table,
      next.guests
        .filter((g) => g.tableId === table.id)
        .map((g) => ({ id: g.id, seatId: g.seatId ?? null }))
    )

  void enqueueWrite(async () => {
    const hallsOk = await upsertHalls([
      ...halls.restored,
      ...halls.edited.map((e) => e.to),
    ])
    if (!hallsOk) return false

    await Promise.all([
      restoreTables(tables.restored).then((ok) =>
        ok
          ? Promise.all(
              tables.restored
                .filter((t) => rosterTableIds.has(t.id))
                .map(saveRoster)
            )
          : []
      ),
      restoreFixtures(fixtures.restored),
      ...tables.edited.map(({ from, to }) =>
        saveTableChange(from, to, () => saveRoster(to))
      ),
      ...fixtures.edited.map(({ from, to }) => saveFixtureChange(from, to)),
      softDeleteTables(tables.removed.map((t) => t.id)),
      softDeleteFixtures(fixtures.removed.map((f) => f.id)),
    ])
    for (const hall of halls.removed) await deleteHallRow(hall.id)
    return true
  })
}

const describe = (
  step: LayoutStep,
  before: LayoutSnapshot,
  next: LayoutSnapshot
): Omit<HistoryNotice, "unseatedCount"> => {
  const effectOf = <T extends Hall | Table | Fixture>(
    changes: Array<Change<T>>,
    from: Array<T>,
    to: Array<T>
  ): HistoryNotice["effect"] => {
    const { restored, edited, removed } = compare(changes, from, to)
    if (restored.length === changes.length) return "restored"
    if (removed.length === changes.length) return "removed"
    const onlyMoved = edited.every((e) =>
      onlyDiffersIn<Hall | Table | Fixture>(e.from, e.to, [
        "position",
        "hallId" as never,
      ])
    )
    return edited.length === changes.length && onlyMoved ? "moved" : "changed"
  }

  // A hall brings its contents along, so it's the one worth naming.
  if (step.halls.length > 0)
    return {
      subject: "hall",
      effect: effectOf(step.halls, before.halls, next.halls),
    }
  if (step.tables.length + step.fixtures.length > 1) {
    const effects = new Set<HistoryNotice["effect"]>()
    if (step.tables.length > 0)
      effects.add(effectOf(step.tables, before.tables, next.tables))
    if (step.fixtures.length > 0)
      effects.add(effectOf(step.fixtures, before.fixtures, next.fixtures))
    return {
      subject: "many",
      effect: effects.size === 1 ? [...effects][0] : "changed",
    }
  }
  if (step.fixtures.length > 0)
    return {
      subject: "fixture",
      effect: effectOf(step.fixtures, before.fixtures, next.fixtures),
    }
  const { edited } = compare(step.tables, before.tables, next.tables)
  if (
    edited.length > 0 &&
    onlyDiffersIn(edited[0].from, edited[0].to, ["seats"])
  )
    return { subject: "seat", effect: "moved" }
  return {
    subject: "table",
    effect: effectOf(step.tables, before.tables, next.tables),
  }
}

// World-space box around everything the step touched. Removed things count
// where they used to be, so the camera still goes to the right spot.
const revealOf = (
  step: LayoutStep,
  before: LayoutSnapshot,
  next: LayoutSnapshot
): Reveal | null => {
  const boxes: Array<Reveal["rect"]> = []
  for (const { id } of step.halls) {
    const hall =
      next.halls.find((h) => h.id === id) ??
      before.halls.find((h) => h.id === id)
    if (hall) boxes.push({ ...hall.position, ...hall.size })
  }
  const entityIds = [...step.tables, ...step.fixtures].map((c) => c.id)
  for (const id of entityIds) {
    const byId = (e: Table | Fixture) => e.id === id
    const entity =
      [...next.tables, ...next.fixtures].find(byId) ??
      [...before.tables, ...before.fixtures].find(byId)
    const hall =
      next.halls.find((h) => h.id === entity?.hallId) ??
      before.halls.find((h) => h.id === entity?.hallId)
    if (!entity || !hall) continue
    boxes.push({
      x: hall.position.x + entity.position.x,
      y: hall.position.y + entity.position.y,
      ...getEffectiveSize(entity.size, entity.rotation),
    })
  }
  if (boxes.length === 0) return null
  const x = Math.min(...boxes.map((b) => b.x))
  const y = Math.min(...boxes.map((b) => b.y))
  return {
    ids: [...step.halls.map((c) => c.id), ...entityIds],
    rect: {
      x,
      y,
      width: Math.max(...boxes.map((b) => b.x + b.width)) - x,
      height: Math.max(...boxes.map((b) => b.y + b.height)) - y,
    },
  }
}

// Drops a selection or outline editor whose target the step took away.
const tidyPanel = (next: LayoutSnapshot) => {
  const panel = usePanelStore.getState()
  const { view, selectedId } = panel
  if (view?.kind === "shape.edit") {
    const target = (
      view.entityKind === "hall" ? next.halls : next.fixtures
    ).find((e) => e.id === view.id)
    if (!target?.geometry) panel.close()
  }
  if (
    selectedId &&
    ![...next.tables, ...next.fixtures].some((e) => e.id === selectedId)
  )
    panel.select(null)
}

// Applies the newest step in the given direction and saves it. Returns what to
// tell the user, or null when there was nothing to do.
const travel = (direction: Direction): HistoryNotice | null => {
  const global = useGlobalStore.getState()
  // Mid-edit, the open form holds its own copy and would write it straight back.
  if (isRecording() || !selectCanEdit(global)) return null
  const history = useHistoryStore.getState()
  const step = (direction === "undo" ? history.past : history.future).at(-1)
  if (!step) return null

  const before = readLayout(usePlannerStore.getState)
  const applied = applyStep(step, direction, before)
  const { next } = applied

  usePlannerStore.setState((state) => {
    const hallIds = new Set(next.halls.map((h) => h.id))
    const known = new Set(state.hallZOrder)
    return {
      halls: next.halls,
      tables: next.tables,
      fixtures: next.fixtures,
      guests: next.guests,
      hallZOrder: [
        ...state.hallZOrder.filter((id) => hallIds.has(id)),
        // A hall that comes back lands on top, like a new one.
        ...step.halls
          .map((c) => c.id)
          .filter((id) => hallIds.has(id) && !known.has(id)),
      ],
    }
  })
  const { weddingId } = global
  if (weddingId)
    useMeasuresStore.setState((state) => ({
      byWedding: { ...state.byWedding, [weddingId]: next.measurements },
    }))

  if (direction === "undo") history.moveToFuture(applied.step)
  else history.moveToPast(applied.step)

  persist(step, before, applied)
  tidyPanel(next)

  const notice = describe(step, before, next)
  // Seat markers are hidden by default, and the change has to be visible.
  if (notice.subject === "seat") useViewStore.setState({ showSeats: true })
  history.setReveal(revealOf(step, before, next))
  return { ...notice, unseatedCount: applied.unseatedCount }
}

export const undoLayout = () => travel("undo")
export const redoLayout = () => travel("redo")
