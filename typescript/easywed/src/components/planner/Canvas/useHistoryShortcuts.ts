import { useEffect, useRef } from "react"
import { useLayoutHistory } from "@/hooks/useLayoutHistory"

/**
 * ⌘/Ctrl+Z undoes, ⇧⌘/Ctrl+Z and Ctrl+Y redo. Only while the plan itself is in
 * front: text fields keep their own undo, and with a dialog, drawer or popover
 * open the change would happen out of sight.
 */
export const useHistoryShortcuts = (enabled: boolean) => {
  const { undo, redo } = useLayoutHistory()
  const latest = useRef({ undo, redo })
  useEffect(() => {
    latest.current = { undo, redo }
  })

  useEffect(() => {
    if (!enabled) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.altKey) return
      const key = e.key.toLowerCase()
      const isRedo = key === "z" ? e.shiftKey : key === "y" && e.ctrlKey
      if (key !== "z" && !isRedo) return
      const target = e.target as HTMLElement | null
      if (target?.closest("input, textarea, [contenteditable='true']")) return
      if (
        document.querySelector(
          "[role='dialog'][data-state='open'], [role='alertdialog'][data-state='open']"
        )
      )
        return
      e.preventDefault()
      if (isRedo) latest.current.redo()
      else latest.current.undo()
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [enabled])
}
