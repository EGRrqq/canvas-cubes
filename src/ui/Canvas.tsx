import { useRef, useState } from "react";

import type { IRectangle } from "@/graphics/rect/rect.types";
import type { I2dSize, IBoundingRect } from "@/graphics/types/geometry.types";

import { rectsData } from "@/data/shapes";

import styles from "./canvas.module.css";
import { useCanvasRenderer } from "./useCanvasRenderer";
import { useMoveRect } from "./useMoveRect";

const CANVAS_SIZE: I2dSize = Object.freeze({
  w: 800,
  h: 800,
});
const CANVAS_BOUNDS: IBoundingRect = Object.freeze({
  ...CANVAS_SIZE,
  x: 0,
  y: 0,
});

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

  const handleOnPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (onPointerMove(e)) requestRender();
  };

  return (
    <div className={styles["canvas-wrapper"]}>
      <canvas
        ref={canvasRef}
        height={CANVAS_BOUNDS.h}
        width={CANVAS_BOUNDS.w}
        onPointerDown={onPointerDown}
        onPointerMove={handleOnPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      ></canvas>
    </div>
  );
}
