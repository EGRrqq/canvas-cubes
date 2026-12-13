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
  if (clampPoint.x < targetBounds.x) clampPoint.x = targetBounds.x;
  if (clampPoint.x + shapeSize.w > targetBounds.w) {
    clampPoint.x = targetBounds.w - shapeSize.w;
  }

  // фикс по верхней и нижней грани
  if (clampPoint.y < targetBounds.y) clampPoint.y = targetBounds.y;
  if (clampPoint.y + shapeSize.h > targetBounds.h) {
    clampPoint.y = targetBounds.h - shapeSize.h;
  }

  return clampPoint;
};
