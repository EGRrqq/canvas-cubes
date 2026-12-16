// @vitest-environment happy-dom

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

import { dprScale } from "./dprScale";

describe("dprScale", () => {
  let canvas: HTMLCanvasElement;
  let ctx: CanvasRenderingContext2D;
  let scaleMock: ReturnType<typeof vi.fn>;
  let dprSpy: ReturnType<typeof vi.spyOn>;

  const SCALE_SIZE_DEFAULT = Object.freeze({ w: 300, h: 300 });

  const DPR = 2;
  const W = 800;
  const H = 600;

  beforeEach(() => {
    canvas = document.createElement("canvas");
    scaleMock = vi.fn();
    ctx = { canvas, scale: scaleMock } as unknown as CanvasRenderingContext2D;
    dprSpy = vi.spyOn(window, "devicePixelRatio", "get").mockReturnValue(DPR);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("масштабирует реальный буфер канваса на DPR", () => {
    dprScale(ctx, { w: W, h: H });

    expect(canvas.width).toBe(W * DPR);
    expect(canvas.height).toBe(H * DPR);
  });

  it("ставит CSS-размеры без учёта DPR", () => {
    dprScale(ctx, { w: W, h: H });

    expect(canvas.style.width).toBe(`${W}px`);
    expect(canvas.style.height).toBe(`${H}px`);
  });

  it(`использует дефолт ${JSON.stringify(SCALE_SIZE_DEFAULT)}, если size не передан`, () => {
    dprScale(ctx);

    expect(canvas.width).toBe(SCALE_SIZE_DEFAULT.w * DPR);
    expect(canvas.height).toBe(SCALE_SIZE_DEFAULT.h * DPR);
    expect(canvas.style.width).toBe(`${SCALE_SIZE_DEFAULT.w}px`);
  });

  it.each([1, 1.5, 2, 3])("пересчитывает размеры и scale при DPR = %d", (dpr) => {
    dprSpy.mockReturnValue(dpr);

    dprScale(ctx, { w: W, h: H });

    expect(canvas.width).toBe(W * dpr);
    expect(canvas.height).toBe(H * dpr);
    expect(scaleMock).toHaveBeenCalledWith(dpr, dpr);
  });

  it("фолбэчится на DPR = 1, если devicePixelRatio не задан", () => {
    dprSpy.mockReturnValue(undefined as never);

    dprScale(ctx, { w: W, h: H });

    expect(canvas.width).toBe(W);
    expect(canvas.height).toBe(H);
    expect(scaleMock).toHaveBeenCalledWith(1, 1);
  });

  it("вызывает scale после установки размеров (иначе transform сбросится)", () => {
    const order: string[] = [];
    const localCanvas = document.createElement("canvas");
    const localCtx = {
      canvas: localCanvas,
      scale: vi.fn(() => order.push("scale")),
    } as unknown as CanvasRenderingContext2D;

    Object.defineProperty(localCanvas, "width", {
      configurable: true,
      get: () => 0,
      set: () => {
        order.push("width");
      },
    });

    dprScale(localCtx, { w: W, h: H });

    expect(order).toEqual(["width", "scale"]);
  });
});
