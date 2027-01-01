import { useState } from "react"
import { Link } from "@tanstack/react-router"
import { useTranslation } from "react-i18next"
import type { OAuthAuthorizationDetails } from "@supabase/supabase-js"
import { returnHost } from "@/lib/auth/connectedApps"
import { supabase } from "@/lib/supabase"
import { Button } from "@/components/ui/button"

/**
 * "Let this assistant into your weddings?"
 *
 * What it lists has to stay true to what the agent_* database functions allow;
 * see docs/mcp.md before changing either side. The privacy policy
 * (`privacy.connector.*`) says the same at more length.
 */
export const ConnectAppStep = ({
  details,
}: {
  details: OAuthAuthorizationDetails
}) => {
  const { t, i18n } = useTranslation()
  const privacyPath = i18n.language.startsWith("pl")
    ? "/pl/privacy"
    : "/en/privacy"
  const [isSaving, setIsSaving] = useState(false)
  const [failed, setFailed] = useState(false)

  // Both answers end with a redirect back to the assistant.
  const answer = async (approve: boolean) => {
    setIsSaving(true)
    setFailed(false)
    try {
      const { oauth } = supabase.auth
      const { data, error } = approve
        ? await oauth.approveAuthorization(details.authorization_id, {
            skipBrowserRedirect: true,
          })
        : await oauth.denyAuthorization(details.authorization_id, {
            skipBrowserRedirect: true,
          })
      if (error) throw error
      window.location.replace(data.redirect_url)
    } catch (error) {
      console.error("[oauth] answering the request failed", error)
      setIsSaving(false)
      setFailed(true)
    }
  }

  return (
    <div className="flex min-h-svh items-center justify-center p-6">
      <div className="flex w-full max-w-sm flex-col gap-5 rounded-xl border bg-background p-6 shadow-sm">
        <div className="flex flex-col gap-1">
          <h1 className="text-xl font-semibold break-words">
            {t("connect.title", {
              app: details.client.name || t("connect.app_fallback"),
            })}
          </h1>
          <p className="text-sm break-words text-muted-foreground">
            {t("connect.account", { email: details.user.email })}
          </p>
        </div>

        <div className="flex flex-col gap-2 text-sm">
          <p className="font-medium">{t("connect.can_title")}</p>
          <ul className="flex list-disc flex-col gap-1 pl-5">
            <li>{t("connect.can_read")}</li>
            <li>{t("connect.can_write")}</li>
          </ul>
          <p>{t("connect.cannot")}</p>
        </div>

        <div className="flex flex-col gap-1 text-xs leading-relaxed text-muted-foreground">
          <p>{t("connect.provider_note")}</p>
          <p>
            <Link
              to={privacyPath}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-foreground"
            >
              {t("connect.privacy_link")}
            </Link>
          </p>
          <p>
            {t("connect.returns_to", {
              host: returnHost(details.redirect_uri),
            })}
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <Button onClick={() => void answer(true)} disabled={isSaving}>
            {t("connect.approve")}
          </Button>
          <Button
            variant="outline"
            onClick={() => void answer(false)}
            disabled={isSaving}
          >
            {t("connect.deny")}
          </Button>
        </div>

        {failed && (
          <p className="text-sm text-destructive">{t("connect.failed")}</p>
        )}
      </div>
    </div>
  )
}
