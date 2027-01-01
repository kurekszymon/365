import type { Geometry, Position, Size } from "@/stores/planner.store"
import { rectInsidePolygon, round3 } from "@/lib/geometry"

// Finds sizes and free floor for tables an assistant asks for. It only says how
// many people a table seats; working out metres is a job for code.

export type TableShape = "round" | "rectangular"

export type PlacedRect = {
  hall_id: string | null
  x: number
  y: number
  width: number
  height: number
  rotation?: number
}

export type HallArea = {
  id: string
  width: number
  height: number
  geometry?: Geometry | null
}

export type TableRequest = {
  name: string
  shape: TableShape
  capacity: number
  hall_id?: string
}

export type PlacedTable = Omit<TableRequest, "hall_id"> &
  Size &
  Position & { hall_id: string }

// Table edge per person, in metres.
const EDGE_PER_GUEST = 0.6
const STEP = 0.25
// Gap between tables, and between a table and the wall. Chairs on both sides
// plus room to walk, tightened only when the room is too small for that.
const CLEARANCES = [1.5, 1.2, 0.9]

/** Same sizes as TABLE_PRESETS up to their capacity, then growing with it. */
export const sizeForCapacity = (shape: TableShape, capacity: number): Size => {
  if (shape === "round") {
    const diameter =
      capacity <= 8 ? 1.5 : Math.ceil(capacity * EDGE_PER_GUEST * 3.2) / 10
    return { width: diameter, height: diameter }
  }
  if (capacity <= 6) return { width: 1.8, height: 0.8 }
  if (capacity <= 10) return { width: 2.4, height: 1 }
  // One person at each end, the rest along the two long sides.
  return {
    width: round3(Math.ceil((capacity - 2) / 2) * EDGE_PER_GUEST),
    height: 1,
  }
}

const footprint = (rect: PlacedRect): PlacedRect =>
  rect.rotation === 90
    ? { ...rect, width: rect.height, height: rect.width }
    : rect

const tooClose = (a: PlacedRect, b: PlacedRect, gap: number): boolean =>
  a.x < b.x + b.width + gap &&
  b.x < a.x + a.width + gap &&
  a.y < b.y + b.height + gap &&
  b.y < a.y + a.height + gap

/**
 * The first free spot, scanning from the top-left corner or on from `from`.
 * The Worker may get only 10 ms of CPU per request, so this must stay cheap.
 */
const findSpot = (
  hall: HallArea,
  size: Size,
  taken: Array<PlacedRect>,
  clearance: number,
  from?: Position
): Position | null => {
  const wall = clearance / 2
  const inHall = taken.filter((r) => r.hall_id === hall.id)
  for (
    let y = from?.y ?? wall;
    y + size.height + wall <= hall.height;
    y += STEP
  ) {
    let blockedUntil = 0
    for (
      let x = y === from?.y ? from.x : wall;
      x + size.width + wall <= hall.width;
      x += STEP
    ) {
      if (x < blockedUntil) continue
      const rect = { hall_id: hall.id, x, y, ...size }
      const blocker = inHall.find((other) => tooClose(rect, other, clearance))
      if (blocker) {
        blockedUntil = blocker.x + blocker.width + clearance
        continue
      }
      if (
        hall.geometry &&
        !rectInsidePolygon(
          { x: x - wall, y: y - wall },
          { width: size.width + 2 * wall, height: size.height + 2 * wall },
          hall.geometry.vertices
        )
      ) {
        continue
      }
      return { x, y }
    }
  }
  return null
}

/**
 * A table or fixture whose hall is missing stands in the first one, because
 * that is where the app draws it (see isOrphan in loadWedding.ts).
 */
export const inKnownHall = <T extends PlacedRect>(
  rects: Array<T>,
  halls: Array<{ id: string }>
): Array<T> => {
  const known = new Set<string | null>(halls.map((h) => h.id))
  return rects.map((rect) =>
    known.has(rect.hall_id) ? rect : { ...rect, hall_id: halls[0]?.id ?? null }
  )
}

/**
 * Places every table, or none: a partly added set would leave the assistant
 * guessing which ones exist. `fitted` says how many found room before it gave
 * up, at the tightest spacing tried.
 */
export const placeTables = (
  requests: Array<TableRequest>,
  halls: Array<HallArea>,
  occupied: Array<PlacedRect>
): { tables: Array<PlacedTable> | null; fitted: number } => {
  const obstacles = inKnownHall(occupied, halls).map(footprint)
  let fitted = 0

  for (const clearance of CLEARANCES) {
    const placed: Array<PlacedTable> = []
    // Where each size last went, per hall. The floor only fills up, so the next
    // one can't go anywhere earlier, and a size that failed (null) fails again.
    const lastSpots = new Map<string, Position | null>()
    for (const { hall_id: hallId, ...request } of requests) {
      const size = sizeForCapacity(request.shape, request.capacity)
      const candidates = hallId ? halls.filter((h) => h.id === hallId) : halls
      for (const hall of candidates) {
        const key = `${hall.id} ${size.width}x${size.height}`
        const last = lastSpots.get(key)
        if (last === null) continue
        const taken = [...obstacles, ...placed]
        const spot = findSpot(hall, size, taken, clearance, last)
        lastSpots.set(key, spot)
        if (!spot) continue
        placed.push({
          ...request,
          ...size,
          x: round3(spot.x),
          y: round3(spot.y),
          hall_id: hall.id,
        })
        break
      }
    }
    if (placed.length === requests.length) return { tables: placed, fitted }
    fitted = placed.length
  }
  return { tables: null, fitted }
}
