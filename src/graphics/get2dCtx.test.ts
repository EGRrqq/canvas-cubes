// @vitest-environment happy-dom

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

import { get2dCtx } from "./get2dCtx";

describe("get2dCtx", () => {
  let canvas: HTMLCanvasElement;
  let getContext: ReturnType<typeof vi.spyOn>;

  const NON_2D_PROBE = Object.freeze(["bitmaprenderer", "webgl", "webgl2", "webgpu"] as const);

  beforeEach(() => {
    canvas = document.createElement("canvas");
    getContext = vi.spyOn(canvas, "getContext");
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("возвращает 2d-контекст, если он доступен", () => {
    const ctx = {} as CanvasRenderingContext2D;
    getContext.mockReturnValue(ctx as never);

    expect(get2dCtx(canvas)).toBe(ctx);
  });

  it("передаёт настройки ctxSettings в getContext", () => {
    getContext.mockReturnValue({} as never);
    const settings = { alpha: false, willReadFrequently: true };

    get2dCtx(canvas, settings);

    expect(getContext).toHaveBeenCalledWith("2d", settings);
  });

  it("по умолчанию использует пустой объект настроек", () => {
    getContext.mockReturnValue({} as never);

    get2dCtx(canvas);

    expect(getContext).toHaveBeenCalledWith("2d", {});
  });

  it("не проверяет другие типы контекста, если 2d получен успешно", () => {
    getContext.mockReturnValue({} as never);

    get2dCtx(canvas);

    expect(getContext).toHaveBeenCalledTimes(1);
    expect(getContext).toHaveBeenCalledWith("2d", expect.anything());
  });

  const diffContextErrMsg = "использует контекст";
  it.each(NON_2D_PROBE)(
    "выбрасывает ошибку с именем существующего контекста '%s', если 2d недоступен",
    (existing) => {
      getContext.mockImplementation(((type: string) =>
        type === existing ? ({} as CanvasRenderingContext2D) : null) as never);

      expect(() => get2dCtx(canvas)).toThrow(new RegExp(`${diffContextErrMsg} '${existing}'`));
    },
  );

  const unknownContextErrMsg = "неизвестный или кастомный режим контекста";
  it(`выбрасывает ошибку ${unknownContextErrMsg}, если ни один известный контекст не найден`, () => {
    // getContext возвращает null для всех типов - getExistingCanvasType ничего не находит
    getContext.mockReturnValue(null);

    expect(() => get2dCtx(canvas)).toThrow(unknownContextErrMsg);
  });
});
