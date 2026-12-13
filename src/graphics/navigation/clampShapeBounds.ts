import type { I2dPoint, IBoundingRect, I2dSize } from "../types/geometry.types";

interface IClampShapeBoundsProps {
  movedPoint: I2dPoint;
  targetBounds: IBoundingRect;
  shapeSize: I2dSize;
}
type TClampShapeBounds = (props: IClampShapeBoundsProps) => I2dPoint;
/** фиксирует точку координаты shape по грани targetBounds */
export const clampShapeBounds: TClampShapeBounds = ({ movedPoint, targetBounds, shapeSize }) => {
  const clampPoint: I2dPoint = { x: movedPoint.x, y: movedPoint.y };

  // фикс по левой и правой грани
  if (clampPoint.x < targetBounds.point.x) clampPoint.x = targetBounds.point.x;
  if (clampPoint.x + shapeSize.w > targetBounds.size.w) {
    clampPoint.x = targetBounds.size.w - shapeSize.w;
  }

  // фикс по верхней и нижней грани
  if (clampPoint.y < targetBounds.point.y) clampPoint.y = targetBounds.point.y;
  if (clampPoint.y + shapeSize.h > targetBounds.size.h) {
    clampPoint.y = targetBounds.size.h - shapeSize.h;
  }

  return clampPoint;
};
