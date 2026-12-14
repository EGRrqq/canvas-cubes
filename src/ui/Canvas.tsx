import { useRef } from "react";

import { rectsData } from "@/data/shapes";

import { CANVAS_BOUNDS } from "./canvas-contants";
import styles from "./canvas.module.css";
import { useCanvasRenderer } from "./useCanvasRenderer";
import { useMoveRect } from "./useMoveRect";

export default function Canvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { requestRender } = useCanvasRenderer({
    canvasRef,
    rectsData,
    canvasSize: { h: CANVAS_BOUNDS.h, w: CANVAS_BOUNDS.w },
  });
  const { onPointerDown, onPointerMove, onPointerUp } = useMoveRect(rectsData, CANVAS_BOUNDS);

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
