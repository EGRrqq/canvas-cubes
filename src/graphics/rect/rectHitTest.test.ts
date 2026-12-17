import { describe, it, expect } from "vitest";

import type { IBoundingRect } from "../types/geometry.types";
import type { IRectangle, IShapeStyle } from "./rect.types";

import { rectHitTest, getRectAtPoint } from "./rectHitTest";

describe("rectHitTest", () => {
  const rect: IBoundingRect = { x: 10, y: 10, w: 100, h: 50 };

  it("возвращает true внутри", () => {
    expect(rectHitTest({ x: 50, y: 30 }, rect)).toBe(true);
  });

  it("возвращает false снаружи", () => {
    expect(rectHitTest({ x: 5, y: 30 }, rect)).toBe(false);
    expect(rectHitTest({ x: 50, y: 70 }, rect)).toBe(false);
  });

  it("возвращает true на границе", () => {
    expect(rectHitTest({ x: 10, y: 10 }, rect)).toBe(true);
    expect(rectHitTest({ x: 110, y: 60 }, rect)).toBe(true);
  });
});

describe("getRectAtPoint", () => {
  const rectStyle: IShapeStyle = {
    drawMode: "fill",
    fillColor: "black",
    strokeColor: "black",
    strokeWidth: 1,
    strokeLineDash: [],
    strokeLineDashOffset: 0,
  };
  const rects: IRectangle[] = [
    { ...rectStyle, id: "1", type: "rectangle", x: 0, y: 0, w: 100, h: 100, groupId: null },
    { ...rectStyle, id: "2", type: "rectangle", x: 50, y: 50, w: 100, h: 100, groupId: null },
  ];

  it("находит фигуру в точке", () => {
    const result = getRectAtPoint({ x: 20, y: 20 }, rects);
    expect(result?.id).toBe("1");
  });

  it("возвращает верхнюю фигуру (findLast), если они пересекаются", () => {
    // Точка 60,60 попадает в оба прямоугольника.
    // Но прямоугольник "2" нарисован позже (второй в массиве), значит он сверху.
    const result = getRectAtPoint({ x: 60, y: 60 }, rects);
    expect(result?.id).toBe("2");
  });

  it("возвращает undefined, если кликнули в пустоту", () => {
    expect(getRectAtPoint({ x: 500, y: 500 }, rects)).toBeUndefined();
  });
});
