import { memo } from "react"
import { useDraggable } from "@dnd-kit/core"
import { GripVerticalIcon } from "lucide-react"
import { useTranslation } from "react-i18next"
import { HallBackground } from "./HallBackground"
import { HallOutline } from "./HallOutline"
import { DraggableTable } from "./DraggableTable"
import { DraggableFixture } from "./DraggableFixture"
import { DimensionLabel } from "./DimensionLabel"
import type { Fixture, Guest, Hall, Table } from "@/stores/planner.store"
import type { GridSpacing, GridStyle } from "@/stores/view.store"
import { cn } from "@/lib/utils"
import { useHistoryStore } from "@/stores/history.store"
import { usePanelStore } from "@/stores/panel.store"
import { useViewStore } from "@/stores/view.store"
import { useIsMobile } from "@/hooks/useMediaQuery"

interface HallViewProps {
  hall: Hall
  // Px offset of the hall inside the world wrapper (static during pan - the
  // wrapper itself translates; this only changes when a hall moves/resizes).
  left: number
  top: number
  ppm: number
  zoom: number
  gridStyle: GridStyle
  gridSpacing: GridSpacing
  // This hall's entities, positions already clamped into the hall.
  tables: Array<Table>
  fixtures: Array<Fixture>
  guestsByTableId: Map<string, Array<Guest>>
  showSeats: boolean
  // Ring highlight while an entity drag hovers over this hall.
  isDropTarget?: boolean
  // True while one of THIS hall's entities is being dragged. Each hall floor
  // is its own stacking context (z-10 below), so a dragged entity's z-30 can
  // never escape above a later-DOM hall on its own - raising the whole source
  // hall keeps the drag preview visible when it crosses into the next hall.
  raise?: boolean
  // A lone hall has nothing to be arranged against, so it gets no drag
  // handle - the chip stays a plain settings button.
  draggable: boolean
}

const HallViewBase = ({
  hall,
  left,
  top,
  ppm,
  zoom,
  gridStyle,
  gridSpacing,
  tables,
  fixtures,
  guestsByTableId,
  showSeats,
  isDropTarget,
  raise,
  draggable,
}: HallViewProps) => {
  const { t } = useTranslation()
  const isMobile = useIsMobile()
  const openHallEdit = usePanelStore((state) => state.openHallEdit)
  const isMeasuring = useViewStore((state) => state.isMeasuring)

  // The hall is dragged by its label chip only - the floor itself stays a pan
  // surface. The chip's drag transform previews the whole hall group.
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: `hall-${hall.id}`,
    data: { type: "hall-drag", hallId: hall.id },
    disabled: isMeasuring || !draggable,
  })

  // Just changed by an undo/redo.
  const isRevealed = useHistoryStore(
    (state) => state.reveal?.ids.includes(hall.id) ?? false
  )
  const isHighlighted = isDropTarget || isRevealed

  const widthPx = hall.size.width * ppm
  const heightPx = hall.size.height * ppm

  const label = [
    hall.name.trim() || t("hall.unnamed"),
    hall.floor != null ? t("hall.floor_short", { floor: hall.floor }) : null,
    `${hall.size.width}×${hall.size.height} m`,
  ]
    .filter(Boolean)
    .join(" · ")

  return (
    // `isolate`: each hall is its own stacking context, so the z-10 floor /
    // z-20 chip and dimension labels only stack within their hall - without
    // it a behind-hall's z-20 labels would paint over the front hall's z-10
    // floor. Cross-hall stacking is then purely DOM order (the z-sorted
    // array from HallSurface), with zIndex 30 lifting a dragged/raised hall.
    <div
      className="absolute isolate"
      style={{
        left,
        top,
        width: widthPx,
        height: heightPx,
        transform: transform
          ? `translate3d(${transform.x}px, ${transform.y}px, 0)`
          : undefined,
        zIndex: transform || raise ? 30 : undefined,
      }}
    >
      {/* Floor + grid. For polygon halls the clip-path crops the ring/shadow
          (and would crop children), so the border moves to the SVG outline
          below and entities render in an unclipped sibling layer - a dragged
          table crossing a notch must stay visible. */}
      <HallBackground
        hallWidth={widthPx}
        hallHeight={heightPx}
        ppm={ppm}
        gridStyle={gridStyle}
        gridSpacing={gridSpacing}
        zoom={zoom}
        geometry={hall.geometry}
        className={cn(
          "absolute top-0 left-0 z-10",
          !hall.geometry && "shadow-sm ring-1 ring-planner-hall/70",
          !hall.geometry && isHighlighted && "ring-2 ring-planner-selected"
        )}
      />

      {hall.geometry && (
        <HallOutline
          geometry={hall.geometry}
          size={hall.size}
          widthPx={widthPx}
          heightPx={heightPx}
          strokeWidth={isHighlighted ? 2 : 1}
          className={cn(
            "stroke-planner-hall/70",
            isHighlighted && "stroke-planner-selected"
          )}
        />
      )}

      {/* Hall-marked like the floor so empty-floor clicks resolve to the hall
          (deselect / context menu), also in the notches of a polygon hall. */}
      <div
        data-canvas-element-kind="hall"
        className="absolute top-0 left-0 z-10"
        style={{ width: widthPx, height: heightPx }}
      />

      {/* Entities sit directly in the hall's stacking context, not inside the
          layer above: a selected one has to rise over the label chip (z-20),
          which would otherwise cover its action buttons near the top. */}
      {tables.map((table) => (
        <DraggableTable
          key={table.id}
          table={table}
          guestsAssigned={guestsByTableId.get(table.id)?.length ?? 0}
          ppm={ppm}
          seatGuests={guestsByTableId.get(table.id) ?? []}
          showSeats={showSeats}
        />
      ))}
      {fixtures.map((fixture) => (
        <DraggableFixture key={fixture.id} fixture={fixture} ppm={ppm} />
      ))}

      {!isMobile && (
        <>
          <DimensionLabel
            orientation="horizontal"
            value={hall.size.width}
            top={-28}
            span={widthPx}
          />
          <DimensionLabel
            orientation="vertical"
            value={hall.size.height}
            left={-52}
            span={heightPx}
          />
        </>
      )}

      {/* Label chip: identifies the hall, opens its settings on click, and is
          the hall's drag handle when there is more than one hall - the grip
          icon signals that. data-no-pan keeps the canvas pan away. */}
      <button
        ref={setNodeRef}
        type="button"
        data-no-pan
        className={cn(
          "absolute top-1 left-1 z-20 flex max-w-[calc(100%-0.5rem)] items-center gap-1 rounded-md border bg-card/90 py-0.5 pr-2 text-xs font-medium text-foreground shadow-sm backdrop-blur-sm hover:bg-card",
          draggable
            ? "cursor-grab touch-none pl-1 active:cursor-grabbing"
            : "cursor-pointer pl-2"
        )}
        onClick={() => openHallEdit(hall.id)}
        {...(draggable ? { ...listeners, ...attributes } : {})}
      >
        {draggable && (
          <GripVerticalIcon className="size-3.5 shrink-0 text-muted-foreground" />
        )}
        <span className="truncate">{label}</span>
      </button>
    </div>
  )
}

// Memoized like DraggableTable: the parent re-renders every pan/zoom frame
// with referentially-stable props here.
export const HallView = memo(HallViewBase)
