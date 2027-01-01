import { describe, expect, it } from "vitest"
import worker from "./index"

const ENV = {
  APP_URL: "https://app.test",
  SUPABASE_URL: "https://db.test",
  SUPABASE_KEY: "key",
}

const ask = (path: string, init?: RequestInit) =>
  worker.fetch(new Request(`https://mcp.test${path}`, init), ENV)

describe("the connector's address", () => {
  it("is the bare domain, and points an assistant at the sign-in details", async () => {
    const response = await ask("/", { method: "POST", body: "{}" })
    expect(response.status).toBe(401)
    expect(response.headers.get("www-authenticate")).toContain(
      'resource_metadata="https://mcp.test/.well-known/oauth-protected-resource"'
    )
  })

  it("does not redirect an assistant that opens a stream", async () => {
    const response = await ask("/", {
      headers: { accept: "text/event-stream" },
    })
    expect(response.status).toBe(401)
  })

  it("names the same address in the sign-in details", async () => {
    const response = await ask("/.well-known/oauth-protected-resource")
    await expect(response.json()).resolves.toMatchObject({
      resource: "https://mcp.test/",
      authorization_servers: ["https://db.test/auth/v1"],
    })
  })

  it("shows a person in a browser the address and a way to the planner", async () => {
    const response = await ask("/", {
      headers: { accept: "text/html", "accept-language": "pl-PL,pl;q=0.9" },
    })
    expect(response.status).toBe(200)
    const html = await response.text()
    expect(html).toContain('<html lang="pl">')
    expect(html).toContain("https://mcp.test</code>")
    expect(html).toContain('href="https://app.test/home"')
  })

  it("shows the page in English to someone who doesn't read Polish", async () => {
    const response = await ask("/", {
      headers: { accept: "text/html", "accept-language": "en-GB,en;q=0.9" },
    })
    expect(await response.text()).toContain('<html lang="en">')
  })

  it("has no second address", async () => {
    expect((await ask("/mcp", { method: "POST" })).status).toBe(404)
  })
})
