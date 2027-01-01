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
      .select("name, table_id, seat_id, dietary, note")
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

    it("skips and reports a name that is already on the list", async () => {
      const again = await call("agent_upsert_guests", {
        p_wedding_id: wedding,
        p_guests: [{ name: "  ewa " }, { name: "Zosia" }],
      })
      expect(again.added).toHaveLength(1)
      expect(again.skipped_duplicates).toEqual([
        { name: "ewa", existing_id: guests.ewa },
      ])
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
