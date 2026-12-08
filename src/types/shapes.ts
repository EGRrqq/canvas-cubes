type TRectStyle = "fill" | "stroke" | "fillAndStroke";

declare global {
  interface I2dRect {
    size: I2dSize;
    point: I2dPoint;
    fillColor?: CanvasFillStrokeStyles["fillStyle"];
    strokeColor?: CanvasFillStrokeStyles["strokeStyle"];
    style?: TRectStyle;
    strokeWidth?: number;
  }
}
export {};
