import { beforeEach, describe, expect, it, vi } from "vitest"
import { loadWedding } from "./loadWedding"
import { getWriteActivity } from "./mutations/shared"
import { useAuthStore } from "@/stores/auth.store"
import { useGlobalStore } from "@/stores/global.store"
import { usePlannerStore } from "@/stores/planner.store"

type Write = { table: string; kind: string; payload: unknown }

const { rows, writes, gate } = vi.hoisted(
  (): {
    rows: Record<string, unknown>
    writes: Array<Write>
    gate: { hallInsert: Promise<void> }
  } => ({
    rows: {},
    writes: [],
    gate: { hallInsert: Promise.resolve() },
  })
)

vi.mock("@/lib/supabase", () => ({
  supabase: {
    from: (table: string) => {
      let write: { kind: string; payload: unknown } | null = null
      const query: Record<string, unknown> = {}
      for (const method of [
        "select",
        "eq",
        "is",
        "in",
        "order",
        "abortSignal",
        "single",
      ])
        query[method] = () => query
      for (const kind of ["insert", "update"])
        query[kind] = (payload: unknown) => {
          write = { kind, payload }
          return query
        }
      query.then = (resolve: (value: unknown) => unknown) => {
        if (write) writes.push({ table, ...write })
        const result = {
          data: write ? null : (rows[table] ?? []),
          error: null,
        }
        return (
          write && table === "halls" ? gate.hallInsert : Promise.resolve()
        )
          .then(() => result)
          .then(resolve)
      }
      return query
    },
  },
}))

const tableRow = (hallId: string | null) => ({
  id: "t1",
  hall_id: hallId,
  name: "1",
  shape: "round",
  capacity: 8,
  width: 1.5,
  height: 1.5,
  rotation: 0,
  pos_x: 2,
  pos_y: 3,
  geometry: null,
  seats: [],
})

const hallRow = {
  id: "h1",
  name: "Sala",
  floor: null,
  preset: "rectangle",
  width: 20,
  height: 12,
  pos_x: 0,
  pos_y: 0,
  geometry: null,
}

// The same rule useReloadOnReturn uses.
const reload = () => {
  const before = getWriteActivity()
  return loadWedding(
    "w1",
    new AbortController().signal,
    () => getWriteActivity().started === before.started
  )
}

describe("loadWedding as a background reload", () => {
  beforeEach(() => {
    writes.length = 0
    gate.hallInsert = Promise.resolve()
    Object.assign(rows, {
      weddings: { id: "w1", name: "Nowa nazwa", date: null },
      halls: [hallRow],
      tables: [tableRow("h1")],
      guests: [
        {
          id: "g1",
          name: "Ewa Nowak",
          dietary: [],
          age_group: null,
          note: null,
          table_id: "t1",
          seat_id: null,
        },
      ],
      wedding_members: [{ user_id: "u1", role: "owner" }],
    })
    useAuthStore.setState({ session: { user: { id: "u1" } } } as never)
    useGlobalStore.setState({
      weddingId: "w1",
      name: "Stara nazwa",
      role: "owner",
    })
    usePlannerStore.setState({
      tables: [],
      guests: [],
      halls: [],
      fixtures: [],
    })
  })

  it("keeps the fetched plan when a table has to be moved into a hall", async () => {
    rows.tables = [tableRow(null)]

    await reload()

    expect(usePlannerStore.getState().guests[0]?.tableId).toBe("t1")
    expect(usePlannerStore.getState().tables[0]?.hallId).toBe("h1")
    await vi.waitFor(() =>
      expect(writes).toEqual([
        expect.objectContaining({
          table: "tables",
          kind: "update",
          payload: expect.objectContaining({ hall_id: "h1" }),
        }),
      ])
    )
  })

  it("keeps the fetched plan when the hall itself has to be created", async () => {
    rows.halls = []

    await reload()

    const { halls, tables } = usePlannerStore.getState()
    expect(halls).toHaveLength(1)
    expect(tables[0]?.hallId).toBe(halls[0]?.id)
    // The hall has to exist before a table can point at it.
    await vi.waitFor(() =>
      expect(writes.map((w) => `${w.kind} ${w.table}`)).toEqual([
        "insert halls",
        "update tables",
      ])
    )
  })

  it("changes and repairs nothing when the result is dropped", async () => {
    rows.tables = [tableRow(null)]

    await loadWedding("w1", new AbortController().signal, () => false)

    expect(useGlobalStore.getState().name).toBe("Stara nazwa")
    expect(usePlannerStore.getState().tables).toEqual([])
    expect(writes).toEqual([])
  })

  it("holds back a new table until the created hall is saved", async () => {
    rows.halls = []
    let saveHall = () => {}
    gate.hallInsert = new Promise((resolve) => {
      saveHall = resolve
    })
    const sent = () => writes.map((w) => `${w.kind} ${w.table}`)

    const reloading = reload()
    await vi.waitFor(() => expect(sent()).toEqual(["insert halls"]))
    usePlannerStore.getState().addTable({
      name: "2",
      shape: "round",
      capacity: 8,
      size: { width: 1.5, height: 1.5 },
      rotation: 0,
      hallId: usePlannerStore.getState().halls[0].id,
    })
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(sent()).toEqual(["insert halls"])

    saveHall()
    await reloading
    await vi.waitFor(() => expect(sent()).toContain("insert tables"))
  })

  it("keeps member names it already knows", async () => {
    useGlobalStore.setState({
      members: [{ userId: "u1", role: "owner", displayName: "Ewa" }],
    })
    const seen: Array<string | null | undefined> = []
    const unsubscribe = useGlobalStore.subscribe((state) =>
      seen.push(state.members[0]?.displayName)
    )

    await reload()
    unsubscribe()

    expect(new Set(seen)).toEqual(new Set(["Ewa"]))
  })
})
