import { describe, it, expect, vi, beforeEach } from "vitest";

import type { IRectangle, IShapeStyle } from "@/graphics/rect/rect.types";

import { drawSelectionOverlay, SELECTION_DASH } from "./drawSelectionOverlay";

describe("drawSelectionOverlay", () => {
  const rectStyle: IShapeStyle = {
    drawMode: "fill",
    fillColor: "black",
    strokeColor: "black",
    strokeWidth: 1,
    strokeLineDash: [],
    strokeLineDashOffset: 0,
  };
  const rect: IRectangle = {
    ...rectStyle,
    id: "1",
    type: "rectangle",
    x: 10,
    y: 20,
    w: 100,
    h: 50,
    groupId: null,
  };

  let mockCtx: CanvasRenderingContext2D;
  let rectMock: ReturnType<typeof vi.fn>;
  let fillMock: ReturnType<typeof vi.fn>;
  let strokeMock: ReturnType<typeof vi.fn>;
  let setLineDashMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    rectMock = vi.fn();
    fillMock = vi.fn();
    strokeMock = vi.fn();
    setLineDashMock = vi.fn();

    mockCtx = {
      save: vi.fn(),
      restore: vi.fn(),
      beginPath: vi.fn(),
      rect: rectMock,
      fill: fillMock,
      stroke: strokeMock,
      setLineDash: setLineDashMock,
      strokeStyle: "",
      lineWidth: 0,
      lineDashOffset: 0,
    } as unknown as CanvasRenderingContext2D;
  });

  it("рисует контур с отступом вокруг фигуры", () => {
    drawSelectionOverlay({ ctx: mockCtx, rect });

    expect(rectMock).toHaveBeenCalledWith(6, 16, 108, 58);
  });

  it("использует пунктир синего цвета и не заливает фигуру", () => {
    drawSelectionOverlay({ ctx: mockCtx, rect, strokeLineDashOffset: 3 });

    expect(mockCtx.strokeStyle).toBe("blue");
    expect(mockCtx.lineWidth).toBe(3);
    expect(setLineDashMock).toHaveBeenCalledWith(SELECTION_DASH);
    expect(mockCtx.lineDashOffset).toBe(3);
    expect(fillMock).not.toHaveBeenCalled();
    expect(strokeMock).toHaveBeenCalledTimes(1);
  });

  it("не мутирует исходный объект фигуры", () => {
    const snapshot = { ...rect };
    drawSelectionOverlay({ ctx: mockCtx, rect });
    expect(rect).toEqual(snapshot);
  });
});
