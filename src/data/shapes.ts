import type { IRectangle } from "@/graphics/rect/rect.types";

const rect1: IRectangle = {
  id: crypto.randomUUID(),
  type: "rectangle",
  x: 100,
  y: 100,
  w: 200,
  h: 200,
  drawMode: "fill",
  fillColor: "black",
  strokeColor: "black",
  strokeWidth: 1,
  strokeLineDash: [],
  strokeLineDashOffset: 0,
  groupId: null,
};
Object.defineProperty(rect1, "id", { writable: false, configurable: true });
Object.defineProperty(rect1, "type", { writable: false, configurable: true });

const rect2: IRectangle = {
  id: crypto.randomUUID(),
  type: "rectangle",
  x: 350,
  y: 250,
  w: 200,
  h: 200,
  drawMode: "fillAndStroke",
  fillColor: "orange",
  strokeColor: "salmon",
  strokeWidth: 3,
  strokeLineDash: [],
  strokeLineDashOffset: 0,
  groupId: null,
};
Object.defineProperty(rect2, "id", { writable: false, configurable: true });
Object.defineProperty(rect2, "type", { writable: false, configurable: true });
/** данные отрисованных прямоугольников на канвасе*/
export const rectsData: IRectangle[] = [rect1, rect2];
