import type { IRectangle, IShapes } from "@/graphics/shapes.types";

const rect1: IRectangle = {
  id: crypto.randomUUID(),
  type: "rectangle",
  point: { x: 150, y: 150 },
  size: { w: 200, h: 200 },
  drawMode: "fill",
};
const rect2: IRectangle = {
  id: crypto.randomUUID(),
  type: "rectangle",
  point: { x: 250, y: 150 },
  size: { w: 200, h: 200 },
  drawMode: "fillAndStroke",
  fillColor: "orange",
  strokeColor: "blue",
  strokeWidth: 3,
};

/** данные отрисованных прямоугольников на канвасе*/
export const shapesData: IShapes[] = [rect1, rect2];
