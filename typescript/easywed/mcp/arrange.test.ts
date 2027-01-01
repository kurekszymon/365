import { describe, expect, it } from "vitest"
import { arrange, centerOf, gapBetween } from "./arrange"
import type {
  Layout,
  LayoutFixture,
  LayoutHall,
  LayoutRequest,
  LayoutTable,
} from "./arrange"
import { verticesForHallPreset } from "@/lib/geometry"

const table = (
  id: string,
  x: number,
  y: number,
  more: Partial<LayoutTable> = {}
): LayoutTable => ({
  id,
  name: `Table ${id}`,
  shape: "round",
  capacity: 8,
  width: 1.5,
  height: 1.5,
  rotation: 0,
  hall_id: "hall",
  x,
  y,
  ...more,
})

const floor: LayoutFixture = {
  id: "floor",
  name: "Dance floor",
  shape: "rectangle",
  width: 3,
  height: 3,
  rotation: 0,
  hall_id: "hall",
  x: 10,
  y: 5,
}

const HALL: LayoutHall = {
  id: "hall",
  name: "",
  preset: "rectangle",
  width: 20,
  height: 12,
  geometry: null,
  x: 0,
  y: 0,
}

const plan = (more: Partial<Layout> = {}): Layout => ({
  halls: [HALL],
  tables: [table("a", 1, 1), table("b", 5, 1)],
  fixtures: [],
  ...more,
})

const ask = (request: Partial<LayoutRequest>): LayoutRequest => ({
  halls: [],
  tables: [],
  fixtures: [],
  ...request,
})

const codes = (notes: Array<{ code: string }>) => notes.map((n) => n.code)

describe("arrange", () => {
  it("turns a centre into a corner, and sends only what changed", () => {
    const { changes, problems } = arrange(
      plan(),
      ask({ tables: [{ id: "a", center_x: 10, center_y: 6 }] })
    )
    expect(problems).toEqual([])
    expect(changes).toEqual([
      { kind: "table", id: "a", fields: { pos_x: 9.25, pos_y: 5.25 } },
    ])
  })

  it("keeps a table's centre when only its size changes", () => {
    const { changes } = arrange(
      plan(),
      ask({ tables: [{ id: "a", width: 1.8 }] })
    )
    expect(changes[0].fields).toEqual({
      width: 1.8,
      height: 1.8,
      pos_x: 0.85,
      pos_y: 0.85,
    })
  })

  it("lists every problem at once", () => {
    const { problems } = arrange(
      plan({ tables: [table("a", 1, 1), table("b", 5, 1), table("c", 9, 1)] }),
      ask({
        tables: [
          { id: "a", center_x: 19.9, center_y: 6 },
          { id: "b", center_x: 10, center_y: 2 },
          { id: "nobody" },
        ],
      })
    )
    expect(codes(problems).sort()).toEqual([
      "outside_hall",
      "tables_overlap",
      "unknown_table",
    ])
  })

  it("checks tables that stay put when the hall shrinks around them", () => {
    const shrunk = ask({ halls: [{ id: "hall", width: 6 }] })
    expect(codes(arrange(plan(), shrunk).problems)).toEqual(["outside_hall"])

    const moved = { ...shrunk, tables: [{ id: "b", center_x: 4.5 }] }
    expect(arrange(plan(), moved).problems).toEqual([])
  })

  it("doesn't blame a change for something already outside", () => {
    const { problems } = arrange(
      plan({ tables: [table("a", 1, 1), table("b", 30, 1)] }),
      ask({ tables: [{ id: "a", center_x: 5 }] })
    )
    expect(problems).toEqual([])
  })

  it.each([
    ["no hall", null],
    ["a hall that is gone", "deleted"],
  ])("treats a table with %s as standing in the first one", (_, hall_id) => {
    const stray = plan({
      tables: [table("a", 1, 1), table("b", 5, 1, { hall_id })],
    })

    const onto = ask({ tables: [{ id: "a", center_x: 5.75, center_y: 1.75 }] })
    expect(codes(arrange(stray, onto).problems)).toEqual(["tables_overlap"])

    const shrink = ask({ halls: [{ id: "hall", width: 4 }] })
    expect(codes(arrange(stray, shrink).problems)).toEqual(["outside_hall"])
  })

  it("saves the hall of a stray it changes, and leaves the others be", () => {
    const { changes, problems } = arrange(
      plan({
        tables: [
          table("a", 1, 1, { hall_id: null }),
          table("b", 5, 1, { hall_id: null }),
        ],
        fixtures: [{ ...floor, hall_id: null }],
      }),
      ask({
        tables: [{ id: "a", center_x: 1.75, center_y: 6 }],
        fixtures: [{ id: "floor", center_x: 12 }],
      })
    )
    expect(problems).toEqual([])
    expect(changes).toEqual([
      { kind: "table", id: "a", fields: { hall_id: "hall", pos_y: 5.25 } },
      {
        kind: "fixture",
        id: "floor",
        fields: { hall_id: "hall", pos_x: 10.5 },
      },
    ])
  })

  it("lets tables touch, and warns when nobody could get between them", () => {
    const at = (center_x: number) =>
      arrange(plan(), ask({ tables: [{ id: "a", center_x }] }))
    // b spans 5 to 6.5
    expect(at(4.25)).toMatchObject({ problems: [], warnings: [] })
    expect(codes(at(3.75).warnings)).toEqual(["tight_gap"])
    expect(codes(at(4.5).problems)).toEqual(["tables_overlap"])
  })

  it("measures round tables as circles, not as the squares around them", () => {
    const a = { ...table("a", 0, 0), width: 2, height: 2 }
    const diagonal = { ...table("b", 1.6, 1.6), width: 2, height: 2 }
    expect(gapBetween(a, diagonal)).toBeCloseTo(0.263, 2)
  })

  it("turns a rectangular table around its centre", () => {
    const long = table("a", 2, 4, {
      shape: "rectangular",
      width: 4,
      height: 1,
    })
    const { changes } = arrange(
      plan({ tables: [long] }),
      ask({ tables: [{ id: "a", rotation: 90 }] })
    )
    expect(changes[0].fields).toEqual({ rotation: 90, pos_x: 3.5, pos_y: 2.5 })
    expect(centerOf({ ...long, rotation: 90, x: 3.5, y: 2.5 })).toEqual(
      centerOf(long)
    )
  })

  it("respects the cut-out of an L-shaped hall, and rescales it", () => {
    const size = { width: 20, height: 12 }
    const geometry = {
      vertices: verticesForHallPreset("l-shape", size)!,
      closed: true,
    }
    const corner = plan({
      halls: [{ ...HALL, preset: "l-shape", geometry }],
    })
    // The top-right quarter isn't part of the room.
    const { problems } = arrange(
      corner,
      ask({ tables: [{ id: "a", center_x: 15, center_y: 3 }] })
    )
    expect(codes(problems)).toEqual(["outside_hall"])

    const { changes } = arrange(
      corner,
      ask({ halls: [{ id: "hall", width: 40 }] })
    )
    expect(changes[0].fields).toMatchObject({
      width: 40,
      geometry: { vertices: expect.arrayContaining([{ x: 20, y: 6 }]) },
    })
  })

  it("won't leave fewer seats than guests", () => {
    const { problems } = arrange(
      plan(),
      ask({ tables: [{ id: "a", capacity: 4 }] }),
      new Map([["a", 6]])
    )
    expect(codes(problems)).toEqual(["more_guests_than_seats"])
  })

  it("adds a dance floor, and only warns about a table standing on it", () => {
    const added = arrange(
      plan(),
      ask({
        fixtures: [
          { name: "Parkiet", width: 4, height: 4, center_x: 12, center_y: 6 },
        ],
      })
    )
    expect(added.problems).toEqual([])
    expect(added.changes).toEqual([
      {
        kind: "fixture",
        id: undefined,
        fields: {
          name: "Parkiet",
          shape: "rectangle",
          width: 4,
          height: 4,
          rotation: 0,
          hall_id: "hall",
          pos_x: 10,
          pos_y: 4,
        },
      },
    ])

    const onTop = arrange(
      plan({ fixtures: [floor] }),
      ask({ tables: [{ id: "a", center_x: 11, center_y: 6 }] })
    )
    expect(onTop.problems).toEqual([])
    expect(codes(onTop.warnings)).toEqual(["table_on_fixture"])
  })

  it("won't add something without a size and a place", () => {
    const { problems } = arrange(plan(), ask({ fixtures: [{ name: "Bar" }] }))
    expect(codes(problems)).toEqual(["new_fixture_needs_name_size_and_center"])
  })

  const L_SHAPE = [
    { x: 0, y: 0 },
    { x: 10, y: 0 },
    { x: 10, y: 6 },
    { x: 20, y: 6 },
    { x: 20, y: 14 },
    { x: 0, y: 14 },
  ]

  it("adds a hall beside the first and moves a table into it, in one go", () => {
    const { changes, problems } = arrange(
      plan(),
      ask({
        halls: [{ ref: "garden", name: "Ogród", width: 10, height: 8 }],
        tables: [{ id: "a", hall_id: "garden", center_x: 5, center_y: 4 }],
      })
    )
    expect(problems).toEqual([])
    const [hall, moved] = changes
    expect(hall).toMatchObject({
      kind: "hall",
      add: true,
      fields: { name: "Ogród", width: 10, height: 8, pos_x: 23, pos_y: 0 },
    })
    expect(moved.fields).toMatchObject({ hall_id: hall.id, pos_x: 4.25 })
  })

  it("checks tables against the new hall, not the old one", () => {
    const { problems } = arrange(
      plan(),
      ask({
        halls: [{ ref: "garden", width: 10, height: 8 }],
        tables: [{ id: "a", hall_id: "garden", center_x: 15, center_y: 4 }],
      })
    )
    expect(codes(problems)).toEqual(["outside_hall"])
  })

  it("draws an outline, takes the size from it, and checks tables against it", () => {
    const drawn = arrange(
      plan(),
      ask({ halls: [{ id: "hall", outline: L_SHAPE }] })
    )
    expect(drawn.problems).toEqual([])
    expect(drawn.changes[0].fields).toEqual({
      height: 14,
      preset: "custom",
      geometry: { vertices: L_SHAPE, closed: true },
    })

    const inTheGap = arrange(
      plan({ tables: [table("a", 15, 1)] }),
      ask({ halls: [{ id: "hall", outline: L_SHAPE }] })
    )
    expect(codes(inTheGap.problems)).toEqual(["outside_hall"])
  })

  it("makes a hall a rectangle again from four corners", () => {
    const { changes } = arrange(
      plan({
        halls: [
          {
            ...HALL,
            height: 14,
            preset: "custom",
            geometry: { vertices: L_SHAPE, closed: true },
          },
        ],
      }),
      ask({
        halls: [
          {
            id: "hall",
            outline: [
              { x: 0, y: 0 },
              { x: 20, y: 0 },
              { x: 20, y: 14 },
              { x: 0, y: 14 },
            ],
          },
        ],
      })
    )
    expect(changes[0].fields).toEqual({ preset: "rectangle", geometry: null })
  })

  it.each([
    [
      "outline_crosses_itself",
      [
        { x: 0, y: 0 },
        { x: 10, y: 10 },
        { x: 10, y: 0 },
        { x: 0, y: 10 },
      ],
    ],
    [
      "outline_crosses_itself",
      [
        { x: 0, y: 0 },
        { x: 5, y: 0 },
        { x: 10, y: 0 },
      ],
    ],
    [
      "outline_must_start_at_zero",
      [
        { x: 2, y: 0 },
        { x: 10, y: 0 },
        { x: 10, y: 8 },
      ],
    ],
  ])("refuses an outline: %s", (code, outline) => {
    const { problems } = arrange(
      plan({ tables: [] }),
      ask({ halls: [{ id: "hall", outline }] })
    )
    expect(codes(problems)).toEqual([code])
  })

  it("moves the neighbouring hall on the canvas when one grows into it", () => {
    const { changes } = arrange(
      plan({ halls: [HALL, { ...HALL, id: "second", x: 23 }] }),
      ask({ halls: [{ id: "hall", width: 30 }] })
    )
    expect(changes).toEqual([
      { kind: "hall", id: "hall", fields: { width: 30 } },
      { kind: "hall", id: "second", fields: { pos_x: 33 } },
    ])
  })

  it("won't add a hall without a size", () => {
    const { problems } = arrange(plan(), ask({ halls: [{ name: "Ogród" }] }))
    expect(codes(problems)).toEqual(["new_hall_needs_size_or_outline"])
  })
})
