import type { IBoundingRect } from "../types/geometry.types";
import type { TShapeOf } from "../types/shape.types";

type TDrawMode = "fill" | "stroke" | "fillAndStroke";

export interface IShapeStyle {
  fillColor: CanvasFillStrokeStyles["fillStyle"];
  strokeColor: CanvasFillStrokeStyles["strokeStyle"];
  drawMode: TDrawMode;
  strokeWidth: CanvasPathDrawingStyles["lineWidth"];
  strokeLineDash: Readonly<Parameters<CanvasPathDrawingStyles["setLineDash"]>[0]>;
  strokeLineDashOffset: CanvasPathDrawingStyles["lineDashOffset"];
}

export type IDrawRectangle = IBoundingRect & Partial<IShapeStyle>;
export type IRectangle = Required<IDrawRectangle & TShapeOf<"rectangle">>;
