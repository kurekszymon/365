import { createClient } from "@supabase/supabase-js"
import { beforeAll, describe, expect, it } from "vitest"
import type { SupabaseClient } from "@supabase/supabase-js"
import type { Database, Json } from "@/lib/supabase.types"

/**
 * `replace_planner_layout`, asserted against a real PostgreSQL. This RPC is how
 * a guest-mode plan moves into an account, so whatever its inserts leave out is
 * lost for good.
 *
 * Skipped, not failed, when the local stack is down. The account comes from
 * supabase/seed.sql; the wedding is created and deleted by the test, because
 * this database is shared with other suites running concurrently.
 */

const SUPABASE_URL =
  process.env.VITE_SUPABASE_URL ?? import.meta.env.VITE_SUPABASE_URL
const SUPABASE_KEY =
  process.env.VITE_SUPABASE_KEY ?? import.meta.env.VITE_SUPABASE_KEY

const reachable = await probeLocalStack()

describe.skipIf(!reachable)("replace_planner_layout", () => {
  let owner: SupabaseClient<Database>
  let userId: string

  beforeAll(async () => {
    owner = createClient<Database>(SUPABASE_URL, SUPABASE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
    const { data, error } = await owner.auth.signInWithPassword({
      email: "solo@easywed.test",
      password: "password123",
    })
    if (error) throw error
    userId = data.user.id
  })

  it("keeps the seat overrides a layout is sent with", async () => {
    const id = crypto.randomUUID()
    const hallId = crypto.randomUUID()
    const seats = [{ id: "seat-0", x: 0.6, y: -0.35 }]
    const table = (name: string, x: number) => ({
      id: crypto.randomUUID(),
      hall_id: hallId,
      name,
      shape: "round",
      capacity: 8,
      width: 1.8,
      height: 1.8,
      rotation: 0,
      pos_x: x,
      pos_y: 2,
      geometry: null,
    })
    const moved = { ...table("Moved seat", 2), seats }
    // No `seats` key at all: falls back to the column default.
    const untouched = table("Untouched", 6)

    try {
      const created = await owner
        .from("weddings")
        .insert({ id, owner_id: userId, name: "Seats probe" })
      expect(created.error).toBeNull()

      const applied = await owner.rpc("replace_planner_layout", {
        p_wedding_id: id,
        p_halls: [
          {
            id: hallId,
            name: "Hall",
            floor: null,
            preset: "rectangle",
            width: 20,
            height: 12,
            pos_x: 0,
            pos_y: 0,
            geometry: null,
          },
        ] as Json,
        p_tables: [moved, untouched] as Json,
        p_fixtures: [] as Json,
      })
      expect(applied.error).toBeNull()

      const { data, error } = await owner
        .from("tables")
        .select("id, seats")
        .eq("wedding_id", id)
      expect(error).toBeNull()

      const byId = new Map(data?.map((row) => [row.id, row.seats]))
      expect(byId.get(moved.id)).toEqual(seats)
      expect(byId.get(untouched.id)).toEqual([])
    } finally {
      await owner.from("weddings").delete().eq("id", id)
    }
  })
})

async function probeLocalStack(): Promise<boolean> {
  if (!SUPABASE_URL || !SUPABASE_KEY) return false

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
