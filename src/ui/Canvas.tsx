import { useLayoutEffect, useRef } from "react";
import styles from "./canvas.module.css";
import { dprScale } from "@/graphics/dprScale";
import { get2dCtx } from "@/graphics/get2dCtx";
import { CANVAS_SIZE } from "./canvas-contants";
import { drawRect } from "@/graphics/draws/drawRect";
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
