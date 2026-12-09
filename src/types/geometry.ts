declare global {
  interface I2dPoint {
    x: number;
    y: number;
  }

  interface I2dSize {
    h: number;
    w: number;
  }

  interface I2dRect {
    size: I2dSize;
    point: I2dPoint;
  }
}
export {};
