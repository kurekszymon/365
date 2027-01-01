import { useTranslation } from "react-i18next"
import { toast } from "sonner"
import type { HistoryNotice } from "@/lib/history/undoRedo"
import { useIsMobile } from "@/hooks/useMediaQuery"
import { redoLayout, undoLayout } from "@/lib/history/undoRedo"
import { useHistoryStore } from "@/stores/history.store"

/** Undo/redo for the plan, with the message that says what just changed. */
export const useLayoutHistory = () => {
  const { t } = useTranslation()
  const isMobile = useIsMobile()
  const canUndo = useHistoryStore((state) => state.past.length > 0)
  const canRedo = useHistoryStore((state) => state.future.length > 0)

  const announce = (notice: HistoryNotice | null) => {
    if (!notice) return
    const message = t(`history.${notice.subject}.${notice.effect}`)
    const options = {
      // One toast that updates, so repeated undos don't stack up.
      id: "layout-history",
      // Away from the undo buttons and, on phones, the bottom tab bar.
      position: isMobile ? ("top-center" as const) : ("bottom-center" as const),
      description:
        notice.unseatedCount > 0
          ? t("history.unseated", { count: notice.unseatedCount })
          : undefined,
    }
    if (notice.unseatedCount > 0) toast.warning(message, options)
    else toast.info(message, { ...options, duration: 2000 })
  }

  return {
    canUndo,
    canRedo,
    undo: () => announce(undoLayout()),
    redo: () => announce(redoLayout()),
  }
}
