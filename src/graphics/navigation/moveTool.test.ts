import { describe, it, expect } from "vitest";

import { createMoveTool } from "./moveTool";

describe("createMoveTool", () => {
  it("возвращает null если движение не было инициировано", () => {
    const tool = createMoveTool();
    const result = tool.onMove({ x: 100, y: 100 }, { x: 0, y: 0 });
    expect(result).toBeNull();
  });

  it("возвращает новые координаты с учетом оффсета, не мутируя входную точку", () => {
    const tool = createMoveTool();
    const shapePoint = { x: 100, y: 100 };

    // кликнули со смещением на 20, 30
    tool.onStart({ x: 120, y: 130 }, shapePoint);

    const result = tool.onMove({ x: 150, y: 150 }, shapePoint);

    // 150 - 20 = 130, 150 - 30 = 120
    expect(result).toEqual({ x: 130, y: 120 });
    // исходная точка не изменилась
    expect(shapePoint).toEqual({ x: 100, y: 100 });
  });

  it("возвращает null после вызова onEnd", () => {
    const tool = createMoveTool();
    const shapePoint = { x: 100, y: 100 };

    tool.onStart({ x: 120, y: 130 }, shapePoint);
    tool.onEnd();

    expect(tool.onMove({ x: 150, y: 150 }, shapePoint)).toBeNull();
  });
});
