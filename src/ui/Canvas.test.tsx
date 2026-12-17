import { describe, it, expect, vi, beforeEach } from "vitest";
import { render } from "vitest-browser-react";

import { rectsData } from "@/data/shapes";

import Canvas from "./Canvas";

vi.mock("./drawSelectionOverlay", async (importOriginal) => {
  const actual = await importOriginal<typeof import("./drawSelectionOverlay")>();
  return {
    ...actual,
    drawSelectionOverlay: vi.fn(actual.drawSelectionOverlay),
  };
});
vi.mock("@/graphics/get2dCtx", () => ({ get2dCtx: vi.fn() }));
vi.mock("@/graphics/dprScale", () => ({ dprScale: vi.fn() }));

import { get2dCtx } from "@/graphics/get2dCtx";

import { drawSelectionOverlay, SELECTION_DASH } from "./drawSelectionOverlay";

describe("Canvas компонент", () => {
  const initialRects = rectsData.map(({ x, y, fillColor }) => ({ x, y, fillColor }));
  const overlaySpy = vi.mocked(drawSelectionOverlay);

  let mockCtx: CanvasRenderingContext2D;
  let clearRectMock: ReturnType<typeof vi.fn>;
  let setLineDashMock: ReturnType<typeof vi.fn>;
  let canvas: HTMLCanvasElement;
  let screen: Awaited<ReturnType<typeof render>>;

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
      rect.x = initialRects[index].x;
      rect.y = initialRects[index].y;
      rect.fillColor = initialRects[index].fillColor;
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

    screen = await render(<Canvas />);
    canvas = screen.container.querySelector("canvas")!;
  });

  it("инициализирует контекст при монтировании", () => {
    expect(get2dCtx).toHaveBeenCalledWith(canvas);
    expect(clearRectMock).toHaveBeenCalled();
  });

  it("показывает выделение после клика по куб", async () => {
    canvas.dispatchEvent(
      pointerEvent("pointerdown", { x: 210, y: 210 }, { button: 0, pointerId: 1 }),
    );

    await vi.waitFor(() => {
      expect(overlaySpy).toHaveBeenCalled();
    });
    expect(setLineDashMock).toHaveBeenCalledWith(SELECTION_DASH);
  });

  it("анимирует пунктир выделения (marching ants)", async () => {
    canvas.dispatchEvent(
      pointerEvent("pointerdown", { x: 210, y: 210 }, { button: 0, pointerId: 1 }),
    );

    await vi.waitFor(() => {
      const offsets = overlaySpy.mock.calls.map(([arg]) => arg.strokeLineDashOffset ?? 0);
      expect(Math.max(...offsets)).toBeGreaterThan(0);
    });
  });

  it("не показывает выделение при клике в пустоту", () => {
    canvas.dispatchEvent(
      pointerEvent("pointerdown", { x: 10, y: 10 }, { button: 0, pointerId: 1 }),
    );

    expect(overlaySpy).not.toHaveBeenCalled();
  });

  it("снимает выделение при клике в пустоту", async () => {
    // выделяем куб
    canvas.dispatchEvent(
      pointerEvent("pointerdown", { x: 210, y: 210 }, { button: 0, pointerId: 1 }),
    );
    await vi.waitFor(() => expect(overlaySpy).toHaveBeenCalled());
    canvas.dispatchEvent(pointerEvent("pointerup", { x: 210, y: 210 }, { pointerId: 1 }));

    // чистим историю вызовов
    overlaySpy.mockClear();
    clearRectMock.mockClear();

    // клик в пустоту → деселект
    canvas.dispatchEvent(
      pointerEvent("pointerdown", { x: 10, y: 10 }, { button: 0, pointerId: 1 }),
    );

    await vi.waitFor(() => expect(clearRectMock).toHaveBeenCalled());
    expect(overlaySpy).not.toHaveBeenCalled();
  });

  it("меняет курсор на pointer при наведении на фигуру", () => {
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

    await vi.waitFor(() => expect(clearRectMock).toHaveBeenCalled());
  });

  it("удерживает куб в границах площадки при перетаскивании", async () => {
    // изолируем от коллизий с rect2: этот тест проверяет только bounds канваса
    rectsData[1].x = 0;
    rectsData[1].y = 600;

    canvas.dispatchEvent(
      pointerEvent("pointerdown", { x: 210, y: 210 }, { button: 0, pointerId: 1 }),
    );
    clearRectMock.mockClear();

    canvas.dispatchEvent(pointerEvent("pointermove", { x: 1000, y: 1000 }, { pointerId: 1 }));

    await vi.waitFor(() => expect(clearRectMock).toHaveBeenCalled());

    expect(rectsData[0].x).toBe(600);
    expect(rectsData[0].y).toBe(600);
  });

  it("показывает палитру после выбора кубика", async () => {
    expect(screen.container.querySelector("button")).toBeNull();

    canvas.dispatchEvent(
      pointerEvent("pointerdown", { x: 210, y: 210 }, { button: 0, pointerId: 1 }),
    );

    await vi.waitFor(() => {
      expect(screen.container.querySelector("button")).not.toBeNull();
    });
  });

  it("меняет цвет выбранного кубика при клике на палитре", async () => {
    canvas.dispatchEvent(
      pointerEvent("pointerdown", { x: 210, y: 210 }, { button: 0, pointerId: 1 }),
    );

    await vi.waitFor(() => {
      expect(screen.container.querySelector("button")).not.toBeNull();
    });

    const orangeButton = screen.container.querySelector(
      'button[aria-label="цвет оранжевый"]',
    ) as HTMLButtonElement;
    orangeButton.click();

    await vi.waitFor(() => {
      expect(rectsData[0].fillColor).toBe("#fdba74");
    });
  });

  it("останавливается перед другим кубиком при перетаскивании (коллизия)", async () => {
    // rect1 (fill, 100x100 200x200) тащим вправо к rect2.
    // rect2 сдвигаем на x=400,y=200 (Y-перекрытие есть). rect2 fillAndStroke strokeWidth=3 =>
    // визуальный padded-left = 400 - 1.5 = 398.5, значит rect1 должен остановиться на x = 198.5.
    rectsData[1].x = 400;
    rectsData[1].y = 200;

    const startX = rectsData[0].x;

    canvas.dispatchEvent(
      pointerEvent("pointerdown", { x: 110, y: 110 }, { button: 0, pointerId: 1 }),
    );
    clearRectMock.mockClear();

    canvas.dispatchEvent(pointerEvent("pointermove", { x: 500, y: 110 }, { pointerId: 1 }));

    await vi.waitFor(() => expect(clearRectMock).toHaveBeenCalled());

    // Движение реально произошло, но упёрлось в obstacle (не доехало до курсора и не проехало сквозь).
    expect(rectsData[0].x).toBeGreaterThan(startX);
    expect(rectsData[0].x).toBe(198.5);
    expect(rectsData[0].y).toBe(100);
  });
});
