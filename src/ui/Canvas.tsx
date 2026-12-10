import { useLayoutEffect, useRef } from "react";
import styles from "./canvas.module.css";
import { dprScale } from "@/engine/scale";
import { get2dCtx } from "@/engine/ctx";
import { CANVAS_SIZE } from "./canvas-contants";
import { drawRect } from "@/engine/rect";
import { shapesData } from "@/data/shapes";

export default function Canvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = get2dCtx(canvas);
    dprScale(ctx, CANVAS_SIZE);

    for (const rect of shapesData) drawRect(ctx, rect);
  }, []);

  return (
    <div className={styles["canvas-wrapper"]}>
      <canvas ref={canvasRef}></canvas>
    </div>
  );
}
