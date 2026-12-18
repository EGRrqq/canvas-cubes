import { useReducer, useRef, useState } from "react";

import type { IRectangle } from "@/graphics/rect/rect.types";
import type { IBoundingRect, I2dSize } from "@/graphics/types/geometry.types";

import { rectsData } from "@/data/shapes";
import { getCommonFillColor, getRectGroupMembers } from "@/graphics/rect/groupRects";

import styles from "./canvas.module.css";
import ColorPicker from "./ColorPicker";
import UngroupButton from "./UngroupButton";
import { useCanvasRenderer } from "./useCanvasRenderer";
import { useMoveRect } from "./useMoveRect";
import { useUngroupRects } from "./useUngroupRects";

const CANVAS_SIZE: I2dSize = Object.freeze({ w: 800, h: 800 });
const CANVAS_BOUNDS: IBoundingRect = Object.freeze({ ...CANVAS_SIZE, x: 0, y: 0 });
const SNAP_RADIUS = 10;

/** вынос метода изза предупреждения Cannot modify local variables after render completes */
function setRectColor(rects: IRectangle[], color: string): void {
  for (const r of rects) r.fillColor = color;
}

interface ISelectionUi {
  activeColor: string | null;
  canUngroup: boolean;
}

/** ui значения вычисляются из мутабельных rectsData вне компонента и вне react compiler */
function computeSelectionUi(rectId: IRectangle["id"] | null): ISelectionUi {
  const rect = rectId ? (rectsData.find((r) => r.id === rectId) ?? null) : null;
  const members = rect ? getRectGroupMembers(rectsData, rect) : [];
  return {
    activeColor: getCommonFillColor(members),
    canUngroup: !!rect?.groupId && members.length > 1,
  };
}

export default function Canvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [selectedId, setSelectedId] = useState<IRectangle["id"] | null>(null);

  // bumpGroupVersion форсит rerender, чтобы canvas/оверлей прочитали свежие данные
  const [, bumpGroupVersion] = useReducer((n: number) => n + 1, 0);

  // ui состояние хранится явно: обновляется в момент мутации, а не вычисляется в render
  const [activeColor, setActiveColor] = useState<string | null>(null);
  const [canUngroup, setCanUngroup] = useState(false);
  const selectedIdRef = useRef<IRectangle["id"] | null>(null);

  const syncSelectionUi = (rectId: IRectangle["id"] | null) => {
    const ui = computeSelectionUi(rectId);
    setActiveColor(ui.activeColor);
    setCanUngroup(ui.canUngroup);
  };

  const handleSetSelectedId = (id: IRectangle["id"] | null) => {
    selectedIdRef.current = id;
    setSelectedId(id);
    syncSelectionUi(id);
  };

  const { requestRender } = useCanvasRenderer({
    canvasRef,
    rectsData,
    canvasSize: CANVAS_SIZE,
    selectedId,
  });

  const { onPointerDown, onPointerMove, onPointerUp } = useMoveRect({
    rects: rectsData,
    canvasBounds: CANVAS_BOUNDS,
    setSelectedId: handleSetSelectedId,
    snapRadius: SNAP_RADIUS,
    onGroupChange: () => {
      // merge мутирует groupId в rectsData -> сразу обновляем UI-состояние.
      bumpGroupVersion();
      syncSelectionUi(selectedIdRef.current);
    },
  });

  const selectedRect = selectedId ? (rectsData.find((r) => r.id === selectedId) ?? null) : null;

  const { isUngroupAnimating, ungroupSelected } = useUngroupRects({
    rects: rectsData,
    bounds: CANVAS_BOUNDS,
    snapRadius: SNAP_RADIUS,
    requestRender,
    bumpGroupVersion,
  });

  const handleColorChange = (color: string) => {
    setActiveColor(color);

    const currentRect = selectedIdRef.current
      ? (rectsData.find((r) => r.id === selectedIdRef.current) ?? null)
      : null;
    const currentMembers = currentRect ? getRectGroupMembers(rectsData, currentRect) : [];
    if (currentMembers.length === 0) return;
    setRectColor(currentMembers, color);
    bumpGroupVersion();
    requestRender();
  };

  const handleOnPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (isUngroupAnimating) return;
    const moved = onPointerMove(e);
    if (!moved) return;
    requestRender();
    syncSelectionUi(selectedIdRef.current);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (isUngroupAnimating) return;
    onPointerDown(e);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (isUngroupAnimating) return;
    onPointerUp(e);
    syncSelectionUi(selectedIdRef.current);
  };

  const handleUngroup = () => {
    ungroupSelected(selectedRect);
    setCanUngroup(false);
    syncSelectionUi(selectedIdRef.current);
  };

  return (
    <div className={styles["canvas-wrapper"]}>
      <canvas
        ref={canvasRef}
        height={CANVAS_SIZE.h}
        width={CANVAS_SIZE.w}
        onPointerDown={handlePointerDown}
        onPointerMove={handleOnPointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      />
      {selectedRect && (
        <div className={styles["rects-controller"]}>
          <ColorPicker activeColor={activeColor} onChange={handleColorChange} />
          {canUngroup && <UngroupButton onClick={handleUngroup} disabled={isUngroupAnimating} />}
        </div>
      )}
    </div>
  );
}
