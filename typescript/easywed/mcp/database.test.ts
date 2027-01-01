import { createHmac } from "node:crypto"
import { createClient } from "@supabase/supabase-js"
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest"
import type { SupabaseClient } from "@supabase/supabase-js"

/**
 * The connector's half in the database, asserted against a real PostgreSQL:
 * what a connected assistant can reach, and what the agent_* functions accept.
 *
 * Skipped, not failed, when the local stack is down. The accounts come from
 * supabase/seed.sql; the wedding is made and deleted here, because this
 * database is shared with other suites running concurrently.
 */

const SUPABASE_URL =
  process.env.VITE_SUPABASE_URL ?? import.meta.env.VITE_SUPABASE_URL
const SUPABASE_KEY =
  process.env.VITE_SUPABASE_KEY ?? import.meta.env.VITE_SUPABASE_KEY

// What every local Supabase stack signs with. It is in their public docs and
// opens nothing else. Signing the token here means the OAuth server, which is
// off in config.toml, doesn't have to run: the gate only looks at the claim.
const LOCAL_JWT_SECRET =
  "super-secret-jwt-token-with-at-least-32-characters-long"

const SHARED_WEDDING = "20000000-0000-4000-8000-000000000001"
const PASSWORD = "password123"

const reachable = await probeLocalStack()

const client = (token?: string) =>
  createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
    ...(token ? { accessToken: () => Promise.resolve(token) } : {}),
  })

const signIn = async (email: string) => {
  const supabase = client()
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password: PASSWORD,
  })
  if (error) throw error
  return { supabase, userId: data.user.id }
}

/** The same person's token, the way the OAuth server issues it to an app. */
const appToken = (userId: string, claims: Record<string, unknown> = {}) => {
  const encode = (value: unknown) =>
    Buffer.from(JSON.stringify(value)).toString("base64url")
  const now = Math.floor(Date.now() / 1000)
  const body = `${encode({ alg: "HS256", typ: "JWT" })}.${encode({
    sub: userId,
    role: "authenticated",
    aud: "authenticated",
    iat: now,
    exp: now + 600,
    client_id: "00000000-0000-4000-8000-00000000c1a0",
    ...claims,
  })}`
  const signature = createHmac("sha256", LOCAL_JWT_SECRET)
    .update(body)
    .digest("base64url")
  return `${body}.${signature}`
}

describe.skipIf(!reachable)("the connector's database functions", () => {
  // solo@easywed.test at the keyboard, and an assistant they connected.
  let person: SupabaseClient
  let assistant: SupabaseClient
  let userId: string

  let wedding: string
  let guests: Record<"ewa" | "marek" | "jan" | "ola", string>
  let tables: [string, string]

  const call = async (fn: string, args: Record<string, unknown> = {}) => {
    const { data, error } = await assistant.rpc(fn, args)
    if (error) throw error
    return data
  }
  const errorOf = async (fn: string, args: Record<string, unknown>) =>
    (await assistant.rpc(fn, args)).error?.code

  const version = async (): Promise<string> =>
    (await call("agent_get_plan", { p_wedding_id: wedding })).version

  const seat = async (
    assignments: Array<[guest: string, table: string | null]>,
    options: { version?: string; dryRun?: boolean } = {}
  ) =>
    call("agent_apply_seating", {
      p_wedding_id: wedding,
      p_assignments: assignments.map(([guest_id, table_id]) => ({
        guest_id,
        table_id,
      })),
      p_version: options.version ?? (await version()),
      p_dry_run: options.dryRun ?? false,
    })

  const rule = (
    guest_a: string,
    guest_b: string,
    kind: string,
    strength?: string
  ) =>
    call("agent_set_rules", {
      p_wedding_id: wedding,
      p_set: [{ guest_a, guest_b, kind, ...(strength ? { strength } : {}) }],
      p_remove: [],
    })

  const guest = async (id: string) => {
    const { data, error } = await person
      .from("guests")
      .select("name, table_id, seat_id, dietary, note, age_group")
      .eq("id", id)
      .single()
    if (error) throw error
    return data
  }

  const codes = (list: Array<{ code: string }>) => list.map((p) => p.code)

  const makeWedding = async () => {
    const id = crypto.randomUUID()
    const { error } = await person
      .from("weddings")
      .insert({ id, owner_id: userId, name: "Connector probe" })
    if (error) throw error
    return id
  }

  beforeAll(async () => {
    ;({ supabase: person, userId } = await signIn("solo@easywed.test"))
    assistant = client(appToken(userId))

    const { error } = await assistant.rpc("agent_list_weddings")
    if (error) {
      throw new Error(
        `agent_list_weddings failed (${error.code}). Run \`supabase migration up\`.`
      )
    }
  })

  beforeEach(async () => {
    wedding = await makeWedding()

    const { added } = await call("agent_upsert_guests", {
      p_wedding_id: wedding,
      p_guests: ["Ewa", "Marek", "Jan", "Ola"].map((name) => ({ name })),
    })
    const [ewa, marek, jan, ola] = added.map((g: { id: string }) => g.id)
    guests = { ewa, marek, jan, ola }

    const made = await call("agent_add_tables", {
      p_wedding_id: wedding,
      p_tables: [2, 6].map((x) => ({
        name: `Table ${x}`,
        shape: "round",
        capacity: 2,
        width: 1.5,
        height: 1.5,
        x,
        y: 2,
      })),
    })
    tables = made.added.map((t: { id: string }) => t.id)

    return async () => {
      await person.from("weddings").delete().eq("id", wedding)
    }
  })

  afterAll(async () => {
    await person.from("weddings").delete().eq("name", "Connector probe")
  })

  /**
   * The assistant holds a token that is the person's own in every respect but
   * one claim, so anything missing here is the whole account.
   */
  describe("the gate", () => {
    it.each([
      "weddings",
      "guests",
      "profiles",
      "seating_rules",
      "agent_seating_changes",
      "agent_layout_changes",
      "wedding_members",
      "wedding_invitations",
    ])("refuses to read %s", async (table) => {
      const { data, error } = await assistant.from(table).select("*")
      expect(error?.code).toBe("42501")
      expect(data).toBeNull()
    })

    it("refuses to write a table", async () => {
      const { error } = await assistant
        .from("weddings")
        .delete()
        .eq("id", wedding)
      expect(error?.code).toBe("42501")

      const { data } = await person.from("weddings").select("id")
      expect(data).toContainEqual({ id: wedding })
    })

    it.each([
      ["delete_own_account", {}],
      [
        "replace_planner_layout",
        {
          p_wedding_id: SHARED_WEDDING,
          p_halls: [],
          p_tables: [],
          p_fixtures: [],
        },
      ],
      ["require_wedding_editor", { p_wedding_id: SHARED_WEDDING }],
      ["seating_version", { p_wedding_id: SHARED_WEDDING }],
      ["move_guests", { p_wedding_id: SHARED_WEDDING, p_moves: [] }],
      [
        "write_layout_state",
        {
          p_wedding_id: SHARED_WEDDING,
          p_kind: "hall",
          p_id: SHARED_WEDDING,
          p_fields: {},
        },
      ],
    ])("refuses to call %s", async (fn, args) => {
      const { error } = await assistant.rpc(fn, args)
      expect(error?.code).toBe("42501")
      expect(error?.message).toBe("not available to connected apps")
    })

    it("leaves people signed in to the app alone", async () => {
      const { error } = await person.from("guests").select("id").limit(1)
      expect(error).toBeNull()
    })

    it("leaves signed-out visitors alone", async () => {
      const { error } = await client().from("guests").select("id").limit(1)
      expect(error).toBeNull()
    })
  })

  describe("who may do what", () => {
    it("keeps signed-out visitors out", async () => {
      const { error } = await client().rpc("agent_list_weddings")
      expect(error?.code).toBe("42501")
    })

    it("hides a wedding the person isn't part of", async () => {
      const listed = await call("agent_list_weddings")
      expect(listed.map((w: { id: string }) => w.id)).not.toContain(
        SHARED_WEDDING
      )

      const args = { p_wedding_id: SHARED_WEDDING }
      expect(await errorOf("agent_get_plan", args)).toBe("42501")
      expect(
        await errorOf("agent_upsert_guests", {
          ...args,
          p_guests: [{ name: "X" }],
        })
      ).toBe("42501")
      expect(await errorOf("agent_undo_seating", args)).toBe("42501")
      expect(await errorOf("agent_undo_layout", args)).toBe("42501")
      expect(
        await errorOf("agent_change_layout", {
          ...args,
          p_changes: [{ kind: "hall", id: args.p_wedding_id, fields: {} }],
        })
      ).toBe("42501")
    })

    it("lets a viewer read, but not write or see rules", async () => {
      const viewer = await signIn("viewer@easywed.test")
      const theirs = client(appToken(viewer.userId))
      const args = { p_wedding_id: SHARED_WEDDING }

      const plan = await theirs.rpc("agent_get_plan", args)
      expect(plan.error).toBeNull()
      expect(plan.data.can_edit).toBe(false)
      expect(plan.data.rules).toEqual([])

      const write = await theirs.rpc("agent_upsert_guests", {
        ...args,
        p_guests: [{ name: "X" }],
      })
      expect(write.error?.code).toBe("42501")
    })

    it("refuses a table in somebody else's hall", async () => {
      const owner = await signIn("owner@easywed.test")
      const { data } = await owner.supabase
        .from("halls")
        .select("id")
        .eq("wedding_id", SHARED_WEDDING)
        .limit(1)
        .single()

      const { error } = await assistant.rpc("agent_add_tables", {
        p_wedding_id: wedding,
        p_tables: [
          {
            name: "T",
            shape: "round",
            capacity: 2,
            width: 1.5,
            height: 1.5,
            x: 2,
            y: 2,
            hall_id: data!.id,
          },
        ],
      })
      expect(error).not.toBeNull()
    })
  })

  describe("guests", () => {
    it("never returns meals, tags or notes", async () => {
      await person
        .from("guests")
        .update({ dietary: ["gluten-free"], note: "private note" })
        .eq("id", guests.ewa)

      const plan = JSON.stringify(
        await call("agent_get_plan", { p_wedding_id: wedding })
      )
      expect(plan).toContain("Ewa")
      expect(plan).not.toMatch(/gluten|private|dietary|note/)
    })

    it("accepts only the three meals", async () => {
      const save = (meal: string) =>
        errorOf("agent_upsert_guests", {
          p_wedding_id: wedding,
          p_guests: [{ id: guests.ewa, meal }],
        })

      expect(await save("nut allergy")).toBe("22023")
      expect(await save("vegan")).toBeUndefined()
      expect((await guest(guests.ewa)).dietary).toEqual(["vegan"])
    })

    it("stores an age range the way the app does", async () => {
      for (const [sent, stored] of [
        ["03-06", "3-6"],
        ["0 - 3", "0-3"],
        ["Adult", null],
      ]) {
        await call("agent_upsert_guests", {
          p_wedding_id: wedding,
          p_guests: [{ id: guests.ewa, age_group: sent }],
        })
        expect((await guest(guests.ewa)).age_group).toBe(stored)
      }
    })

    it("accepts an age label only if a person already used it here", async () => {
      const save = (age_group: string) =>
        errorOf("agent_upsert_guests", {
          p_wedding_id: wedding,
          p_guests: [{ id: guests.jan, age_group }],
        })

      expect(await save("teen")).toBe("22023")
      await person
        .from("guests")
        .update({ age_group: "teen" })
        .eq("id", guests.ewa)
      expect(await save("Teen")).toBeUndefined()
      expect((await guest(guests.jan)).age_group).toBe("teen")
      expect(await save("wheelchair")).toBe("22023")
    })

    it("keeps the tags and note a person added when it changes a meal", async () => {
      await person
        .from("guests")
        .update({ dietary: ["vegan", "gluten-free"], note: "by the door" })
        .eq("id", guests.ewa)

      await call("agent_upsert_guests", {
        p_wedding_id: wedding,
        p_guests: [{ id: guests.ewa, meal: "vegetarian" }],
      })

      expect(await guest(guests.ewa)).toMatchObject({
        name: "Ewa",
        dietary: ["gluten-free", "vegetarian"],
        note: "by the door",
      })
    })

    it("adds people who share a name, and reports them", async () => {
      const again = await call("agent_upsert_guests", {
        p_wedding_id: wedding,
        p_guests: [{ name: "  ewa " }, { name: "Zosia" }, { name: "Zosia" }],
      })
      const [ewa, zosia, otherZosia] = again.added.map(
        (g: { id: string }) => g.id
      )
      expect(again.added).toHaveLength(3)
      expect(again.same_name).toEqual([
        { id: ewa, name: "ewa", existing_id: guests.ewa },
        { id: otherZosia, name: "Zosia", existing_id: zosia },
      ])
    })

    it("recognises a shared name the app stored with extra spaces", async () => {
      await person
        .from("guests")
        .update({ name: "Anna  Kowalska" })
        .eq("id", guests.ewa)

      const again = await call("agent_upsert_guests", {
        p_wedding_id: wedding,
        p_guests: [{ name: "anna kowalska" }],
      })
      expect(again.added).toHaveLength(1)
      expect(again.same_name).toMatchObject([{ existing_id: guests.ewa }])
    })

    it("returns the version to seat the new guests with", async () => {
      const saved = await call("agent_upsert_guests", {
        p_wedding_id: wedding,
        p_guests: [{ name: "Zosia" }],
      })
      expect(saved.version).toBe(await version())

      const seated = await seat([[saved.added[0].id, tables[0]]], {
        version: saved.version,
      })
      expect(seated.applied).toBe(true)
    })

    it("adds nobody when one row is wrong", async () => {
      const args = {
        p_wedding_id: wedding,
        p_guests: [{ name: "Zosia" }, { name: "" }],
      }
      expect(await errorOf("agent_upsert_guests", args)).toBe("22023")

      const [listed] = (await call("agent_list_weddings")).filter(
        (w: { id: string }) => w.id === wedding
      )
      expect(listed.guests).toBe(4)
    })
  })

  describe("seating", () => {
    it("names every problem at once and saves nothing", async () => {
      const [first, second] = tables
      await rule(guests.ewa, guests.marek, "apart")
      await rule(guests.jan, guests.ola, "together")

      const result = await seat([
        [guests.ewa, first],
        [guests.marek, first],
        [guests.jan, first],
        [guests.ola, second],
      ])

      expect(result.applied).toBe(false)
      expect(codes(result.problems).sort()).toEqual([
        "must_sit_apart",
        "must_sit_together",
        "table_over_capacity",
      ])
      expect((await guest(guests.ewa)).table_id).toBeNull()
    })

    it("only warns about a preference", async () => {
      await rule(guests.ewa, guests.marek, "apart", "prefer")
      const result = await seat([
        [guests.ewa, tables[0]],
        [guests.marek, tables[0]],
      ])
      expect(result.applied).toBe(true)
      expect(codes(result.warnings)).toEqual(["must_sit_apart"])
    })

    it("keeps one rule per pair, whichever way round it is given", async () => {
      await rule(guests.ewa, guests.marek, "apart")
      await rule(guests.marek, guests.ewa, "together")

      const { rules } = await call("agent_get_plan", { p_wedding_id: wedding })
      expect(rules).toHaveLength(1)
      expect(rules[0].kind).toBe("together")
    })

    it("saves nothing on a dry run", async () => {
      const result = await seat([[guests.ewa, tables[0]]], { dryRun: true })
      expect(result).toMatchObject({ applied: false, problems: [], moved: 1 })
      expect((await guest(guests.ewa)).table_id).toBeNull()
    })

    it("refuses a plan made before someone changed the seating", async () => {
      const old = await version()
      await person
        .from("guests")
        .update({ table_id: tables[0] })
        .eq("id", guests.jan)

      const result = await seat([[guests.ewa, tables[1]]], { version: old })
      expect(result).toMatchObject({ applied: false, stale: true })
      expect((await guest(guests.ewa)).table_id).toBeNull()
    })

    it("refuses guests and tables from nowhere", async () => {
      const result = await seat([
        [crypto.randomUUID(), tables[0]],
        [guests.ewa, crypto.randomUUID()],
      ])
      expect(codes(result.problems).sort()).toEqual([
        "unknown_guest",
        "unknown_table",
      ])
    })

    it("swaps two guests between full tables", async () => {
      const [first, second] = tables
      await seat([
        [guests.ewa, first],
        [guests.marek, first],
        [guests.jan, second],
        [guests.ola, second],
      ])

      const result = await seat([
        [guests.ewa, second],
        [guests.jan, first],
      ])
      expect(result).toMatchObject({ applied: true, moved: 2 })
      expect((await guest(guests.ewa)).table_id).toBe(second)
      expect((await guest(guests.jan)).table_id).toBe(first)
    })
  })

  describe("undo", () => {
    const undo = () => call("agent_undo_seating", { p_wedding_id: wedding })

    it("puts people back, chair included", async () => {
      await person
        .from("guests")
        .update({ table_id: tables[0], seat_id: "seat-1" })
        .eq("id", guests.ewa)
      await seat([[guests.ewa, tables[1]]])

      expect(await undo()).toMatchObject({ undone: true, restored: 1 })
      expect(await guest(guests.ewa)).toMatchObject({
        table_id: tables[0],
        seat_id: "seat-1",
      })
      expect((await undo()).undone).toBe(false)
    })

    it("leaves alone anyone moved by hand since", async () => {
      await seat([
        [guests.ewa, tables[0]],
        [guests.marek, tables[0]],
      ])
      await person
        .from("guests")
        .update({ table_id: tables[1] })
        .eq("id", guests.ewa)

      expect(await undo()).toMatchObject({
        restored: 1,
        moved_since_by_hand: 1,
      })
      expect((await guest(guests.ewa)).table_id).toBe(tables[1])
      expect((await guest(guests.marek)).table_id).toBeNull()
    })
  })

  describe("layout", () => {
    const change = (p_changes: Array<Record<string, unknown>>) =>
      call("agent_change_layout", { p_wedding_id: wedding, p_changes })
    const undo = () => call("agent_undo_layout", { p_wedding_id: wedding })

    const plan = () => call("agent_get_plan", { p_wedding_id: wedding })
    const table = async (id: string) => {
      const { data, error } = await person
        .from("tables")
        .select("name, capacity, width, pos_x, pos_y, seats")
        .eq("id", id)
        .single()
      if (error) throw error
      return data
    }

    it("changes the hall and the tables together, and only what it was given", async () => {
      const [hall] = (await plan()).halls
      const result = await change([
        { kind: "hall", id: hall.id, fields: { width: 30 } },
        { kind: "table", id: tables[0], fields: { pos_x: 25, pos_y: 4 } },
      ])
      expect(result).toMatchObject({ changed: 2, added: [] })

      expect((await plan()).halls[0]).toMatchObject({ width: 30, height: 12 })
      expect(await table(tables[0])).toMatchObject({
        name: "Table 2",
        capacity: 2,
        pos_x: 25,
        pos_y: 4,
      })
    })

    it("leaves everyone at their table", async () => {
      await seat([[guests.ewa, tables[0]]])
      await change([{ kind: "table", id: tables[0], fields: { pos_x: 9 } }])
      expect((await guest(guests.ewa)).table_id).toBe(tables[0])
    })

    it("saves nothing when one change is wrong", async () => {
      const wrong = [
        [{ kind: "table", id: crypto.randomUUID(), fields: {} }, "P0002"],
        [{ kind: "table", id: tables[1], fields: { width: 0 } }, "22023"],
        [{ kind: "table", id: tables[1], fields: { shape: "star" } }, "22023"],
        [{ kind: "guest", id: guests.ewa, fields: { name: "X" } }, "22023"],
        [{ kind: "table", fields: { name: "X" } }, "22023"],
      ] as const
      for (const [item, code] of wrong) {
        expect(
          await errorOf("agent_change_layout", {
            p_wedding_id: wedding,
            p_changes: [
              { kind: "table", id: tables[0], fields: { pos_x: 9 } },
              item,
            ],
          })
        ).toBe(code)
      }
      expect((await table(tables[0])).pos_x).toBe(2)
    })

    it("can't reach another wedding's hall or tables", async () => {
      const owner = await signIn("owner@easywed.test")
      const { data } = await owner.supabase
        .from("halls")
        .select("id, width")
        .eq("wedding_id", SHARED_WEDDING)
        .limit(1)
        .single()

      expect(
        await errorOf("agent_change_layout", {
          p_wedding_id: wedding,
          p_changes: [{ kind: "hall", id: data!.id, fields: { width: 99 } }],
        })
      ).toBe("P0002")
      const moved = await assistant.rpc("agent_change_layout", {
        p_wedding_id: wedding,
        p_changes: [
          { kind: "table", id: tables[0], fields: { hall_id: data!.id } },
        ],
      })
      expect(moved.error).not.toBeNull()
    })

    it("won't drop seats people are sitting in", async () => {
      await seat([
        [guests.ewa, tables[0]],
        [guests.marek, tables[0]],
      ])
      expect(
        await errorOf("agent_change_layout", {
          p_wedding_id: wedding,
          p_changes: [
            { kind: "table", id: tables[0], fields: { capacity: 1 } },
          ],
        })
      ).toBe("23514")
    })

    it("unpins a guest whose chair is gone, but keeps them at the table", async () => {
      await person
        .from("guests")
        .update({ table_id: tables[0], seat_id: "seat-1" })
        .eq("id", guests.ewa)
      await change([{ kind: "table", id: tables[0], fields: { capacity: 1 } }])
      expect(await guest(guests.ewa)).toMatchObject({
        table_id: tables[0],
        seat_id: null,
      })
    })

    it("puts everything back, hand-placed chairs and added things included", async () => {
      const seats = [{ id: "seat-0", x: 0.2, y: -0.3 }]
      await person.from("tables").update({ seats }).eq("id", tables[0])
      const [hall] = (await plan()).halls
      const before = await table(tables[0])

      const { added } = await change([
        { kind: "hall", id: hall.id, fields: { width: 30 } },
        { kind: "table", id: tables[0], fields: { width: 3, height: 3 } },
        {
          kind: "fixture",
          fields: {
            name: "Parkiet",
            width: 3,
            height: 3,
            pos_x: 9,
            pos_y: 5,
            hall_id: hall.id,
          },
        },
      ])
      expect(added).toHaveLength(1)
      expect((await table(tables[0])).seats).toEqual([])
      expect((await plan()).fixtures).toMatchObject([
        { id: added[0].id, name: "Parkiet", shape: "rectangle" },
      ])

      expect(await undo()).toMatchObject({ undone: true, restored: 3 })
      expect(await table(tables[0])).toEqual(before)
      expect((await plan()).halls[0].width).toBe(20)
      expect((await plan()).fixtures).toEqual([])
      expect((await undo()).undone).toBe(false)
    })

    const hallWithTable = async () => {
      const id = crypto.randomUUID()
      const vertices = [
        { x: 0, y: 0 },
        { x: 10, y: 0 },
        { x: 0, y: 8 },
      ]
      await change([
        {
          kind: "hall",
          id,
          add: true,
          fields: {
            name: "Ogród",
            width: 10,
            height: 8,
            preset: "custom",
            geometry: { vertices, closed: true },
          },
        },
        { kind: "table", id: tables[0], fields: { hall_id: id, pos_x: 1 } },
      ])
      return { id, vertices }
    }

    it("adds a hall with its own outline and moves a table in, then takes it back", async () => {
      const first = (await plan()).halls[0].id
      const { id, vertices } = await hallWithTable()

      const after = await plan()
      expect(after.halls).toHaveLength(2)
      expect(after.halls[1]).toMatchObject({ id, geometry: { vertices } })

      expect(await undo()).toMatchObject({ restored: 2 })
      const back = await plan()
      expect(back.halls.map((h: { id: string }) => h.id)).toEqual([first])
      expect(
        back.tables.find((t: { id: string }) => t.id === tables[0]).hall_id
      ).toBe(first)
    })

    it("keeps an added hall that someone has put a table in since", async () => {
      const { id } = await hallWithTable()
      await person.from("tables").update({ hall_id: id }).eq("id", tables[1])

      expect(await undo()).toMatchObject({
        restored: 1,
        changed_since_by_hand: 1,
      })
      expect((await plan()).halls).toHaveLength(2)
    })

    it("redraws a hall and puts the old shape back", async () => {
      const [hall] = (await plan()).halls
      const vertices = [
        { x: 0, y: 0 },
        { x: 20, y: 0 },
        { x: 0, y: 12 },
      ]
      await change([
        {
          kind: "hall",
          id: hall.id,
          fields: { preset: "custom", geometry: { vertices, closed: true } },
        },
      ])
      expect((await plan()).halls[0].geometry.vertices).toEqual(vertices)
      await undo()
      expect((await plan()).halls).toEqual([hall])
    })

    it("refuses an outline that isn't one", async () => {
      const [hall] = (await plan()).halls
      for (const geometry of [
        "x",
        { vertices: [], closed: true },
        { vertices: [{ x: 0 }, { x: 1 }, { x: 2 }], closed: true },
      ]) {
        expect(
          await errorOf("agent_change_layout", {
            p_wedding_id: wedding,
            p_changes: [
              {
                kind: "hall",
                id: hall.id,
                fields: { preset: "custom", geometry },
              },
            ],
          })
        ).toBe("22023")
      }
    })

    it("leaves alone what was moved by hand since", async () => {
      await change([
        { kind: "table", id: tables[0], fields: { pos_x: 9 } },
        { kind: "table", id: tables[1], fields: { pos_x: 14 } },
      ])
      await person.from("tables").update({ pos_x: 11 }).eq("id", tables[0])

      expect(await undo()).toMatchObject({
        restored: 1,
        changed_since_by_hand: 1,
      })
      expect((await table(tables[0])).pos_x).toBe(11)
      expect((await table(tables[1])).pos_x).toBe(6)
    })

    it("keeps guests who took the extra seats when it undoes a bigger table", async () => {
      await change([{ kind: "table", id: tables[0], fields: { capacity: 4 } }])
      await seat([
        [guests.ewa, tables[0]],
        [guests.marek, tables[0]],
        [guests.jan, tables[0]],
      ])
      expect(await undo()).toMatchObject({ undone: true, restored: 1 })
      expect((await table(tables[0])).capacity).toBe(3)
    })
  })
})

async function probeLocalStack(): Promise<boolean> {
  if (!SUPABASE_URL || !SUPABASE_KEY) return false
  // The token above is only good locally, and these tests write.
  if (!["localhost", "127.0.0.1"].includes(new URL(SUPABASE_URL).hostname)) {
    return false
  }

  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/`, {
      headers: { apikey: SUPABASE_KEY },
      signal: AbortSignal.timeout(1500),
    })
    return res.ok
  } catch {
    return false
  }
}
