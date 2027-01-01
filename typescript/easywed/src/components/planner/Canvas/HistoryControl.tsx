import { useTranslation } from "react-i18next"
import { Redo2Icon, Undo2Icon } from "lucide-react"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { useLayoutHistory } from "@/hooks/useLayoutHistory"

/** Undo/redo pair in the desktop canvas toolbar. */
export const HistoryControl = () => {
  const { t } = useTranslation()
  const { canUndo, canRedo, undo, redo } = useLayoutHistory()

  return (
    <div className="flex shrink-0 items-center rounded-md border bg-background/80 text-muted-foreground backdrop-blur-sm">
      {[
        {
          label: t("history.undo"),
          enabled: canUndo,
          run: undo,
          icon: <Undo2Icon className="size-3.5" />,
        },
        {
          label: t("history.redo"),
          enabled: canRedo,
          run: redo,
          icon: <Redo2Icon className="size-3.5" />,
        },
      ].map(({ label, enabled, run, icon }) => (
        <Tooltip key={label}>
          <TooltipTrigger asChild>
            <button
              type="button"
              aria-label={label}
              disabled={!enabled}
              onClick={run}
              className="cursor-pointer px-2 py-[5px] hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
            >
              {icon}
            </button>
          </TooltipTrigger>
          <TooltipContent side="bottom">{label}</TooltipContent>
        </Tooltip>
      ))}
    </div>
  )
}
