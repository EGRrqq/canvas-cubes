const rect1: I2dCanvasRect = {
  point: { x: 150, y: 150 },
  size: { w: 200, h: 200 },
  style: "fill",
};
const rect2: I2dCanvasRect = {
  point: { x: 250, y: 150 },
  size: { w: 200, h: 200 },
  style: "fillAndStroke",
  fillColor: "orange",
  strokeColor: "blue",
  strokeWidth: 3,
};

/** данные отрисованных прямоугольников на канвасе*/
export const shapesData: TShapes[] = [rect1, rect2];
