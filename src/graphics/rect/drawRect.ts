import type { IDrawRectangle } from "./rect.types";

type TDrawRect = (
  context: CanvasRenderingContext2D,
  rect: IDrawRectangle,
) => Required<IDrawRectangle>;

/** метод для рисование прямоугольников с разными стилями (заливка, обводка, заливка и обводка) */
export const drawRect: TDrawRect = (context, rect) => {
  const drawedRect: Required<IDrawRectangle> = {
    ...rect,
    drawMode: rect.drawMode ?? "fill",
    fillColor: rect.fillColor ?? "black",
    strokeColor: rect.strokeColor ?? "black",
    strokeWidth: rect.strokeWidth ?? 1,
    strokeLineDash: rect.strokeLineDash ?? [],
    strokeLineDashOffset: rect.strokeLineDashOffset ?? 0,
  };

  context.save();
  context.beginPath();

  context.rect(drawedRect.x, drawedRect.y, drawedRect.w, drawedRect.h);

  if (drawedRect.drawMode === "fill" || drawedRect.drawMode === "fillAndStroke") {
    context.fillStyle = drawedRect.fillColor;
    context.fill();
  }
  if (drawedRect.drawMode === "stroke" || drawedRect.drawMode === "fillAndStroke") {
    context.strokeStyle = drawedRect.strokeColor;
    context.lineWidth = drawedRect.strokeWidth;
    context.setLineDash(drawedRect.strokeLineDash);
    context.lineDashOffset = drawedRect.strokeLineDashOffset;
    context.stroke();
  }

  context.restore();

  return drawedRect;
};
