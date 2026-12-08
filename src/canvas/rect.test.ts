// @vitest-environment happy-dom

import { describe, it, expect, vi, beforeEach } from "vitest";
import { drawRect, type I2dRect } from "./rect";

describe("drawRect", () => {
  let ctx: CanvasRenderingContext2D;

  beforeEach(() => {
    ctx = {
      save: vi.fn(),
      restore: vi.fn(),
      beginPath: vi.fn(),
      rect: vi.fn(),
      fill: vi.fn(),
      stroke: vi.fn(),
      fillStyle: "",
      strokeStyle: "",
      lineWidth: 0,
    } as unknown as CanvasRenderingContext2D;
  });

  const baseRect: I2dRect = {
    point: { x: 10, y: 20 },
    size: { w: 100, h: 50 },
  };

  it("рисует дефолтную заливку (fill), если style не передан", () => {
    drawRect(ctx, baseRect);

    expect(ctx.fillStyle).toBe("black");
    expect(ctx.fill).toHaveBeenCalledTimes(1);
    expect(ctx.stroke).not.toHaveBeenCalled();
  });

  it("рисует только обводку (stroke) с кастомной толщиной", () => {
    drawRect(ctx, {
      ...baseRect,
      style: "stroke",
      strokeColor: "red",
      strokeWidth: 3,
    });

    expect(ctx.strokeStyle).toBe("red");
    expect(ctx.lineWidth).toBe(3);
    expect(ctx.stroke).toHaveBeenCalledTimes(1);
    expect(ctx.fill).not.toHaveBeenCalled();
  });

  it("рисует и заливку, и обводку (fillAndStroke)", () => {
    drawRect(ctx, {
      ...baseRect,
      style: "fillAndStroke",
      fillColor: "blue",
      strokeColor: "yellow",
    });

    expect(ctx.fillStyle).toBe("blue");
    expect(ctx.strokeStyle).toBe("yellow");
    expect(ctx.fill).toHaveBeenCalledTimes(1);
    expect(ctx.stroke).toHaveBeenCalledTimes(1);
  });

  it("передает правильные координаты в rect()", () => {
    drawRect(ctx, baseRect);

    expect(ctx.rect).toHaveBeenCalledWith(10, 20, 100, 50);
  });

  it("изолирует контекст через save() и restore()", () => {
    drawRect(ctx, baseRect);

    expect(ctx.save).toHaveBeenCalledTimes(1);
    expect(ctx.restore).toHaveBeenCalledTimes(1);

    // проверяем порядок: save был до beginPath, restore - после fill
    const saveOrder = vi.mocked(ctx.save).mock.invocationCallOrder[0];
    const fillOrder = vi.mocked(ctx.fill).mock.invocationCallOrder[0];
    const restoreOrder = vi.mocked(ctx.restore).mock.invocationCallOrder[0];

    expect(saveOrder).toBeLessThan(fillOrder);
    expect(restoreOrder).toBeGreaterThan(fillOrder);
  });
});
