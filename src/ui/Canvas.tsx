import { useRef } from "react";
import styles from "./canvas.module.css";
import { CANVAS_SIZE } from "./canvas-contants";
import { useCanvasRenderer } from "./useCanvasRenderer";
import { rectsData } from "@/data/shapes";
import { useMoveRect } from "./useMoveRect";

export default function Canvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { requestRender } = useCanvasRenderer(canvasRef, rectsData, CANVAS_SIZE);
  const { onPointerDown, onPointerMove, onPointerUp } = useMoveRect(rectsData);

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
      ></canvas>
    </div>
  );
}
