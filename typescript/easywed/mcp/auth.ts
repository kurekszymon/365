import { OAuthError, OAuthErrorCode } from "@modelcontextprotocol/server"
import type { AuthInfo } from "@modelcontextprotocol/server"
import type { Env } from "./env"

const invalid = (message: string) =>
  new OAuthError(OAuthErrorCode.InvalidToken, message)

// Reads claims without checking the signature. Only for a token Supabase has
// already vouched for.
const decodeClaims = (token: string): Record<string, unknown> => {
  try {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")
    return JSON.parse(atob(payload)) as Record<string, unknown>
  } catch {
    throw invalid("Malformed token")
  }
}

/**
 * Asks Supabase whether the token is good instead of checking the signature
 * here. It costs a round trip, and buys two things: revoking the connection
 * works straight away rather than when the token expires, and it does not
 * matter which signing key the project uses.
 *
 * Only tokens issued to a connected app are accepted. Supabase tokens are not
 * bound to an audience, so without the `client_id` check the session token out
 * of somebody's browser would work here too - and that one is not confined to
 * the agent_* functions by restrict_oauth_clients().
 */
export const verifyAccessToken = async (
  env: Env,
  token: string
): Promise<AuthInfo> => {
  const response = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, {
    headers: { apikey: env.SUPABASE_KEY, Authorization: `Bearer ${token}` },
  })
  if (response.status >= 500) throw new Error("Supabase Auth is unavailable")
  if (!response.ok) throw invalid("Invalid or expired token")

  const { client_id: clientId, exp } = decodeClaims(token)
  if (typeof clientId !== "string" || !clientId) {
    throw invalid("Not a token for a connected app")
  }
  if (typeof exp !== "number") throw invalid("Token has no expiry")

  return { token, clientId, scopes: [], expiresAt: exp }
}
