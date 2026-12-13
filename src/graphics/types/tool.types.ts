import type { I2dPoint } from "./geometry.types";

export interface ITool {
  onStart: (clickPoint: I2dPoint, shapePoint: I2dPoint) => void;
  onMove: (movePoint: I2dPoint, shapePoint: I2dPoint) => I2dPoint | null;
  onEnd: () => void;
}
