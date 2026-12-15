import { describe, it, expect, vi, beforeEach } from "vitest";
import { render } from "vitest-browser-react";

import { rectsData } from "@/data/shapes";

import Canvas from "./Canvas";
import { SELECTION_DASH } from "./drawSelectionOverlay";

vi.mock("@/graphics/get2dCtx", () => ({ get2dCtx: vi.fn() }));
vi.mock("@/graphics/dprScale", () => ({ dprScale: vi.fn() }));

import { get2dCtx } from "@/graphics/get2dCtx";

describe("Canvas компонент", () => {
  const initialPositions = rectsData.map(({ x, y }) => ({ x, y }));

  let mockCtx: CanvasRenderingContext2D;
  let clearRectMock: ReturnType<typeof vi.fn>;
  let setLineDashMock: ReturnType<typeof vi.fn>;
  let canvas: HTMLCanvasElement;

  const pointerEvent = (type: string, point: { x: number; y: number }, init?: PointerEventInit) => {
    const box = canvas.getBoundingClientRect();
    return new PointerEvent(type, {
      bubbles: true,
      clientX: box.left + point.x,
      clientY: box.top + point.y,
      ...init,
    });
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    rectsData.forEach((rect, index) => {
      rect.x = initialPositions[index].x;
      rect.y = initialPositions[index].y;
    });

    clearRectMock = vi.fn();
    setLineDashMock = vi.fn();
    mockCtx = {
      clearRect: clearRectMock,
      save: vi.fn(),
      restore: vi.fn(),
      beginPath: vi.fn(),
      rect: vi.fn(),
      fill: vi.fn(),
      stroke: vi.fn(),
      setLineDash: setLineDashMock,
      fillStyle: "",
      strokeStyle: "",
      lineWidth: 0,
      lineDashOffset: 0,
    } as unknown as CanvasRenderingContext2D;
    vi.mocked(get2dCtx).mockReturnValue(mockCtx);

    const screen = await render(<Canvas />);
    canvas = screen.container.querySelector("canvas")!;
  });

  it("инициализирует контекст при монтировании", () => {
    expect(get2dCtx).toHaveBeenCalledWith(canvas);
    expect(clearRectMock).toHaveBeenCalled();
  });

  it("показывает выделение после клика по кубику", async () => {
    canvas.dispatchEvent(
      pointerEvent("pointerdown", { x: 210, y: 210 }, { button: 0, pointerId: 1 }),
    );

    await vi.waitFor(() => {
      expect(setLineDashMock).toHaveBeenCalledWith(SELECTION_DASH);
    });
  });

  it("не показывает выделение при клике в пустоту", async () => {
    canvas.dispatchEvent(
      pointerEvent("pointerdown", { x: 10, y: 10 }, { button: 0, pointerId: 1 }),
    );

    await vi.waitFor(() => {
      expect(clearRectMock).toHaveBeenCalled();
    });
    expect(setLineDashMock).not.toHaveBeenCalledWith(SELECTION_DASH);
  });

  it("меняет курсор на pointer при наведении на фигуру", () => {
    // точка внутри первого куба
    canvas.dispatchEvent(pointerEvent("pointermove", { x: 210, y: 210 }));

    expect(canvas.style.cursor).toBe("pointer");
  });

  it("сбрасывает курсор, если мышь ушла с фигуры", () => {
    canvas.dispatchEvent(pointerEvent("pointermove", { x: 210, y: 210 }));
    expect(canvas.style.cursor).toBe("pointer");

    // уводим в пустоту (10, 10)
    canvas.dispatchEvent(pointerEvent("pointermove", { x: 10, y: 10 }));
    expect(canvas.style.cursor).toBe("default");
  });

  it("начинает перетаскивание и перерисовывает при pointerDown + pointerMove", async () => {
    canvas.dispatchEvent(
      pointerEvent("pointerdown", { x: 210, y: 210 }, { button: 0, pointerId: 1 }),
    );
    expect(canvas.style.cursor).toBe("move");

    clearRectMock.mockClear();

    canvas.dispatchEvent(pointerEvent("pointermove", { x: 250, y: 250 }, { pointerId: 1 }));

    await vi.waitFor(() => {
      expect(clearRectMock).toHaveBeenCalled();
    });
  });

  it("удерживает кубик в границах площадки при перетаскивании", async () => {
    canvas.dispatchEvent(
      pointerEvent("pointerdown", { x: 210, y: 210 }, { button: 0, pointerId: 1 }),
    );
    clearRectMock.mockClear();

    canvas.dispatchEvent(pointerEvent("pointermove", { x: 1000, y: 1000 }, { pointerId: 1 }));

    await vi.waitFor(() => {
      expect(clearRectMock).toHaveBeenCalled();
    });

    expect(rectsData[0].x).toBe(600);
    expect(rectsData[0].y).toBe(600);
  });
});
