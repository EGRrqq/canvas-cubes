import type { IBoundingRect } from "../types/geometry.types";
import type { TShapeOf } from "../types/shape.types";

type TDrawMode = "fill" | "stroke" | "fillAndStroke";

interface IShapeStyle {
  fillColor?: CanvasFillStrokeStyles["fillStyle"];
  strokeColor?: CanvasFillStrokeStyles["strokeStyle"];
  drawMode?: TDrawMode;
  strokeWidth?: number;
}

export type IDrawRectangle = IBoundingRect & IShapeStyle;
export type IRectangle = IDrawRectangle & TShapeOf<"rectangle">;
