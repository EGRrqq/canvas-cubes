import type { IBoundingRect } from "./geometry.types";

type TDrawMode = "fill" | "stroke" | "fillAndStroke";

interface IShapeStyle {
  fillColor?: CanvasFillStrokeStyles["fillStyle"];
  strokeColor?: CanvasFillStrokeStyles["strokeStyle"];
  drawMode?: TDrawMode;
  strokeWidth?: number;
}

// в будущем будет union из shapes type
type TShapeType = "rectangle";

interface IBaseShape {
  readonly id: string;
  readonly type: TShapeType;
}

type TShapeOf<T extends IBaseShape["type"]> = Omit<IBaseShape, "type"> & {
  readonly type: T;
};

export type IDrawRectangle = IBoundingRect & IShapeStyle;
export type IRectangle = IDrawRectangle & TShapeOf<"rectangle">;

// в будущем будет union из shapes
export type IShapes = IRectangle;
