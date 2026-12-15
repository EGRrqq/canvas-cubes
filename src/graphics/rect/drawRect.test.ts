import { describe, it, expect, vi, beforeEach } from "vitest";

import type { IBoundingRect } from "../types/geometry.types";
import type { IDrawRectangle } from "./rect.types";

import { drawRect } from "./drawRect";

describe("drawRect", () => {
  let mockCtx: CanvasRenderingContext2D;
  let setLineDashMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    setLineDashMock = vi.fn();
    mockCtx = {
      save: vi.fn(),
      restore: vi.fn(),
      beginPath: vi.fn(),
      rect: vi.fn(),
      fill: vi.fn(),
      stroke: vi.fn(),
      setLineDash: setLineDashMock,
      lineDashOffset: 0,
    } as unknown as CanvasRenderingContext2D;
  });

  it("возвращает объект с дефолтными стилями, если они не переданы", () => {
    const input: IBoundingRect = {
      x: 10,
      y: 10,
      w: 50,
      h: 50,
    };

    const result = drawRect(mockCtx, input);

    expect(result).toEqual({
      x: 10,
      y: 10,
      w: 50,
      h: 50,
      fillColor: "black",
      strokeColor: "black",
      drawMode: "fill",
      strokeWidth: 1,
      strokeLineDash: [],
      strokeLineDashOffset: 0,
    });
  });

  it("сохраняет переданные стили без изменений", () => {
    const input: IDrawRectangle = {
      x: 10,
      y: 10,
      w: 50,
      h: 50,
      fillColor: "red",
      drawMode: "stroke",
      strokeWidth: 3,
    };

    const result = drawRect(mockCtx, input);

    expect(result.fillColor).toBe("red");
    expect(result.drawMode).toBe("stroke");
    expect(result.strokeWidth).toBe(3);
    // проверяем что дефолт применился только к тому что не передали
    expect(result.strokeColor).toBe("black");
  });

  it("применяет пунктир обводки к контексту", () => {
    const input: IDrawRectangle = {
      x: 10,
      y: 10,
      w: 50,
      h: 50,
      drawMode: "stroke",
      strokeLineDash: [5, 5],
      strokeLineDashOffset: 2,
    };

    drawRect(mockCtx, input);

    expect(setLineDashMock).toHaveBeenCalledWith([5, 5]);
    expect(mockCtx.lineDashOffset).toBe(2);
  });
});
