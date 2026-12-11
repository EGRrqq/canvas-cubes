import type { I2dPoint } from "@/graphics/types/geometry.types";

type TGetCanvasPosition = (canvasEl: HTMLCanvasElement, point: I2dPoint) => I2dPoint;

/** вычислить позицию точки внутри канваса */
export const toCanvasPoint: TGetCanvasPosition = (canvasEl, point) => {
  const boundedCanvas = canvasEl.getBoundingClientRect();
  return { x: point.x - boundedCanvas.left, y: point.y - boundedCanvas.top };
};
