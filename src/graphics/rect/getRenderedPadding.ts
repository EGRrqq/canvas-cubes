import type { IShapeStyle } from "./rect.types";

type TGetRenderedPadding = (
  drawMode: IShapeStyle["drawMode"],
  strokeWidth: IShapeStyle["strokeWidth"],
) => number;
/** вычисляем отступ для одной грани прямоугольника
 * так как полная площадь shape - это площадь заливки + ширина обводок (если есть)
 */
export const getRenderedPadding: TGetRenderedPadding = (drawMode, strokeWidth) => {
  if (drawMode === "fillAndStroke" || drawMode === "stroke") return strokeWidth / 2;

  return 0;
};
