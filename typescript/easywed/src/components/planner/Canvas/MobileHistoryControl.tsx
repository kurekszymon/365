import { useTranslation } from "react-i18next"
import { Redo2Icon, Undo2Icon } from "lucide-react"
import { useLayoutHistory } from "@/hooks/useLayoutHistory"

/** Floating undo/redo pair on the mobile plan, next to the zoom stack. */
export const MobileHistoryControl = () => {
  const { t } = useTranslation()
  const { canUndo, canRedo, undo, redo } = useLayoutHistory()

  // Nothing to offer yet, and the plan is short on space.
  if (!canUndo && !canRedo) return null

  return (
    <div
      data-no-pan
      className="absolute bottom-[calc(env(safe-area-inset-bottom)+5.5rem)] left-16 z-20 flex rounded-full border bg-card shadow-float"
    >
      <button
        type="button"
        aria-label={t("history.undo")}
        disabled={!canUndo}
        className="flex size-9 items-center justify-center text-foreground disabled:opacity-40"
        onClick={undo}
      >
        <Undo2Icon className="size-4" />
      </button>
      <button
        type="button"
        aria-label={t("history.redo")}
        disabled={!canRedo}
        className="flex size-9 items-center justify-center text-foreground disabled:opacity-40"
        onClick={redo}
      >
        <Redo2Icon className="size-4" />
      </button>
    </div>
  )
}
