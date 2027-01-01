import { memo } from "react"
import { useDraggable } from "@dnd-kit/core"
import {
  ClipboardCopyIcon,
  CopyIcon,
  SquarePenIcon,
  Trash2Icon,
} from "lucide-react"
import { useTranslation } from "react-i18next"
import { CanvasActionButton } from "./CanvasActionButton"
import { FixtureVisual } from "./FixtureVisual"
import type { Fixture } from "@/stores/planner.store"
import { cn } from "@/lib/utils"
import { usePlannerStore } from "@/stores/planner.store"
import { useHistoryStore } from "@/stores/history.store"
import { usePanelStore } from "@/stores/panel.store"
import { useClipboardStore } from "@/stores/clipboard.store"
import { selectCanEdit, useGlobalStore } from "@/stores/global.store"
import { useViewStore } from "@/stores/view.store"
import { useIsMobile } from "@/hooks/useMediaQuery"

type DraggableFixtureProps = {
  fixture: Fixture
  ppm: number
}

const DraggableFixtureBase = ({ fixture, ppm }: DraggableFixtureProps) => {
  const { t } = useTranslation()

  const isSelected = usePanelStore((state) => state.selectedId === fixture.id)
  // Just changed by an undo/redo.
  const isRevealed = useHistoryStore(
    (state) => state.reveal?.ids.includes(fixture.id) ?? false
  )
  const isMobile = useIsMobile()
  // While measuring, the canvas owns the pointer (tapping a fixture snaps the
  // measurement to it), so keep dnd-kit disabled to avoid a tap both dragging
  // the fixture and dropping a measurement point.
  const isMeasuring = useViewStore((state) => state.isMeasuring)

  const openFixtureEdit = usePanelStore((state) => state.openFixtureEdit)
  const deselectPanel = usePanelStore((state) => state.deselect)
  const duplicateFixture = usePlannerStore((state) => state.duplicateFixture)
  const deleteFixture = usePlannerStore((state) => state.deleteFixture)
  const copyToClipboard = useClipboardStore((state) => state.copy)
  const canEdit = useGlobalStore(selectCanEdit)

  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: fixture.id,
    data: { type: "fixture-drag" },
    disabled: isMeasuring,
  })

  return (
    <FixtureVisual
      ref={setNodeRef}
      fixture={fixture}
      ppm={ppm}
      transform={transform}
      raised={isSelected}
      className={cn(
        "z-10 cursor-grab touch-none active:cursor-grabbing",
        isSelected && "border-planner-selected ring-5 ring-planner-selected/18",
        isRevealed && "border-planner-selected ring-4 ring-planner-selected/40"
      )}
      {...listeners}
      {...attributes}
    >
      {isSelected && (
        <div
          className="absolute -top-8 left-1/2 flex -translate-x-1/2 gap-1"
          onPointerDown={(e) => e.stopPropagation()}
        >
          {isMobile && (
            <CanvasActionButton
              icon={<SquarePenIcon className="size-3.5" />}
              label={t("fixtures.edit")}
              onClick={(e) => {
                e.stopPropagation()
                openFixtureEdit(fixture.id)
              }}
            />
          )}
          {/* See the matching note in DraggableTable. */}
          {canEdit && (
            <>
              <CanvasActionButton
                icon={<ClipboardCopyIcon className="size-3.5" />}
                label={t("fixtures.copy")}
                onClick={(e) => {
                  e.stopPropagation()
                  copyToClipboard({ kind: "fixture", fixture })
                }}
              />
              <CanvasActionButton
                icon={<CopyIcon className="size-3.5" />}
                label={t("fixtures.duplicate")}
                onClick={(e) => {
                  e.stopPropagation()
                  const newId = duplicateFixture(fixture.id)
                  if (newId) openFixtureEdit(newId)
                }}
              />
              <CanvasActionButton
                icon={<Trash2Icon className="size-3.5" />}
                label={t("fixtures.delete")}
                variant="danger"
                onClick={(e) => {
                  e.stopPropagation()
                  deleteFixture(fixture.id)
                  deselectPanel()
                }}
              />
            </>
          )}
        </div>
      )}
    </FixtureVisual>
  )
}

// Memoized for the same reason as `DraggableTable`: `HallSurface` re-renders
// every pan/zoom frame with referentially-stable props here.
export const DraggableFixture = memo(DraggableFixtureBase)
