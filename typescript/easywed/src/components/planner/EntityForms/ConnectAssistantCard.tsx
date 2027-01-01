import { useTranslation } from "react-i18next"
import { toast } from "sonner"
import { CONNECTOR_URL } from "@/lib/connector"
import { isLocalWedding } from "@/lib/localWedding"
import { useGlobalStore } from "@/stores/global.store"
import { Button } from "@/components/ui/button"

/** The way in for people who already have an assistant and no API key. */
export const ConnectAssistantCard = () => {
  const { t } = useTranslation()
  const isGuestMode = useGlobalStore((s) => isLocalWedding(s.weddingId))

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(CONNECTOR_URL)
      toast.success(t("assistant.setup.apps_copied"))
    } catch {
      toast.error(t("assistant.setup.apps_copy_failed"))
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-3 rounded-lg border bg-muted/40 p-3 text-sm">
        <h3 className="font-heading font-semibold">
          {t("assistant.setup.apps_title")}
        </h3>
        <p className="text-muted-foreground">
          {t("assistant.setup.apps_body")}
        </p>
        <code className="rounded-md border bg-background px-2 py-1.5 text-xs break-all select-all">
          {CONNECTOR_URL}
        </code>
        <Button variant="outline" size="sm" onClick={() => void copy()}>
          {t("assistant.setup.apps_copy")}
        </Button>
        {isGuestMode && (
          <p className="text-xs text-muted-foreground">
            {t("assistant.setup.apps_account")}
          </p>
        )}
      </div>
      <p className="text-sm text-muted-foreground">
        {t("assistant.setup.apps_or")}
      </p>
    </div>
  )
}
