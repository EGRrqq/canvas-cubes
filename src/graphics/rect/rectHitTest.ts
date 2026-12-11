import type { I2dPoint, IBoundingRect } from "../types/geometry.types";
import type { IRectangle } from "./rect.types";

type TRectHitTest = (point: I2dPoint, rect: IBoundingRect) => boolean;

/**
 * https://en.wikipedia.org/wiki/Hit-testing#Algorithm
 * чтобы узнать, что точка была внутри прямоугольника -
 * нужно сравнить диапазоны по каждой оси
 */
export const rectHitTest: TRectHitTest = (point, rect) => {
  return (
    // по оси X: точка должная находится от левого края до правого
    point.x >= rect.point.x &&
    point.x <= rect.point.x + rect.size.w &&
    // по оси Y: точка должная находится от верхнего края до нижнего
    point.y >= rect.point.y &&
    point.y <= rect.point.y + rect.size.h
  );
};

type TGetRectAtPoint = (point: I2dPoint, rectsData: IRectangle[]) => IRectangle | undefined;
/** функция которая проверить попала ли точка в прямоугольник
 *
 * фигуры рендерятся от слева на право по очереди,
 * тот элемент который последний по индексу (если фигуры лежат друг на друге)
 * будет визуально верхним и нам нужен именно он, поэтому findLast
 */
export const getRectAtPoint: TGetRectAtPoint = (point, rectsData) =>
  rectsData.findLast((rect) => rectHitTest(point, rect));
