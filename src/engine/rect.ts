type TDrawRect = (context: CanvasRenderingContext2D, rect: I2dCanvasRect) => void;

/** метод для рисование прямоугольников с разными стилями (заливка, обводка, заливка и обводка) */
export const drawRect: TDrawRect = (context, rect) => {
  const {
    size,
    point,
    fillColor = "black",
    strokeColor = "black",
    style = "fill",
    strokeWidth = 1,
  } = rect;
  context.save();
  context.beginPath();

  context.rect(point.x, point.y, size.w, size.h);

  if (style === "fill" || style === "fillAndStroke") {
    context.fillStyle = fillColor;
    context.fill();
  }
  if (style === "stroke" || style === "fillAndStroke") {
    context.strokeStyle = strokeColor;
    context.lineWidth = strokeWidth;
    context.stroke();
  }

  context.restore();
};
