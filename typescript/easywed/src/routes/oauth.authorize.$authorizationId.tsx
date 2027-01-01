import { useEffect, useState } from "react"
import { createFileRoute } from "@tanstack/react-router"
import { useTranslation } from "react-i18next"
import type { OAuthAuthorizationDetails } from "@supabase/supabase-js"
import { requireAuth } from "@/lib/auth/guards"
import { isTrustedReturnUrl, returnHost } from "@/lib/auth/connectedApps"
import { readAuthorization } from "@/lib/auth/readAuthorization"
import { useAuthStore } from "@/stores/auth.store"
import { useProfileStore } from "@/stores/profile.store"
import { ConnectAppStep } from "@/components/auth/ConnectAppStep"

export const Route = createFileRoute("/oauth/authorize/$authorizationId")({
  beforeLoad: ({ params }) => {
    requireAuth(`/oauth/authorize/${params.authorizationId}`)
  },
  component: AuthorizeApp,
})

type Status =
  | { kind: "loading" }
  | { kind: "ready"; details: OAuthAuthorizationDetails }
  | { kind: "invalid" }
  | { kind: "unknown_host"; host: string }

function AuthorizeApp() {
  const { t } = useTranslation()
  const { authorizationId } = Route.useParams()
  const userId = useAuthStore((s) => s.session?.user.id)
  // Nobody gets to approve before we know they have accepted the terms; the
  // root guard moves them along if they have not.
  const termsStatus = useProfileStore((s) => s.termsStatus)
  const [status, setStatus] = useState<Status>({ kind: "loading" })

  useEffect(() => {
    if (!userId || termsStatus !== "accepted") return
    let cancelled = false

    const resolve = async () => {
      const { data, error } = await readAuthorization(authorizationId, userId)
      if (cancelled) return
      if (error) {
        console.error("[oauth] reading the request failed", error)
        setStatus({ kind: "invalid" })
        return
      }

      // No details means this app was approved before and Supabase already
      // issued the code.
      const returnUrl =
        "redirect_url" in data ? data.redirect_url : data.redirect_uri
      if (!isTrustedReturnUrl(returnUrl)) {
        setStatus({ kind: "unknown_host", host: returnHost(returnUrl) })
        return
      }
      if ("redirect_url" in data) {
        window.location.replace(data.redirect_url)
        return
      }
      setStatus({ kind: "ready", details: data })
    }

    resolve().catch((error: unknown) => {
      console.error("[oauth] reading the request failed", error)
      if (!cancelled) setStatus({ kind: "invalid" })
    })
    return () => {
      cancelled = true
    }
  }, [authorizationId, userId, termsStatus])

  if (status.kind === "ready") {
    return <ConnectAppStep details={status.details} />
  }

  return (
    <div className="flex min-h-svh items-center justify-center p-6 text-sm">
      {status.kind === "loading" && (
        <p className="text-muted-foreground">{t("connect.loading")}</p>
      )}
      {status.kind === "invalid" && (
        <p className="max-w-sm text-center text-destructive">
          {t("connect.invalid")}
        </p>
      )}
      {status.kind === "unknown_host" && (
        <p className="max-w-sm text-center text-destructive">
          {t("connect.unknown_host", { host: status.host })}
        </p>
      )}
    </div>
  )
}
