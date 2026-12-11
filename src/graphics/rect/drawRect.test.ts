// @vitest-environment happy-dom

import { describe, it, expect, vi, beforeEach } from "vitest";
import { drawRect } from "./drawRect";
import type { IBoundingRect } from "../types/geometry.types";

describe("drawRect", () => {
  let ctx: CanvasRenderingContext2D;

  let saveMock: ReturnType<typeof vi.fn>;
  let restoreMock: ReturnType<typeof vi.fn>;
  let beginPathMock: ReturnType<typeof vi.fn>;
  let rectMock: ReturnType<typeof vi.fn>;
  let fillMock: ReturnType<typeof vi.fn>;
  let strokeMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    saveMock = vi.fn();
    restoreMock = vi.fn();
    beginPathMock = vi.fn();
    rectMock = vi.fn();
    fillMock = vi.fn();
    strokeMock = vi.fn();

    ctx = {
      save: saveMock,
      restore: restoreMock,
      beginPath: beginPathMock,
      rect: rectMock,
      fill: fillMock,
      stroke: strokeMock,
      fillStyle: "",
      strokeStyle: "",
      lineWidth: 0,
    } as unknown as CanvasRenderingContext2D;
  });

  const boundingRect: IBoundingRect = {
    point: { x: 10, y: 20 },
    size: { w: 100, h: 50 },
  };

  it("рисует дефолтную заливку (fill), если style не передан", () => {
    drawRect(ctx, boundingRect);

    expect(ctx.fillStyle).toBe("black");
    expect(fillMock).toHaveBeenCalledTimes(1);
    expect(strokeMock).not.toHaveBeenCalled();
  });

  it("рисует только обводку (stroke) с кастомной толщиной", () => {
    drawRect(ctx, {
      ...boundingRect,
      drawMode: "stroke",
      strokeColor: "red",
      strokeWidth: 3,
    });

    expect(ctx.strokeStyle).toBe("red");
    expect(ctx.lineWidth).toBe(3);
    expect(strokeMock).toHaveBeenCalledTimes(1);
    expect(fillMock).not.toHaveBeenCalled();
  });

  it("рисует и заливку, и обводку (fillAndStroke)", () => {
    drawRect(ctx, {
      ...boundingRect,
      drawMode: "fillAndStroke",
      fillColor: "blue",
      strokeColor: "yellow",
    });

    expect(ctx.fillStyle).toBe("blue");
    expect(ctx.strokeStyle).toBe("yellow");
    expect(fillMock).toHaveBeenCalledTimes(1);
    expect(strokeMock).toHaveBeenCalledTimes(1);
  });

  it("передает правильные координаты в rect()", () => {
    drawRect(ctx, boundingRect);

    expect(rectMock).toHaveBeenCalledWith(10, 20, 100, 50);
  });

  it("изолирует контекст через save() и restore()", () => {
    drawRect(ctx, boundingRect);

    expect(saveMock).toHaveBeenCalledTimes(1);
    expect(restoreMock).toHaveBeenCalledTimes(1);

    // проверяем порядок: save был до fill, restore - после fill
    const saveOrder = saveMock.mock.invocationCallOrder[0];
    const fillOrder = fillMock.mock.invocationCallOrder[0];
    const restoreOrder = restoreMock.mock.invocationCallOrder[0];

    expect(saveOrder).toBeLessThan(fillOrder);
    expect(restoreOrder).toBeGreaterThan(fillOrder);
  });
});
