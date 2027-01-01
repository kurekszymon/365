import { describe, expect, it } from "vitest"
import { placeTables, sizeForCapacity } from "./layout"
import type { PlacedRect, TableRequest } from "./layout"
import { TABLE_PRESETS } from "@/components/planner/EntityForms/addPresets"
import { rectInsidePolygon, verticesForHallPreset } from "@/lib/geometry"

const HALL = { id: "hall", width: 20, height: 12 }

const rounds = (count: number): Array<TableRequest> =>
  Array.from({ length: count }, (_, i) => ({
    name: `Table ${i + 1}`,
    shape: "round",
    capacity: 8,
  }))

const overlaps = (a: PlacedRect, b: PlacedRect) =>
  a.x < b.x + b.width &&
  b.x < a.x + a.width &&
  a.y < b.y + b.height &&
  b.y < a.y + a.height

describe("sizeForCapacity", () => {
  it("matches the sizes the add picker uses", () => {
    for (const preset of TABLE_PRESETS) {
      expect(
        sizeForCapacity(
          preset.shape as "round" | "rectangular",
          preset.capacity
        )
      ).toEqual(preset.size)
    }
  })

  it("grows with the number of seats", () => {
    expect(sizeForCapacity("round", 12).width).toBeGreaterThan(
      sizeForCapacity("round", 8).width
    )
    expect(sizeForCapacity("rectangular", 20)).toEqual({
      width: 5.4,
      height: 1,
    })
  })
})

describe("placeTables", () => {
  it("keeps tables apart from each other and from fixtures", () => {
    const stage = { hall_id: "hall", x: 0, y: 0, width: 6, height: 3 }
    const { tables } = placeTables(rounds(12), [HALL], [stage])
    expect(tables).toHaveLength(12)
    const all = [stage, ...(tables ?? [])]
    for (const [i, a] of all.entries()) {
      for (const b of all.slice(i + 1)) expect(overlaps(a, b)).toBe(false)
    }
  })

  it("reads a rotated obstacle with its sides swapped", () => {
    const bar = {
      hall_id: "hall",
      x: 0,
      y: 0,
      width: 12,
      height: 1,
      rotation: 90,
    }
    const { tables } = placeTables(rounds(1), [HALL], [bar])
    // Un-rotated it would block the top edge; rotated it blocks the left one.
    expect(tables?.[0].x).toBeGreaterThan(1)
    expect(tables?.[0].y).toBeLessThan(1)
  })

  it("adds nothing when the tables do not all fit", () => {
    const result = placeTables(rounds(100), [HALL], [])
    expect(result.tables).toBeNull()
    expect(result.fitted).toBeGreaterThan(0)
    expect(result.fitted).toBeLessThan(100)
  })

  it("moves on to the next hall when the first is full", () => {
    const small = { id: "small", width: 4, height: 4 }
    const { tables } = placeTables(rounds(3), [small, HALL], [])
    expect(tables?.map((t) => t.hall_id)).toEqual(["small", "hall", "hall"])
  })

  it("stays inside an L-shaped hall", () => {
    const vertices = verticesForHallPreset("l-shape", HALL) ?? []
    const hall = { ...HALL, geometry: { vertices, closed: true } }
    const { tables } = placeTables(rounds(8), [hall], [])
    expect(tables).toHaveLength(8)
    for (const t of tables ?? []) {
      expect(rectInsidePolygon(t, t, vertices)).toBe(true)
    }
  })
})
