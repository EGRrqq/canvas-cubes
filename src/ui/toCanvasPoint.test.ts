// @vitest-environment happy-dom
import { describe, it, expect, vi } from "vitest";

import { toCanvasPoint } from "./toCanvasPoint";

describe("toCanvasPoint", () => {
  it("переводит координаты экрана в координаты канваса", () => {
    const canvas = document.createElement("canvas");

    // Мокаем рамку канваса (например, он сдвинут на 50px вправо и 100px вниз)
    vi.spyOn(canvas, "getBoundingClientRect").mockReturnValue({
      left: 50,
      top: 100,
    } as DOMRect);

    // Кликнули в координатах экрана (200, 250)
    const screenPoint = { x: 200, y: 250 };
    const result = toCanvasPoint(canvas, screenPoint);

    // Внутри канваса это должно быть (150, 150)
    expect(result).toEqual({ x: 150, y: 150 });
  });
});
