import type { I2dPoint, IBoundingRect } from "../types/geometry.types";
import type { IRectangle } from "./rect.types";

type TRectHitTest = (point: I2dPoint, rectBounds: IBoundingRect) => boolean;

/**
 * https://en.wikipedia.org/wiki/Hit-testing#Algorithm
 * чтобы узнать, что точка была внутри прямоугольника -
 * нужно сравнить диапазоны по каждой оси
 */
export const rectHitTest: TRectHitTest = (point, rectBounds) => {
  return (
    // по оси X: точка должная находится от левого края до правого
    point.x >= rectBounds.point.x &&
    point.x <= rectBounds.point.x + rectBounds.size.w &&
    // по оси Y: точка должная находится от верхнего края до нижнего
    point.y >= rectBounds.point.y &&
    point.y <= rectBounds.point.y + rectBounds.size.h
  );
};

type TGetRectAtPoint = (point: I2dPoint, rectsBoundsData: IRectangle[]) => IRectangle | undefined;
/** функция которая проверить попала ли точка в прямоугольник
 *
 * фигуры рендерятся от слева на право по очереди,
 * тот элемент который последний по индексу (если фигуры лежат друг на друге)
 * будет визуально верхним и нам нужен именно он, поэтому findLast
 */
export const getRectAtPoint: TGetRectAtPoint = (point, rectsBoundsData) =>
  rectsBoundsData.findLast((rect) => rectHitTest(point, rect));
