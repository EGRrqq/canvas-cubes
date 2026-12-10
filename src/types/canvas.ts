type TRectStyle = "fill" | "stroke" | "fillAndStroke";

interface I2dRectStyle {
  fillColor?: CanvasFillStrokeStyles["fillStyle"];
  strokeColor?: CanvasFillStrokeStyles["strokeStyle"];
  style?: TRectStyle;
  strokeWidth?: number;
}

declare global {
  type TShapes = I2dCanvasRect;
  type I2dCanvasRect = I2dRect & I2dRectStyle;
}
export {};
