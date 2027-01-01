import { redirect } from "@tanstack/react-router"
import { useAuthStore } from "@/stores/auth.store"
import { useProfileStore } from "@/stores/profile.store"

/**
 * A `?next=` value, reduced to something that can only ever be a path here.
 *
 * The single chokepoint for attacker-controllable navigation targets, so it
 * validates what the *browser* will see rather than what the string looks like:
 *
 *   - tab, newline and carriage return are stripped from anywhere in a URL
 *     before it is parsed, so "/\tevil.example" is not the path it resembles;
 *   - a backslash in the authority position is normalised to a slash, so
 *     "/\evil.example" resolves as "//evil.example" - protocol-relative, i.e.
 *     somebody else's origin, on this browser's current scheme.
 *
 * Every consumer today feeds the router, which builds against the current
 * origin. So the second rule is hardening rather than a live hole - and the
 * reason to keep it here is that this is the function the next cross-origin
 * caller will reasonably trust.
 */
export const sanitizeNextPath = (next: unknown): string | undefined => {
  if (typeof next !== "string") return undefined

  // Normalise to what a browser would resolve, then validate *that* - the
  // stripped value is also what gets returned, so no consumer re-introduces
  // the characters this just decided about.
  const path = next.replace(/[\t\n\r]/g, "")

  if (!path.startsWith("/") || /^\/[/\\]/.test(path)) return undefined

  return path
}

export const requireAuth = (nextPath: string) => {
  // When !isReady, auth hasn't settled yet - don't redirect. AuthGate renders
  // null during this window and calls router.invalidate() once ready, which
  // re-runs beforeLoad. Both pieces must stay in sync: don't remove the
  // invalidate call in AuthGate without updating this guard.
  const { isReady, session } = useAuthStore.getState()
  if (!isReady || session) return

  // Only set ?next= if not root
  throw redirect({
    to: "/login",
    search: nextPath !== "/" ? { next: nextPath } : {},
    replace: true,
  })
}

// Everything a user with an outstanding acceptance may still reach.
//
// The legal documents are the load-bearing entries: the acceptance screen links
// to /pl/terms and /en/terms in a new tab, and redirecting those away would ask
// someone to accept a document we then refuse to show them. /pl and /en cover
// the whole locale-pinned public site (landing, venues, both documents) - it is
// marketing, not the app, and trapping a half-signed-up user on the gate when
// they click the wordmark buys no enforcement. The app itself - /home, /wedding,
// /settings, /invite - is what this actually closes.
//
// /reset-password is the other one that has to be here. A recovery link creates
// a real session, so this guard sees a signed-in user and would bounce them to
// /accept-terms - which then sends them on to /home, and the password they came
// to change is never changed. Only reachable by someone predating enforcedSince
// or mid-signup, but the failure is a locked-out user, so it's not worth
// leaving to chance.
const TERMS_EXEMPT_PATHS = [
  "/",
  "/pl",
  "/en",
  "/login",
  "/signup",
  "/forgot-password",
  "/reset-password",
  "/auth/callback",
  "/accept-terms",
  // Only forwards to /oauth/authorize/<id>, which is guarded. It has to get that
  // far: the id arrives as a query parameter, and the redirect below keeps just
  // the path.
  "/oauth/consent",
]

const isTermsExempt = (pathname: string): boolean =>
  TERMS_EXEMPT_PATHS.some(
    (p) => pathname === p || (p !== "/" && pathname.startsWith(`${p}/`))
  )

/**
 * Keeps a signed-in user out of the app until their acceptance is on record.
 *
 * Lives on the root route, so it covers address-bar navigation and not just the
 * sign-in flow that created the gap. Same not-settled-yet contract as
 * requireAuth: an unresolved session or an unresolved status is let through,
 * and AuthGate's router.invalidate() re-runs this once both are known.
 *
 * Signed-out visitors are none of this guard's business - guest mode plans a
 * wedding at /wedding/local without an account, and there is no contract to
 * accept until there is a user.
 */
export const requireAcceptedTerms = (pathname: string) => {
  const { isReady, session } = useAuthStore.getState()
  if (!isReady || !session) return

  if (useProfileStore.getState().termsStatus !== "outstanding") return
  if (isTermsExempt(pathname)) return

  throw redirect({
    to: "/accept-terms",
    search: pathname !== "/" ? { next: pathname } : {},
    replace: true,
  })
}

export const redirectAuthedAwayFromLogin = (next?: unknown) => {
  const { isReady, session } = useAuthStore.getState()
  if (!isReady || !session) return

  throw redirect({
    to: sanitizeNextPath(next) ?? "/home",
    replace: true,
  })
}
