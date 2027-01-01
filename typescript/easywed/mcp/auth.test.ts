import { afterEach, describe, expect, it, vi } from "vitest"
import { verifyAccessToken } from "./auth"

const ENV = {
  APP_URL: "https://app.test",
  SUPABASE_URL: "https://db.test",
  SUPABASE_KEY: "key",
}

const tokenWith = (claims: object) =>
  `h.${Buffer.from(JSON.stringify(claims)).toString("base64url")}.s`

const supabaseAnswers = (status: number) =>
  vi.stubGlobal(
    "fetch",
    vi.fn(() => Promise.resolve(new Response("{}", { status })))
  )

afterEach(() => vi.unstubAllGlobals())

describe("verifyAccessToken", () => {
  it("accepts a token issued to a connected app", async () => {
    supabaseAnswers(200)
    const token = tokenWith({ client_id: "claude", exp: 2000000000 })
    await expect(verifyAccessToken(ENV, token)).resolves.toMatchObject({
      clientId: "claude",
      expiresAt: 2000000000,
    })
  })

  it("refuses a browser session token, which the database gate would not confine", async () => {
    supabaseAnswers(200)
    await expect(
      verifyAccessToken(ENV, tokenWith({ sub: "user", exp: 2000000000 }))
    ).rejects.toMatchObject({ code: "invalid_token" })
  })

  it("refuses whatever Supabase refuses", async () => {
    supabaseAnswers(403)
    const token = tokenWith({ client_id: "claude", exp: 2000000000 })
    await expect(verifyAccessToken(ENV, token)).rejects.toMatchObject({
      code: "invalid_token",
    })
  })

  it("does not report an outage as a bad token, which would force a new sign-in", async () => {
    supabaseAnswers(503)
    const token = tokenWith({ client_id: "claude", exp: 2000000000 })
    const error = await verifyAccessToken(ENV, token).catch((e: unknown) => e)
    expect(error).not.toMatchObject({ code: "invalid_token" })
  })
})
