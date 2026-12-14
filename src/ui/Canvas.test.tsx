import { describe, it, expect, vi, beforeEach } from "vitest";
import { render } from "vitest-browser-react";

import Canvas from "./Canvas";

vi.mock("@/graphics/get2dCtx", () => ({ get2dCtx: vi.fn() }));
vi.mock("@/graphics/dprScale", () => ({ dprScale: vi.fn() }));

import { get2dCtx } from "@/graphics/get2dCtx";

describe("Canvas Component", () => {
  let mockCtx: CanvasRenderingContext2D;
  let clearRectMock: ReturnType<typeof vi.fn>;
  let canvas: HTMLCanvasElement;

  beforeEach(async () => {
    vi.clearAllMocks();

    clearRectMock = vi.fn();
    mockCtx = {
      clearRect: clearRectMock,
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
    vi.mocked(get2dCtx).mockReturnValue(mockCtx);

    const screen = await render(<Canvas />);
    canvas = screen.container.querySelector("canvas")!;
  });

  it("инициализирует контекст при монтировании", () => {
    expect(get2dCtx).toHaveBeenCalledWith(canvas);
    expect(clearRectMock).toHaveBeenCalled();
  });

  it("меняет курсор на pointer при наведении на фигуру", () => {
    // координаты первого куба (200, 200) + 10px чтобы точно попасть внутрь
    canvas.dispatchEvent(
      new PointerEvent("pointermove", {
        bubbles: true,
        clientX: 210,
        clientY: 210,
      }),
    );

    expect(canvas.style.cursor).toBe("pointer");
  });

  it("сбрасывает курсор, если мышь ушла с фигуры", () => {
    canvas.dispatchEvent(
      new PointerEvent("pointermove", { bubbles: true, clientX: 210, clientY: 210 }),
    );
    expect(canvas.style.cursor).toBe("pointer");

    // уводим в пустоту (10, 10)
    canvas.dispatchEvent(
      new PointerEvent("pointermove", { bubbles: true, clientX: 10, clientY: 10 }),
    );
    expect(canvas.style.cursor).toBe("default");
  });

  it("начинает перетаскивание и перерисовывает при pointerDown + pointerMove", async () => {
    // 1. кликаем по кубу (200, 200)
    canvas.dispatchEvent(
      new PointerEvent("pointerdown", {
        bubbles: true,
        button: 0,
        clientX: 210,
        clientY: 210,
        pointerId: 1,
      }),
    );
    expect(canvas.style.cursor).toBe("move");

    clearRectMock.mockClear();

    // 2. двигаем мышь (перетаскиваем)
    canvas.dispatchEvent(
      new PointerEvent("pointermove", {
        bubbles: true,
        clientX: 250,
        clientY: 250,
        pointerId: 1,
      }),
    );

    // 3. ЖДЕМ завершения requestAnimationFrame
    await vi.waitFor(() => {
      expect(clearRectMock).toHaveBeenCalled();
    });
  });
});
