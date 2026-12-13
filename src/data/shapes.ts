import type { IRectangle } from "@/graphics/rect/rect.types";

const rect1: IRectangle = {
  id: crypto.randomUUID(),
  type: "rectangle",
  point: { x: 150, y: 150 },
  size: { w: 200, h: 200 },
  drawMode: "fill",
  fillColor: "black",
  strokeColor: "black",
  strokeWidth: 1,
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
export const rectsData: IRectangle[] = [rect1, rect2];
