type TRectStyle = "fill" | "stroke" | "fillAndStroke";

declare global {
  interface I2dCanvasRect extends I2dRect {
    fillColor?: CanvasFillStrokeStyles["fillStyle"];
    strokeColor?: CanvasFillStrokeStyles["strokeStyle"];
    style?: TRectStyle;
    strokeWidth?: number;
  }
}
export {};
