import { describe, it, expect } from "vitest";
import { createMoveTool } from "./moveTool";

describe("createMoveTool", () => {
  it("правильно вычисляет оффсет и двигает фигуру", () => {
    const tool = createMoveTool();
    const shapePoint = { x: 100, y: 100 };
    const clickPoint = { x: 120, y: 130 }; // Кликнули со смещением

    tool.onStart(clickPoint, shapePoint);

    // Двигаем мышь в (150, 150)
    const needsRender = tool.onMove({ x: 150, y: 150 }, shapePoint);

    expect(needsRender).toBe(true);
    // Оффсет был (20, 30). Фигура должна сдвинуться на (150-20, 150-30) = (130, 120)
    expect(shapePoint).toEqual({ x: 130, y: 120 });
  });

  it("не двигает фигуру, если onStart не был вызван", () => {
    const tool = createMoveTool();
    const shapePoint = { x: 100, y: 100 };

    const needsRender = tool.onMove({ x: 150, y: 150 }, shapePoint);

    expect(needsRender).toBe(false);
    expect(shapePoint).toEqual({ x: 100, y: 100 });
  });
});
