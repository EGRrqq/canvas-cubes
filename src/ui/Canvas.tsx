import { useRef, useState } from "react";

import type { IRectangle } from "@/graphics/rect/rect.types";
import type { IBoundingRect, I2dSize } from "@/graphics/types/geometry.types";

import { rectsData } from "@/data/shapes";
import { getCommonFillColor, getRectGroupMembers } from "@/graphics/rect/groupRects";

import styles from "./canvas.module.css";
import ColorPicker from "./ColorPicker";
import { useCanvasRenderer } from "./useCanvasRenderer";
import { useMoveRect } from "./useMoveRect";

const CANVAS_SIZE: I2dSize = Object.freeze({ w: 800, h: 800 });
const CANVAS_BOUNDS: IBoundingRect = Object.freeze({ ...CANVAS_SIZE, x: 0, y: 0 });
const SNAP_RADIUS = 10;

/** вынос метода изза предупреждения Cannot modify local variables after render completes*/
function setRectColor(rects: IRectangle[], color: string): void {
  for (const r of rects) r.fillColor = color;
}

export default function Canvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [selectedId, setSelectedId] = useState<IRectangle["id"] | null>(null);
  const [, setGroupVersion] = useState(0);

  const { requestRender } = useCanvasRenderer({
    canvasRef,
    rectsData,
    canvasSize: CANVAS_SIZE,
    selectedId,
  });

  const { onPointerDown, onPointerMove, onPointerUp } = useMoveRect({
    rects: rectsData,
    canvasBounds: CANVAS_BOUNDS,
    setSelectedId,
    snapRadius: SNAP_RADIUS,
    onGroupChange: () => setGroupVersion((v) => v + 1),
  });

  const selectedRect = selectedId ? (rectsData.find((r) => r.id === selectedId) ?? null) : null;
  const selectedMembers = selectedRect ? getRectGroupMembers(rectsData, selectedRect) : [];
  const activeColor = getCommonFillColor(selectedMembers);

  const handleColorChange = (color: string) => {
    if (selectedMembers.length === 0) return;
    setRectColor(selectedMembers, color);
    const currentRect = selectedId ? (rectsData.find((r) => r.id === selectedId) ?? null) : null;
    const currentMembers = currentRect ? getRectGroupMembers(rectsData, currentRect) : [];
    if (currentMembers.length === 0) return;
    setRectColor(currentMembers, color);
    // Цвет хранится в мутабельных данных rect; форсим re-render, чтобы controlled ColorPicker обновил active-состояние.
    setGroupVersion((v) => v + 1);
    requestRender();
  };

  const handleOnPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (onPointerMove(e)) requestRender();
  };

  return (
    <div className={styles["canvas-wrapper"]}>
      <canvas
        ref={canvasRef}
        height={CANVAS_SIZE.h}
        width={CANVAS_SIZE.w}
        onPointerDown={onPointerDown}
        onPointerMove={handleOnPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      />
      {selectedRect && <ColorPicker activeColor={activeColor} onChange={handleColorChange} />}
    </div>
  );
}
