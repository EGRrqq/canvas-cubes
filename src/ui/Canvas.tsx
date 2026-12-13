import { useRef } from "react";
import styles from "./canvas.module.css";
import { CANVAS_BOUNDS } from "./canvas-contants";
import { useCanvasRenderer } from "./useCanvasRenderer";
import { rectsData } from "@/data/shapes";
import { useMoveRect } from "./useMoveRect";

export default function Canvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { requestRender } = useCanvasRenderer({
    canvasRef,
    rectsData,
    canvasSize: CANVAS_BOUNDS.size,
  });
  const { onPointerDown, onPointerMove, onPointerUp } = useMoveRect(rectsData, CANVAS_BOUNDS);

  const handleOnPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (onPointerMove(e)) requestRender();
  };

  return (
    <div className={styles["canvas-wrapper"]}>
      <canvas
        ref={canvasRef}
        height={CANVAS_BOUNDS.size.h}
        width={CANVAS_BOUNDS.size.w}
        onPointerDown={onPointerDown}
        onPointerMove={handleOnPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      ></canvas>
    </div>
  );
}
