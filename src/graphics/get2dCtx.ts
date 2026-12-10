type TGet2dCtx = (
  canvas: HTMLCanvasElement,
  ctxSettings?: CanvasRenderingContext2DSettings,
) => CanvasRenderingContext2D;

export const NON_2D_PROBE = Object.freeze(["bitmaprenderer", "webgl", "webgl2", "webgpu"] as const);

/** получить/сетнуть 2d контекст для канваса */
export const get2dCtx: TGet2dCtx = (canvas, ctxSettings = {}) => {
  const ctx = canvas.getContext("2d", ctxSettings);
  if (ctx) return ctx;

  // так как контекст 100% не 2d - мы проверяем другие контексты для того чтобы попытаться вернуть более понятное сообщения об ошибке
  const existCtx = getExistingCanvasType(canvas);
  if (existCtx)
    throw new TypeError(
      `У canvas уже есть контекст '${existCtx}'; невозможно получить контекст '2d'`,
    );

  throw new TypeError(`У canvas нераспознанный режим контекста`);
};

/**
 * это функция должна найти отличные от "2d" контексты
 * при условии что перед вызовом этой функции уже была проверка на 2d контекст
 * если функция не нашла контекст, значит он кастомный
 */
function getExistingCanvasType(canvas: HTMLCanvasElement) {
  return NON_2D_PROBE.find((ctxType) => canvas.getContext(ctxType) !== null);
}
