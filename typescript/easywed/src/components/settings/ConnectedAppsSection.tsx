import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"
import { toast } from "sonner"
import type { OAuthGrant } from "@supabase/supabase-js"
import { supabase } from "@/lib/supabase"
import { useAuthStore } from "@/stores/auth.store"
import { Button } from "@/components/ui/button"

/**
 * The assistants this person has let in, and the way to throw them out again.
 * Renders nothing until there is one: most people never connect any.
 */
export const ConnectedAppsSection = () => {
  const { t, i18n } = useTranslation()
  const userId = useAuthStore((s) => s.session?.user.id)
  const [grants, setGrants] = useState<Array<OAuthGrant>>([])
  const [revoking, setRevoking] = useState<string | null>(null)

  useEffect(() => {
    if (!userId) return
    let cancelled = false
    supabase.auth.oauth
      .listGrants()
      .then(({ data, error }) => {
        if (error) console.error("[oauth] listing connected apps failed", error)
        if (!cancelled) setGrants(data ?? [])
      })
      .catch((error: unknown) =>
        console.error("[oauth] listing connected apps failed", error)
      )
    return () => {
      cancelled = true
    }
  }, [userId])

  const revoke = async (clientId: string) => {
    setRevoking(clientId)
    try {
      const { error } = await supabase.auth.oauth.revokeGrant({ clientId })
      if (error) throw error
      setGrants((current) => current.filter((g) => g.client.id !== clientId))
      toast.success(t("settings.apps.revoked"))
    } catch (error) {
      console.error("[oauth] disconnecting failed", error)
      toast.error(t("settings.apps.failed"))
    } finally {
      setRevoking(null)
    }
  }

  if (grants.length === 0) return null

  return (
    <div className="flex flex-col gap-3 rounded-lg border p-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-sm font-semibold">{t("settings.apps.title")}</h2>
        <p className="text-xs text-muted-foreground">
          {t("settings.apps.summary")}
        </p>
      </div>

      <ul className="flex flex-col gap-2">
        {grants.map(({ client, granted_at: grantedAt }) => (
          <li key={client.id} className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{client.name}</p>
              <p className="text-xs text-muted-foreground">
                {t("settings.apps.since", {
                  date: new Date(grantedAt).toLocaleDateString(i18n.language),
                })}
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              disabled={revoking !== null}
              onClick={() => void revoke(client.id)}
            >
              {t("settings.apps.revoke")}
            </Button>
          </li>
        ))}
      </ul>
    </div>
  )
}
