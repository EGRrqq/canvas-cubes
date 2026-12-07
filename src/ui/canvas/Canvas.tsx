import { useLayoutEffect, useRef } from "react";
import styles from "./canvas.module.css";
import { dprScale } from "@/canvas/scale";
import { get2dCtx } from "@/canvas/ctx";
import { CANVAS_SIZE } from "./canvas-contants";

export default function Canvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = get2dCtx(canvas);
    dprScale(ctx, CANVAS_SIZE);
  }, []);

  return (
    <div className={styles["canvas-wrapper"]}>
      <canvas ref={canvasRef}></canvas>
    </div>
  );
}
