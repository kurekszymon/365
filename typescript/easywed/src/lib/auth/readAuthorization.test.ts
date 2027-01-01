import { beforeEach, describe, expect, it, vi } from "vitest"
import { readAuthorization } from "./readAuthorization"
import { supabase } from "@/lib/supabase"

vi.mock("@/lib/supabase", () => ({
  supabase: { auth: { oauth: { getAuthorizationDetails: vi.fn() } } },
}))

const read = vi.mocked(supabase.auth.oauth.getAuthorizationDetails)

describe("readAuthorization", () => {
  beforeEach(() => {
    read.mockReset()
    read.mockImplementation(() =>
      Promise.resolve({ data: { redirect_url: "x" }, error: null })
    )
  })

  it("shares one request between simultaneous reads", async () => {
    const both = [readAuthorization("a", "u1"), readAuthorization("a", "u1")]
    await Promise.all(both)
    expect(read).toHaveBeenCalledTimes(1)
  })

  it("asks again once the first has finished, even if it failed", async () => {
    read.mockRejectedValueOnce(new Error("offline"))
    await expect(readAuthorization("a", "u1")).rejects.toThrow("offline")
    await readAuthorization("a", "u1")
    expect(read).toHaveBeenCalledTimes(2)
  })

  it("does not hand one account's answer to another", async () => {
    await Promise.all([
      readAuthorization("a", "u1"),
      readAuthorization("a", "u2"),
    ])
    expect(read).toHaveBeenCalledTimes(2)
  })
})
