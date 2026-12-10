export interface I2dPoint {
  x: number;
  y: number;
}

export interface I2dSize {
  h: number;
  w: number;
}

export interface IBoundingRect {
  size: I2dSize;
  point: I2dPoint;
}
