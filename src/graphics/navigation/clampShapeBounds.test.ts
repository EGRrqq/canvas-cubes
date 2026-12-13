import { describe, it, expect } from "vitest";
import { clampShapeBounds } from "./clampShapeBounds";

describe("clampShapeBounds", () => {
  const targetBounds = { point: { x: 0, y: 0 }, size: { w: 800, h: 800 } };
  const shapeSize = { w: 100, h: 50 };

  it("не меняет точку если она внутри границ", () => {
    const result = clampShapeBounds({
      targetBounds,
      movedPoint: { x: 200, y: 200 },
      shapeSize,
    });
    expect(result).toEqual({ x: 200, y: 200 });
  });

  it("прижимает к верхнему левому углу", () => {
    const result = clampShapeBounds({
      targetBounds,
      movedPoint: { x: -50, y: -50 },
      shapeSize,
    });
    expect(result).toEqual({ x: 0, y: 0 });
  });

  it("прижимает к правому нижнему краю", () => {
    const result = clampShapeBounds({
      targetBounds,
      movedPoint: { x: 900, y: 900 },
      shapeSize,
    });
    // 800 - 100 = 700 по x, 800 - 50 = 750 по y
    expect(result).toEqual({ x: 700, y: 750 });
  });
});
