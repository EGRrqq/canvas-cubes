import type { I2dPoint, IBoundingRect } from "../types/geometry.types";

type TOverlapsCoord = (a: IBoundingRect, b: IBoundingRect) => boolean;
interface ICollision {
  mover: IBoundingRect;
  obstacles: IBoundingRect[];
  bounds: IBoundingRect | undefined;
}
type TResolvedCoord = (props: ICollision & { deltaCoord: number }) => number;
type TResolvedPoint = (props: ICollision & I2dPoint) => I2dPoint;

const yOverlaps: TOverlapsCoord = (a, b) => a.y < b.y + b.h && a.y + a.h > b.y;
const xOverlaps: TOverlapsCoord = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x;

/** допустимая dx: не уйти в bounds и не въехать в obstacles по X (при перекрытии по Y) */
const allowedDx: TResolvedCoord = ({ bounds, deltaCoord: dx, mover, obstacles }) => {
  let allowed = dx;

  if (bounds) {
    if (dx > 0) {
      const max = bounds.x + bounds.w - (mover.x + mover.w);
      if (allowed > max) allowed = max;
    } else if (dx < 0) {
      const min = bounds.x - mover.x;
      if (allowed < min) allowed = min;
    }
  }

  for (const o of obstacles) {
    if (!yOverlaps(mover, o)) continue;

    if (dx > 0 && o.x >= mover.x + mover.w) {
      const max = o.x - (mover.x + mover.w);
      if (allowed > max) allowed = max;
    } else if (dx < 0 && o.x + o.w <= mover.x) {
      const min = o.x + o.w - mover.x;
      if (allowed < min) allowed = min;
    }
  }

  return allowed;
};

/** допустимая dy: аналогично, но проверяет X-перекрытие (после X-фазы) */
const allowedDy: TResolvedCoord = ({ bounds, deltaCoord: dy, mover, obstacles }) => {
  let allowed = dy;

  if (bounds) {
    if (dy > 0) {
      const max = bounds.y + bounds.h - (mover.y + mover.h);
      if (allowed > max) allowed = max;
    } else if (dy < 0) {
      const min = bounds.y - mover.y;
      if (allowed < min) allowed = min;
    }
  }

  for (const o of obstacles) {
    if (!xOverlaps(mover, o)) continue;

    if (dy > 0 && o.y >= mover.y + mover.h) {
      const max = o.y - (mover.y + mover.h);
      if (allowed > max) allowed = max;
    } else if (dy < 0 && o.y + o.h <= mover.y) {
      const min = o.y + o.h - mover.y;
      if (allowed < min) allowed = min;
    }
  }

  return allowed;
};

/** зажимает delta с учётом bounds и obstacles (axis-separated, даёт slide вдоль стены) */
export const resolveCollisions: TResolvedPoint = ({ bounds, mover, obstacles, x: dx, y: dy }) => {
  const resolvedDx = allowedDx({ mover, obstacles, bounds, deltaCoord: dx });
  const movedX: IBoundingRect = { ...mover, x: mover.x + resolvedDx };
  const resolvedDy = allowedDy({ mover: movedX, obstacles, bounds, deltaCoord: dy });

  return { x: resolvedDx, y: resolvedDy };
};
