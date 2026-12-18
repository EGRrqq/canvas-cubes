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
  const initialRects = rectsData.map(({ x, y, fillColor, groupId }) => ({
    x,
    y,
    fillColor,
    groupId,
  }));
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
      rect.groupId = initialRects[index].groupId;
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

  it("объединяет кубики в группу при контакте и двигает их вместе", async () => {
    // rect2 ставим справа так, чтобы при движении rect1 вправо был контакт
    rectsData[1].x = 400;
    rectsData[1].y = 100;

    canvas.dispatchEvent(
      pointerEvent("pointerdown", { x: 110, y: 110 }, { button: 0, pointerId: 1 }),
    );
    clearRectMock.mockClear();
    canvas.dispatchEvent(pointerEvent("pointermove", { x: 250, y: 110 }, { pointerId: 1 }));

    await vi.waitFor(() => expect(clearRectMock).toHaveBeenCalled());

    // после контакта они должны попасть в одну группу
    expect(rectsData[0].groupId).toBeTruthy();
    expect(rectsData[1].groupId).toBe(rectsData[0].groupId);

    // и двигаться вместе с сохранением относительного смещения
    const relX = rectsData[1].x - rectsData[0].x;
    canvas.dispatchEvent(pointerEvent("pointermove", { x: 300, y: 110 }, { pointerId: 1 }));
    await vi.waitFor(() => expect(rectsData[0].x).toBeGreaterThan(200));
    expect(rectsData[1].x - rectsData[0].x).toBe(relX);
  });

  it("после merge в drag палитра сразу меняет цвет всей группы", async () => {
    // делаем merge во время drag
    rectsData[1].x = 400;
    rectsData[1].y = 100;

    canvas.dispatchEvent(
      pointerEvent("pointerdown", { x: 110, y: 110 }, { button: 0, pointerId: 1 }),
    );
    canvas.dispatchEvent(pointerEvent("pointermove", { x: 250, y: 110 }, { pointerId: 1 }));
    await vi.waitFor(() => expect(rectsData[0].groupId).toBeTruthy());
    canvas.dispatchEvent(pointerEvent("pointerup", { x: 250, y: 110 }, { pointerId: 1 }));

    // палитра уже видна (выбор был на pointerdown), клик должен покрасить оба rect
    const orangeButton = screen.container.querySelector(
      'button[aria-label="цвет оранжевый"]',
    ) as HTMLButtonElement;
    orangeButton.click();

    await vi.waitFor(() => {
      expect(rectsData[0].fillColor).toBe("#fdba74");
      expect(rectsData[1].fillColor).toBe("#fdba74");
    });
  });

  it("после merge в drag сразу появляется кнопка Разгруппировать", async () => {
    rectsData[1].x = 400;
    rectsData[1].y = 100;

    canvas.dispatchEvent(
      pointerEvent("pointerdown", { x: 110, y: 110 }, { button: 0, pointerId: 1 }),
    );
    canvas.dispatchEvent(pointerEvent("pointermove", { x: 250, y: 110 }, { pointerId: 1 }));
    await vi.waitFor(() => expect(rectsData[0].groupId).toBeTruthy());

    await vi.waitFor(() => {
      expect(screen.container.querySelector('button[aria-label="Разгруппировать"]')).not.toBeNull();
    });
  });

  it("показывает overlay по union bounds группы и active color только при общем цвете", async () => {
    rectsData[0].groupId = "g1";
    rectsData[1].groupId = "g1";
    rectsData[0].x = 100;
    rectsData[0].y = 100;
    rectsData[1].x = 400;
    rectsData[1].y = 250;
    rectsData[0].fillColor = "#d8b4fe";
    rectsData[1].fillColor = "#99f6e4";

    canvas.dispatchEvent(
      pointerEvent("pointerdown", { x: 110, y: 110 }, { button: 0, pointerId: 1 }),
    );

    await vi.waitFor(() => expect(overlaySpy).toHaveBeenCalled());
    const last = overlaySpy.mock.calls.at(-1)?.[0] as any;
    expect(last.rect).toEqual({ x: 100, y: 100, w: 500, h: 350 });

    const buttons = Array.from(screen.container.querySelectorAll("button")) as HTMLButtonElement[];
    expect(buttons.some((b) => b.getAttribute("aria-pressed") === "true")).toBe(false);

    // выравниваем цвет группы и проверяем, что active появится
    const purple = screen.container.querySelector(
      'button[aria-label="цвет фиолетовый"]',
    ) as HTMLButtonElement;
    purple.click();
    await vi.waitFor(() => {
      expect(rectsData[0].fillColor).toBe("#d8b4fe");
      expect(rectsData[1].fillColor).toBe("#d8b4fe");
      const btns = Array.from(screen.container.querySelectorAll("button")) as HTMLButtonElement[];
      const pressed = btns.find((b) => b.getAttribute("aria-pressed") === "true");
      expect(pressed?.getAttribute("aria-label")).toBe("цвет фиолетовый");
    });
  });

  it("магнитит к контакту при snapRadius > 0 (без полного доведения курсором)", async () => {
    // ставим rect2 так, чтобы зазор был в пределах SNAP_RADIUS (10), но курсор не доезжает до контакта
    // rect1.x старт 100, хотим финал около 198.5 (контакт), но двигаем курсор так, чтобы без snap было ~193
    rectsData[1].x = 400; // padded left 398.5
    rectsData[1].y = 100;

    canvas.dispatchEvent(
      pointerEvent("pointerdown", { x: 110, y: 110 }, { button: 0, pointerId: 1 }),
    ); // grab at 10px inside rect1
    clearRectMock.mockClear();
    // move cursor to x=203 => desired rect.x = 193 (gap ~5.5px), within snapRadius 10 => should snap to 198.5
    canvas.dispatchEvent(pointerEvent("pointermove", { x: 203, y: 110 }, { pointerId: 1 }));

    await vi.waitFor(() => expect(clearRectMock).toHaveBeenCalled());
    expect(rectsData[0].x).toBe(198.5);
    expect(rectsData[0].groupId).toBeTruthy();
    expect(rectsData[1].groupId).toBe(rectsData[0].groupId);
  });

  it("показывает кнопку Разгруппировать только для группы и ungroup разводит прямоугольники", async () => {
    rectsData[0].groupId = "g1";
    rectsData[1].groupId = "g1";
    rectsData[0].x = 100;
    rectsData[0].y = 100;
    rectsData[1].x = 120;
    rectsData[1].y = 120;

    canvas.dispatchEvent(
      pointerEvent("pointerdown", { x: 110, y: 110 }, { button: 0, pointerId: 1 }),
    );

    await vi.waitFor(() => {
      expect(screen.container.querySelector('button[aria-label="Разгруппировать"]')).not.toBeNull();
    });

    const ungroupBtn = screen.container.querySelector(
      'button[aria-label="Разгруппировать"]',
    ) as HTMLButtonElement;
    ungroupBtn.click();

    await vi.waitFor(() => {
      expect(rectsData[0].groupId).toBeNull();
      expect(rectsData[1].groupId).toBeNull();
    });

    await vi.waitFor(() => {
      const a = rectsData[0];
      const b = rectsData[1];
      expect(a.x).toBeGreaterThanOrEqual(0);
      expect(a.y).toBeGreaterThanOrEqual(0);
      expect(b.x).toBeGreaterThanOrEqual(0);
      expect(b.y).toBeGreaterThanOrEqual(0);
      expect(a.x + a.w).toBeLessThanOrEqual(800);
      expect(a.y + a.h).toBeLessThanOrEqual(800);
      expect(b.x + b.w).toBeLessThanOrEqual(800);
      expect(b.y + b.h).toBeLessThanOrEqual(800);

      const separated =
        a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y;
      expect(separated).toBe(true);
    });

    await vi.waitFor(() => {
      expect(screen.container.querySelector('button[aria-label="Разгруппировать"]')).toBeNull();
    });
  });
});
