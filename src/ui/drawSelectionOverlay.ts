import type { IRectangle, IShapeStyle } from "@/graphics/rect/rect.types";
import type { IBoundingRect } from "@/graphics/types/geometry.types";

import { drawRect } from "@/graphics/rect/drawRect";

type TDrawSelectionOverlay = (props: {
  ctx: CanvasRenderingContext2D;
  rect: IBoundingRect;
  strokeLineDashOffset?: IRectangle["strokeLineDashOffset"];
}) => void;
type TSelectionData = Pick<
  IShapeStyle,
  "drawMode" | "strokeColor" | "strokeWidth" | "strokeLineDash"
>;

const PADDING: number = 4;
export const SELECTION_DASH: IRectangle["strokeLineDash"] = Object.freeze([5, 5]);
const SELECTION_DATA: Readonly<TSelectionData> = Object.freeze({
  drawMode: "stroke",
  strokeColor: "blue",
  strokeWidth: 3,
  strokeLineDash: SELECTION_DASH,
});

/** функция для рендера bounding box для выбранной фигуры */
export const drawSelectionOverlay: TDrawSelectionOverlay = ({
  ctx,
  rect,
  strokeLineDashOffset = 0,
}) => {
  drawRect(ctx, {
    ...rect,
    ...SELECTION_DATA,
    strokeLineDashOffset,
    x: rect.x - PADDING,
    y: rect.y - PADDING,
    w: rect.w + PADDING * 2,
    h: rect.h + PADDING * 2,
  });
};
