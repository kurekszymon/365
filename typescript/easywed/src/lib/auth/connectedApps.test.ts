import { describe, expect, it } from "vitest"
import { isTrustedReturnUrl, returnHost } from "./connectedApps"

describe("isTrustedReturnUrl", () => {
  it.each([
    "https://claude.ai/api/mcp/auth_callback",
    "https://claude.com/api/mcp/auth_callback",
    "https://chatgpt.com/connector/oauth/abc",
    "http://localhost:54545/callback",
    "http://127.0.0.1:8080/callback",
  ])("accepts %s", (uri) => expect(isTrustedReturnUrl(uri)).toBe(true))

  it.each([
    "https://claude.ai.evil.example/callback",
    "https://evil.example/claude.ai",
    "https://claude.ai@evil.example/",
    "https://claude.ai:8443/callback",
    "http://claude.ai/callback",
    "http://localhost.evil.example/",
    "javascript:alert(1)//claude.ai",
    "claude://callback",
    "",
  ])("refuses %s", (uri) => expect(isTrustedReturnUrl(uri)).toBe(false))
})

describe("returnHost", () => {
  it("shows the real host, not the misleading part", () => {
    expect(returnHost("https://claude.ai@evil.example/x")).toBe("evil.example")
  })
})
