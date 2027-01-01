import { supabase } from "@/lib/supabase"

type Result = ReturnType<typeof supabase.auth.oauth.getAuthorizationDetails>

const inFlight = new Map<string, Result>()

/**
 * Reads a pending connection request, one request at a time.
 *
 * The first read ties the request to the signed-in account. Two at once race
 * for that, and Supabase answers the loser with a 404 - the page would call a
 * perfectly good request expired whenever its effect ran twice.
 */
export const readAuthorization = (
  authorizationId: string,
  userId: string
): Result => {
  const key = `${userId}:${authorizationId}`
  const pending = inFlight.get(key)
  if (pending) return pending

  const request = supabase.auth.oauth
    .getAuthorizationDetails(authorizationId)
    .finally(() => inFlight.delete(key))
  inFlight.set(key, request)
  return request
}
