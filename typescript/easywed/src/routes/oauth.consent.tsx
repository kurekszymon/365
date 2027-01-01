import { createFileRoute, redirect } from "@tanstack/react-router"
import { useTranslation } from "react-i18next"

type ConsentSearch = { authorization_id?: string }

/**
 * Where Supabase sends someone who is connecting an AI assistant
 * (`auth.oauth_server.authorization_url_path` in config.toml).
 *
 * Only moves the id from the query into the path. The sign-in, sign-up and
 * terms detours all carry a bare path in `?next=`, and would lose it.
 */
export const Route = createFileRoute("/oauth/consent")({
  validateSearch: (s: Record<string, unknown>): ConsentSearch => ({
    authorization_id:
      typeof s.authorization_id === "string" ? s.authorization_id : undefined,
  }),
  beforeLoad: ({ search }) => {
    if (!search.authorization_id) return
    throw redirect({
      to: "/oauth/authorize/$authorizationId",
      params: { authorizationId: search.authorization_id },
      replace: true,
    })
  },
  component: MissingRequest,
})

function MissingRequest() {
  const { t } = useTranslation()
  return (
    <div className="flex min-h-svh items-center justify-center p-6 text-sm">
      <p className="max-w-sm text-center text-muted-foreground">
        {t("connect.invalid")}
      </p>
    </div>
  )
}
