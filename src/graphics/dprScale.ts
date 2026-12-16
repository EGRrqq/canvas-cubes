import type { I2dSize } from "./types/geometry.types";

type TDprScale = (context: CanvasRenderingContext2D, scale?: I2dSize) => void;

const SCALE_SIZE_DEFAULT: Readonly<I2dSize> = Object.freeze({ h: 300, w: 300 });
/**
 * https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas#scaling_for_high_resolution_displays
 * скейлинг канваса под текущий размер окна браузера, делает пиксели четкими, без блюра
 */
export const dprScale: TDprScale = (context, size = SCALE_SIZE_DEFAULT) => {
  const dpr = window.devicePixelRatio || 1;

  // устанавливаем "фактический" размер канваса в соответствии с нашим DPR
  context.canvas.width = size.w * dpr;
  context.canvas.height = size.h * dpr;

  // масштабируем контекст для правильного рендера элементов
  context.scale(dpr, dpr);

  // устанавливаем "видимый" размер канваса с помощью CSS
  context.canvas.style.width = `${size.w}px`;
  context.canvas.style.height = `${size.h}px`;
};
