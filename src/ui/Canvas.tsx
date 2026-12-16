import { useRef, useState } from "react";

import type { IRectangle } from "@/graphics/rect/rect.types";
import type { IBoundingRect, I2dSize } from "@/graphics/types/geometry.types";

import { rectsData } from "@/data/shapes";

import styles from "./canvas.module.css";
import ColorPicker from "./ColorPicker";
import { useCanvasRenderer } from "./useCanvasRenderer";
import { useMoveRect } from "./useMoveRect";

const CANVAS_SIZE: I2dSize = { w: 800, h: 800 };
const CANVAS_BOUNDS: IBoundingRect = { ...CANVAS_SIZE, x: 0, y: 0 };

/** вынос метода изза предупреждения Cannot modify local variables after render completes*/
function setRectColor(rect: IRectangle, color: string): void {
  rect.fillColor = color;
}

export default function Canvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [selectedId, setSelectedId] = useState<IRectangle["id"] | null>(null);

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
  });

  const selectedRect = selectedId ? (rectsData.find((r) => r.id === selectedId) ?? null) : null;

  const handleColorChange = (color: string) => {
    if (!selectedRect) return;
    setRectColor(selectedRect, color);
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
      {selectedRect && (
        <ColorPicker
          key={selectedRect.id}
          selectedRect={selectedRect}
          onChange={handleColorChange}
        />
      )}
    </div>
  );
}
