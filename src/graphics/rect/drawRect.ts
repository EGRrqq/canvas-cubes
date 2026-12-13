import type { IDrawRectangle } from "./rect.types";

type TDrawRect = (
  context: CanvasRenderingContext2D,
  rect: IDrawRectangle,
) => Required<IDrawRectangle>;

/** метод для рисование прямоугольников с разными стилями (заливка, обводка, заливка и обводка) */
export const drawRect: TDrawRect = (context, rect) => {
  const {
    size,
    point,
    fillColor = "black",
    strokeColor = "black",
    drawMode = "fill",
    strokeWidth = 1,
  } = rect;

  context.save();
  context.beginPath();

  context.rect(point.x, point.y, size.w, size.h);

  if (drawMode === "fill" || drawMode === "fillAndStroke") {
    context.fillStyle = fillColor;
    context.fill();
  }
  if (drawMode === "stroke" || drawMode === "fillAndStroke") {
    context.strokeStyle = strokeColor;
    context.lineWidth = strokeWidth;
    context.stroke();
  }

  context.restore();

  return {
    size,
    point,
    fillColor,
    strokeColor,
    drawMode,
    strokeWidth,
  };
};
