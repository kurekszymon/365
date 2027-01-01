import { inKnownHall, sizeForCapacity } from "./layout"
import type { HallArea, PlacedRect, TableShape } from "./layout"
import type { Position, Size } from "@/stores/planner.store"
import {
  isSimplePolygon,
  nextHallPosition,
  rectInsidePolygon,
  round3,
  scaleVertices,
} from "@/lib/geometry"

// Checks a new arrangement of a hall before it is saved. Assistants give the
// centre of a table, because that is how people describe a layout; the database
// keeps the top-left corner.

// `x` and `y` are where the hall sits on the planner's canvas, next to the
// others. Assistants don't see them: they say nothing about the venue.
export type LayoutHall = HallArea & Position & { name: string; preset: string }

export type LayoutTable = PlacedRect & {
  id: string
  name: string
  shape: TableShape | "custom"
  capacity: number
}

export type LayoutFixture = PlacedRect & {
  id: string
  name: string
  shape: string
}

export type Layout = {
  halls: Array<LayoutHall>
  tables: Array<LayoutTable>
  fixtures: Array<LayoutFixture>
}

type Placement = {
  name?: string
  width?: number
  height?: number
  rotation?: number
  center_x?: number
  center_y?: number
  hall_id?: string
}

export type LayoutRequest = {
  halls: Array<{
    id?: string
    /** Names a new hall, so the rest of the request can put things in it. */
    ref?: string
    name?: string
    width?: number
    height?: number
    outline?: Array<Position>
  }>
  tables: Array<
    Placement & { id: string; shape?: TableShape; capacity?: number }
  >
  fixtures: Array<Placement & { id?: string; shape?: "rectangle" | "circle" }>
}

export type LayoutChange = {
  kind: "hall" | "table" | "fixture"
  id?: string
  /** Something new, saved under the given id. */
  add?: boolean
  fields: Record<string, unknown>
}

export type LayoutNote = { code: string } & Record<string, unknown>

// Narrower than this and nobody gets past the chairs.
const TIGHT_GAP = 0.9
// Tables pushed together are meant to touch, so this close is not "tight".
const TOUCHING = 0.05
const TOLERANCE = 0.002
// Enough for an assistant to see what is wrong without flooding the chat.
const MAX_NOTES = 40
const MIN_HALL_SIDE = 1

/**
 * Reads an outline the way the app stores one: starting at 0 on both axes, with
 * the hall's width and height taken from it. Four plain corners are a rectangle,
 * which has no outline at all. Returns a code when it can't be used.
 */
const readOutline = (
  outline: Array<Position>
): string | Pick<LayoutHall, "width" | "height" | "geometry" | "preset"> => {
  const vertices = outline.map((v) => ({ x: round3(v.x), y: round3(v.y) }))
  const xs = vertices.map((v) => v.x)
  const ys = vertices.map((v) => v.y)
  if (Math.min(...xs) !== 0 || Math.min(...ys) !== 0) {
    return "outline_must_start_at_zero"
  }
  if (!isSimplePolygon(vertices)) return "outline_crosses_itself"

  const width = Math.max(...xs)
  const height = Math.max(...ys)
  const isRectangle =
    vertices.length === 4 &&
    vertices.every(
      (v) => (v.x === 0 || v.x === width) && (v.y === 0 || v.y === height)
    )
  return isRectangle
    ? { width, height, geometry: null, preset: "rectangle" }
    : { width, height, geometry: { vertices, closed: true }, preset: "custom" }
}

const overlapOnCanvas = (a: LayoutHall, b: LayoutHall): boolean =>
  a.x < b.x + b.width &&
  b.x < a.x + a.width &&
  a.y < b.y + b.height &&
  b.y < a.y + a.height

/** Makes room on the canvas for a hall that grew over its neighbour. */
const pushNeighbours = (
  halls: Map<string, LayoutHall>,
  before: LayoutHall,
  after: LayoutHall
) => {
  const others = [...halls.values()].filter((h) => h.id !== after.id)
  const covers = others.some(
    (h) => overlapOnCanvas(h, after) && !overlapOnCanvas(h, before)
  )
  if (!covers) return
  for (const hall of others) {
    const right = hall.x >= before.x + before.width
    const below = hall.y >= before.y + before.height
    halls.set(hall.id, {
      ...hall,
      x: round3(hall.x + (right ? Math.max(0, after.width - before.width) : 0)),
      y: round3(
        hall.y + (below ? Math.max(0, after.height - before.height) : 0)
      ),
    })
  }
}

/** Width and height as they stand on the floor, after rotation. */
const standing = (item: Size & { rotation?: number }): Size =>
  item.rotation === 90
    ? { width: item.height, height: item.width }
    : { width: item.width, height: item.height }

export const centerOf = (
  item: Position & Size & { rotation?: number }
): { center_x: number; center_y: number } => {
  const size = standing(item)
  return {
    center_x: round3(item.x + size.width / 2),
    center_y: round3(item.y + size.height / 2),
  }
}

const isCircle = (shape: string) => shape === "round" || shape === "circle"

type Standing = PlacedRect & { shape: string }

/** Metres between two outlines. Below zero when they overlap. */
export const gapBetween = (a: Standing, b: Standing): number => {
  const sizeA = standing(a)
  const sizeB = standing(b)
  const centerA = centerOf(a)
  const centerB = centerOf(b)
  const dx = Math.abs(centerA.center_x - centerB.center_x)
  const dy = Math.abs(centerA.center_y - centerB.center_y)

  // A circle is its centre point, grown by the radius.
  const radius =
    (isCircle(a.shape) ? sizeA.width / 2 : 0) +
    (isCircle(b.shape) ? sizeB.width / 2 : 0)
  const halfWidth =
    (isCircle(a.shape) ? 0 : sizeA.width / 2) +
    (isCircle(b.shape) ? 0 : sizeB.width / 2)
  const halfHeight =
    (isCircle(a.shape) ? 0 : sizeA.height / 2) +
    (isCircle(b.shape) ? 0 : sizeB.height / 2)

  const outX = dx - halfWidth
  const outY = dy - halfHeight
  const distance =
    outX < 0 && outY < 0
      ? Math.max(outX, outY)
      : Math.hypot(Math.max(0, outX), Math.max(0, outY))
  return round3(distance - radius)
}

const fitsHall = (item: PlacedRect, hall: LayoutHall): boolean => {
  const size = standing(item)
  const inside =
    item.x >= -TOLERANCE &&
    item.y >= -TOLERANCE &&
    item.x + size.width <= hall.width + TOLERANCE &&
    item.y + size.height <= hall.height + TOLERANCE
  if (!inside || !hall.geometry) return inside
  return rectInsidePolygon(item, size, hall.geometry.vertices)
}

/** Applies a request to an item, keeping its centre unless a new one is given. */
const place = <T extends PlacedRect>(current: T, request: Placement): T => {
  const { center_x: x, center_y: y, ...fields } = request
  const next = { ...current, ...fields }
  const center = centerOf(current)
  const size = standing(next)
  return {
    ...next,
    x: round3((x ?? center.center_x) - size.width / 2),
    y: round3((y ?? center.center_y) - size.height / 2),
  }
}

const COLUMNS: Record<string, string> = { x: "pos_x", y: "pos_y" }

const changedFields = (before: object, after: object) => {
  const old = before as Record<string, unknown>
  return Object.fromEntries(
    Object.entries(after)
      .filter(
        ([key, value]) => key !== "id" && (value ?? null) !== (old[key] ?? null)
      )
      .map(([key, value]) => [COLUMNS[key] ?? key, value])
  )
}

/**
 * Works out what a request does to the plan. Any problem means nothing should
 * be saved; warnings are for the assistant to pass on.
 */
export const arrange = (
  plan: Layout,
  request: LayoutRequest,
  seated: ReadonlyMap<string, number> = new Map()
): {
  changes: Array<LayoutChange>
  problems: Array<LayoutNote>
  warnings: Array<LayoutNote>
} => {
  const problems: Array<LayoutNote> = []
  const warnings: Array<LayoutNote> = []
  const changes: Array<LayoutChange> = []

  const halls = new Map(plan.halls.map((hall) => [hall.id, hall]))
  const resizedHalls = new Set<string>()
  const touched = new Set<string>()

  const record = (
    kind: LayoutChange["kind"],
    id: string | undefined,
    fields: Record<string, unknown>
  ) => {
    if (Object.keys(fields).length > 0) changes.push({ kind, id, fields })
  }

  /** Swaps a new hall's ref for its id. False when there is no such hall. */
  const findHall = (placement: Placement): boolean => {
    const wanted = placement.hall_id
    if (!wanted) return true
    placement.hall_id = refs.get(wanted) ?? wanted
    if (halls.has(placement.hall_id)) return true
    problems.push({ code: "unknown_hall", hall_id: wanted })
    return false
  }

  // A new hall's ref to the id it is saved under.
  const refs = new Map<string, string>()

  for (const { id, ref, outline, ...fields } of request.halls) {
    const hall = id ? halls.get(id) : undefined
    if (id && !hall) {
      problems.push({ code: "unknown_hall", hall_id: id })
      continue
    }
    const drawn = outline ? readOutline(outline) : undefined
    if (typeof drawn === "string") {
      problems.push({ code: drawn, hall: fields.name ?? hall?.name ?? ref })
      continue
    }

    if (!hall) {
      const { width, height } = { ...fields, ...drawn }
      if (!width || !height) {
        problems.push({ code: "new_hall_needs_size_or_outline", ref })
        continue
      }
      const added: LayoutHall = {
        id: crypto.randomUUID(),
        name: fields.name ?? "",
        preset: "rectangle",
        ...nextHallPosition(
          [...halls.values()].map((h) => ({ position: h, size: h }))
        ),
        ...drawn,
        width,
        height,
      }
      halls.set(added.id, added)
      if (ref) refs.set(ref, added.id)
      continue
    }

    const next: LayoutHall = { ...hall, ...fields, ...drawn }
    // A size on its own stretches the outline, as when it is typed in the app.
    if (!drawn && hall.geometry) {
      next.geometry = {
        ...hall.geometry,
        vertices: scaleVertices(hall.geometry.vertices, hall, next),
      }
    }
    if (drawn || next.width !== hall.width || next.height !== hall.height) {
      resizedHalls.add(hall.id)
    } else {
      next.geometry = hall.geometry
    }
    halls.set(hall.id, next)
    pushNeighbours(halls, hall, next)
  }

  for (const hall of halls.values()) {
    if (Math.min(hall.width, hall.height) < MIN_HALL_SIDE) {
      problems.push({ code: "hall_too_small", hall: hall.name })
    }
    const original = plan.halls.find((h) => h.id === hall.id)
    if (original) {
      record("hall", hall.id, changedFields(original, hall))
    } else {
      changes.push({
        kind: "hall",
        id: hall.id,
        add: true,
        fields: changedFields({}, hall),
      })
    }
  }

  const knownHalls = [...halls.values()]
  const tables = new Map(
    inKnownHall(plan.tables, knownHalls).map((table) => [table.id, table])
  )
  const fixtures = new Map(
    inKnownHall(plan.fixtures, knownHalls).map((f) => [f.id, f])
  )
  const strays = new Set(
    [...plan.tables, ...plan.fixtures]
      .filter((item) => !item.hall_id || !halls.has(item.hall_id))
      .map((item) => item.id)
  )
  // Saves the hall of a stray along with its change. Left to the app to fill in,
  // it would look like a change made by hand, and undo_layout would skip it.
  const changedItem = (
    before: PlacedRect & { id: string },
    after: PlacedRect
  ) => ({
    ...changedFields(before, after),
    ...(strays.has(before.id) ? { hall_id: after.hall_id } : {}),
  })

  for (const { id, ...fields } of request.tables) {
    const table = tables.get(id)
    if (!table) {
      problems.push({ code: "unknown_table", table_id: id })
      continue
    }
    if (!findHall(fields)) continue
    if (
      table.shape === "custom" &&
      (fields.shape ?? fields.width ?? fields.height ?? fields.rotation) !==
        undefined
    ) {
      problems.push({
        code: "custom_shape_edited_in_app_only",
        item: table.name,
      })
      continue
    }
    const guests = seated.get(id) ?? 0
    if (fields.capacity !== undefined && fields.capacity < guests) {
      problems.push({
        code: "more_guests_than_seats",
        table: table.name,
        capacity: fields.capacity,
        seated: guests,
      })
      continue
    }

    const shape = fields.shape ?? table.shape
    const resized = { ...fields }
    // A new outline without a size gets the usual one for that many people.
    if (shape !== table.shape && shape !== "custom" && !fields.width) {
      Object.assign(
        resized,
        sizeForCapacity(shape, fields.capacity ?? table.capacity)
      )
    }
    if (shape === "round") {
      resized.width ??= table.width
      resized.height = resized.width
      resized.rotation = 0
    }
    const next = place(table, resized)
    tables.set(id, next)
    touched.add(id)
    record("table", id, changedItem(table, next))
  }

  for (const { id, ...fields } of request.fixtures) {
    if (!findHall(fields)) continue
    const current = id ? fixtures.get(id) : undefined
    if (id && !current) {
      problems.push({ code: "unknown_fixture", fixture_id: id })
      continue
    }
    if (
      current?.shape === "polygon" &&
      (fields.shape ?? fields.width ?? fields.height ?? fields.rotation) !==
        undefined
    ) {
      problems.push({
        code: "custom_shape_edited_in_app_only",
        item: current.name,
      })
      continue
    }

    const shape = fields.shape ?? current?.shape ?? "rectangle"
    const resized = { ...fields, shape }
    if (shape === "circle") {
      resized.width ??= current?.width
      resized.height = resized.width
      resized.rotation = 0
    }

    if (current) {
      const next = place(current, resized)
      fixtures.set(current.id, next)
      touched.add(current.id)
      record("fixture", current.id, changedItem(current, next))
      continue
    }

    const { name, width, height, center_x: x, center_y: y } = resized
    const hallId = fields.hall_id ?? halls.keys().next().value
    if (!name || !width || !height || x === undefined || y === undefined) {
      problems.push({ code: "new_fixture_needs_name_size_and_center", name })
      continue
    }
    if (!hallId) {
      problems.push({ code: "no_hall_yet" })
      continue
    }
    const rotation = fields.rotation ?? 0
    const size = standing({ width, height, rotation })
    const added: LayoutFixture = {
      id: `new-${fixtures.size}`,
      name,
      shape,
      width,
      height,
      rotation,
      hall_id: hallId,
      x: round3(x - size.width / 2),
      y: round3(y - size.height / 2),
    }
    fixtures.set(added.id, added)
    touched.add(added.id)
    record("fixture", undefined, changedFields({}, added))
  }

  const allTables = [...tables.values()]
  const allFixtures = [...fixtures.values()]

  for (const item of [...allTables, ...allFixtures]) {
    const hall = item.hall_id ? halls.get(item.hall_id) : undefined
    // Something left outside earlier, by hand, is not this change's problem.
    if (!hall || !(touched.has(item.id) || resizedHalls.has(hall.id))) continue
    if (!fitsHall(item, hall)) {
      problems.push({
        code: "outside_hall",
        item: item.name,
        ...centerOf(item),
        hall_width: hall.width,
        hall_height: hall.height,
      })
    }
  }

  allTables.forEach((table, index) => {
    for (const other of allTables.slice(index + 1)) {
      if (table.hall_id !== other.hall_id) continue
      if (!touched.has(table.id) && !touched.has(other.id)) continue
      const gap = gapBetween(table, other)
      const pair = { table_a: table.name, table_b: other.name }
      if (gap < -TOLERANCE) {
        // For a hand-drawn outline this compares bounding boxes, which can
        // overlap when the tables don't.
        const unsure = table.shape === "custom" || other.shape === "custom"
        const notes = unsure ? warnings : problems
        notes.push({ code: "tables_overlap", ...pair, by_metres: -gap })
      } else if (gap > TOUCHING && gap < TIGHT_GAP) {
        warnings.push({ code: "tight_gap", ...pair, metres: gap })
      }
    }
    for (const fixture of allFixtures) {
      if (table.hall_id !== fixture.hall_id) continue
      if (!touched.has(table.id) && !touched.has(fixture.id)) continue
      // Only a warning: a head table can stand on a stage.
      if (gapBetween(table, fixture) < -TOLERANCE) {
        warnings.push({
          code: "table_on_fixture",
          table: table.name,
          fixture: fixture.name,
        })
      }
    }
  })

  return {
    changes,
    problems: problems.slice(0, MAX_NOTES),
    warnings: warnings.slice(0, MAX_NOTES),
  }
}
