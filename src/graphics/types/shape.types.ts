// в будущем будет union из shapes type
type TShapeType = "rectangle";

interface IBaseShape {
  readonly id: string;
  readonly type: TShapeType;
}

export type TShapeOf<T extends IBaseShape["type"]> = Omit<IBaseShape, "type"> & {
  readonly type: T;
};
